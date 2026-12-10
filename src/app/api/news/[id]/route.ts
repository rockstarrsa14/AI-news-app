import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";

// 쓰기 API: 로그인 사용자만 허용한다. 게스트는 403.
export async function DELETE(_req: Request, ctx: RouteContext<"/api/news/[id]">) {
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
    const deleted = await db
      .delete(articles)
      .where(eq(articles.id, id))
      .returning({ id: articles.id });
    if (deleted.length === 0) {
      return Response.json({ error: "기사를 찾을 수 없습니다." }, { status: 404 });
    }
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error("뉴스 삭제 실패", e);
    return Response.json({ error: "뉴스를 삭제하지 못했습니다." }, { status: 500 });
  }
}
