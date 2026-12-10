import { auth } from "@clerk/nextjs/server";
import { ingestNews } from "@/lib/rss/ingest";

// Claude 호출을 병렬 처리하는 동안 서버리스 타임아웃을 넉넉히 둔다(초)
export const maxDuration = 60;

// 쓰기 API: 로그인 사용자만 허용한다. 게스트는 403.
export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 403 });
  }

  try {
    return Response.json(await ingestNews());
  } catch (e) {
    console.error("뉴스 가져오기 실패", e);
    return Response.json({ error: "뉴스를 가져오지 못했습니다." }, { status: 500 });
  }
}
