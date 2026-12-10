import { Suspense } from "react";
import { Show, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { count, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { CategoryBar } from "@/components/category-bar";
import { NewsCard } from "@/components/news-card";
import { Pagination } from "@/components/pagination";
import { FetchNewsButton } from "@/components/fetch-news-button";

const PAGE_SIZE = 9;

export const metadata = { title: "대시보드 | AI news collection" };

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  // DB 조회는 요청 시점 데이터이므로 Suspense 안에서 스트리밍한다(Cache Components).
  return (
    <div className="flex flex-1 flex-col bg-zinc-50">
      <header className="flex items-center justify-between border-b border-navy bg-navy px-6 py-4">
        <h1 className="text-lg font-bold tracking-tight text-white">
          AI news collection
        </h1>
        <Suspense fallback={null}>
          <Show when="signed-in">
            <div className="flex items-center gap-4">
              <FetchNewsButton />
              <UserButton />
            </div>
          </Show>
        </Suspense>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-4">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  const { category, page: pageParam } = await searchParams;
  const selected = typeof category === "string" ? category : undefined;

  const filter =
    selected === "none"
      ? isNull(articles.categoryId)
      : selected && /^\d+$/.test(selected)
        ? eq(articles.categoryId, Number(selected))
        : undefined;

  const requested =
    typeof pageParam === "string" && /^\d+$/.test(pageParam) ? Number(pageParam) : 1;

  const [{ userId }, categoryList, [{ total }]] = await Promise.all([
    auth(),
    db.select().from(categories).orderBy(categories.id),
    db.select({ total: count() }).from(articles).where(filter),
  ]);

  // 범위를 벗어난 페이지 번호는 마지막(또는 첫) 페이지로 보정한다
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, requested), totalPages);

  const rows = await db
    .select({
      id: articles.id,
      url: articles.url,
      source: articles.source,
      titleOriginal: articles.titleOriginal,
      descriptionOriginal: articles.descriptionOriginal,
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      publishedAt: articles.publishedAt,
      notionPageUrl: articles.notionPageUrl,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(filter)
    // 최신순: 발행일 내림차순(없으면 뒤로), 같으면 수집 시각·id 내림차순(페이지 경계 안정화)
    .orderBy(
      sql`${articles.publishedAt} desc nulls last`,
      desc(articles.createdAt),
      desc(articles.id),
    )
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return (
    <>
      <CategoryBar categories={categoryList} selected={selected} />
      {rows.length === 0 ? (
        <p className="mt-16 text-center text-zinc-500">표시할 뉴스가 없습니다.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((a) => (
            <NewsCard key={a.id} article={a} canSave={!!userId} />
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} category={selected} />
    </>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <div className="h-9 w-full max-w-md animate-pulse rounded-full bg-zinc-200" />
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl bg-zinc-200" />
        ))}
      </div>
    </>
  );
}
