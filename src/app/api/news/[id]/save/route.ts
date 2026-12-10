import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { createNewsPage, NotionConfigError } from "@/lib/notion/create-news-page";

export const maxDuration = 60;

// 동시에 들어온 같은 기사의 저장 요청은 하나로 합쳐 중복 페이지를 막는다(서버 인스턴스 단위)
const inFlight = new Map<number, Promise<string | null>>();

// 쓰기 API: 로그인 사용자만 허용한다. 게스트는 403.
export async function POST(_req: Request, ctx: RouteContext<"/api/news/[id]/save">) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 403 });
  }

  const { id: param } = await ctx.params;
  const id = Number(param);
  // 2147483647: Postgres integer 최댓값
  if (!/^\d+$/.test(param) || id > 2147483647) {
    return Response.json({ error: "잘못된 기사 번호입니다." }, { status: 400 });
  }

  try {
    let pending = inFlight.get(id);
    if (!pending) {
      pending = saveArticle(id).finally(() => inFlight.delete(id));
      inFlight.set(id, pending);
    }
    const notionPageUrl = await pending;
    if (!notionPageUrl) {
      return Response.json({ error: "기사를 찾을 수 없습니다." }, { status: 404 });
    }
    return Response.json({ notionPageUrl });
  } catch (e) {
    console.error("Notion 저장 실패", e);
    const message =
      e instanceof NotionConfigError ? e.message : "Notion에 저장하지 못했습니다.";
    return Response.json({ error: message }, { status: 500 });
  }
}

// 저장된 Notion 페이지 URL을 돌려준다. 기사가 없으면 null.
async function saveArticle(id: number) {
  const [article] = await db
    .select({
      url: articles.url,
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
    .where(eq(articles.id, id));

  if (!article) return null;
  if (article.notionPageUrl) return article.notionPageUrl;

  const notionPageUrl = await createNewsPage({
    title: article.titleKo ?? article.titleOriginal,
    summary: article.summaryKo ?? article.descriptionOriginal ?? "",
    category: article.categoryName,
    url: article.url,
    publishedAt: article.publishedAt,
  });
  await db.update(articles).set({ notionPageUrl }).where(eq(articles.id, id));
  return notionPageUrl;
}
