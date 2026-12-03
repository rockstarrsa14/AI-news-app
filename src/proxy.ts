import { clerkMiddleware } from "@clerk/nextjs/server";

// Clerk 세션을 모든 요청에 연결한다. 화면 접근 제어는 페이지에서(로그인 화면 표시),
// 쓰기 API 보호는 각 Route Handler의 auth() 검사에서 처리한다.
export default clerkMiddleware();

export const config = {
  matcher: [
    // Next.js 내부 파일과 정적 파일은 제외
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API 라우트는 항상 실행
    "/(api|trpc)(.*)",
  ],
};
