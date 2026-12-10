import "server-only";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories, type NewArticle } from "@/db/schema";
import { enrichArticle } from "@/lib/ai/enrich";
import { normalizeUrl } from "./normalize-url";
import { fetchFeed } from "./parse";
import { MAX_ITEMS_PER_SOURCE, NEWS_SOURCES, WINDOW_MS } from "./sources";

const AI_CONCURRENCY = 5;

export type IngestResult = {
  fetched: number; // 피드에서 읽은 전체 항목 수
  withinWindow: number; // 최근 24시간 이내 항목 수(상한 적용 후)
  inserted: number; // 실제로 새로 저장한 수
  failed: number; // 번역·요약·분류에 실패해 저장하지 않은 수(다음 가져오기에서 재시도)
  skippedDuplicate: number; // 이미 저장돼 제외한 수
  errors: { source: string; message: string }[];
};

export async function ingestNews(now = new Date()): Promise<IngestResult> {
  const since = now.getTime() - WINDOW_MS;
  const errors: IngestResult["errors"] = [];

  // 1. 두 피드를 병렬로 읽는다. 한쪽이 실패해도 나머지는 계속 처리한다.
  const results = await Promise.allSettled(NEWS_SOURCES.map((s) => fetchFeed(s.feedUrl)));

  let fetched = 0;
  const candidates = new Map<string, NewArticle>(); // 정규화 URL → 기사(피드 간 중복 제거)

  results.forEach((r, i) => {
    const source = NEWS_SOURCES[i].name;
    if (r.status === "rejected") {
      errors.push({
        source,
        message: r.reason instanceof Error ? r.reason.message : String(r.reason),
      });
      return;
    }
    fetched += r.value.length;

    // 2. 24시간 필터(발행일 없으면 제외), 최신순 상한
    const recent = r.value
      .filter((it) => it.publishedAt && it.publishedAt.getTime() >= since)
      .sort((a, b) => b.publishedAt!.getTime() - a.publishedAt!.getTime())
      .slice(0, MAX_ITEMS_PER_SOURCE);

    for (const it of recent) {
      const url = normalizeUrl(it.url);
      if (!url || !it.title || candidates.has(url)) continue;
      candidates.set(url, {
        url,
        source,
        titleOriginal: it.title,
        descriptionOriginal: it.description,
        imageUrl: it.imageUrl,
        publishedAt: it.publishedAt,
      });
    }
  });

  const withinWindow = candidates.size;
  if (withinWindow === 0) {
    return { fetched, withinWindow, inserted: 0, failed: 0, skippedDuplicate: 0, errors };
  }

  // 3. 이미 저장된 URL 제외
  const urls = [...candidates.keys()];
  const existing = await db
    .select({ url: articles.url })
    .from(articles)
    .where(inArray(articles.url, urls));
  const existingSet = new Set(existing.map((e) => e.url));
  const fresh = [...candidates.values()].filter((a) => !existingSet.has(a.url));

  // 4. Claude(Haiku)로 한국어 제목·요약·카테고리 생성. 동시성을 제한해 병렬 처리한다.
  const categoryList = await db
    .select({ id: categories.id, name: categories.name, description: categories.description })
    .from(categories);

  const enriched: NewArticle[] = [];
  let failed = 0;
  let next = 0;
  async function worker() {
    while (next < fresh.length) {
      const article = fresh[next++];
      try {
        const out = await enrichArticle(
          { title: article.titleOriginal, description: article.descriptionOriginal ?? null },
          categoryList,
        );
        enriched.push({ ...article, ...out });
      } catch (e) {
        failed++;
        errors.push({
          source: article.source,
          message: `"${article.titleOriginal.slice(0, 40)}" 처리 실패: ${
            e instanceof Error ? e.message : String(e)
          }`,
        });
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(AI_CONCURRENCY, fresh.length) }, worker));

  // 5. 성공한 기사만 저장한다. 실패분은 저장하지 않아 다음 가져오기에서 다시 시도된다.
  //    동시 실행 시에도 unique 제약 + onConflictDoNothing으로 중복을 막는다.
  let inserted = 0;
  if (enriched.length > 0) {
    const rows = await db
      .insert(articles)
      .values(enriched)
      .onConflictDoNothing({ target: articles.url })
      .returning({ id: articles.id });
    inserted = rows.length;
  }

  return {
    fetched,
    withinWindow,
    inserted,
    failed,
    skippedDuplicate: withinWindow - fresh.length,
    errors,
  };
}
