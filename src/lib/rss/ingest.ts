import "server-only";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { articles, type NewArticle } from "@/db/schema";
import { normalizeUrl } from "./normalize-url";
import { fetchFeed } from "./parse";
import { MAX_ITEMS_PER_SOURCE, NEWS_SOURCES, WINDOW_MS } from "./sources";

export type IngestResult = {
  fetched: number; // 피드에서 읽은 전체 항목 수
  withinWindow: number; // 최근 24시간 이내 항목 수(상한 적용 후)
  inserted: number; // 실제로 새로 저장한 수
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
    return { fetched, withinWindow, inserted: 0, skippedDuplicate: 0, errors };
  }

  // 3. 이미 저장된 URL 제외
  const urls = [...candidates.keys()];
  const existing = await db
    .select({ url: articles.url })
    .from(articles)
    .where(inArray(articles.url, urls));
  const existingSet = new Set(existing.map((e) => e.url));
  const fresh = [...candidates.values()].filter((a) => !existingSet.has(a.url));

  // 4. 저장. 동시 실행 시에도 unique 제약 + onConflictDoNothing으로 중복을 막는다.
  let inserted = 0;
  if (fresh.length > 0) {
    const rows = await db
      .insert(articles)
      .values(fresh)
      .onConflictDoNothing({ target: articles.url })
      .returning({ id: articles.id });
    inserted = rows.length;
  }

  return {
    fetched,
    withinWindow,
    inserted,
    skippedDuplicate: withinWindow - inserted,
    errors,
  };
}
