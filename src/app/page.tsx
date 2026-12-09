import { Suspense } from "react";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { NewsFeed } from "@/components/news-feed";

export default function Home() {
  // <Show>는 요청 시점에 세션을 읽으므로 Cache Components 환경에서는 Suspense 안에 둔다.
  return (
    <Suspense fallback={<div className="flex-1 bg-zinc-50" />}>
      <Show when="signed-out">
        <LoginScreen />
      </Show>
      <Show when="signed-in">
        <AppShell />
      </Show>
    </Suspense>
  );
}

function LoginScreen() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-zinc-50 px-6 dark:bg-black">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-black">
          AI news collection
        </h1>
        <p className="max-w-sm text-zinc-600">
          최신 AI 뉴스를 모아 한국어로 요약하고 분류합니다.
        </p>
      </div>
      <SignInButton mode="modal">
        <button
          type="button"
          className="h-12 w-48 rounded-full bg-navy font-medium text-white transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          로그인
        </button>
      </SignInButton>
    </main>
  );
}

function AppShell() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50">
      <header className="flex items-center justify-between border-b border-navy bg-navy px-6 py-4">
        <h1 className="text-lg font-bold tracking-tight text-white">
          AI news collection
        </h1>
        <UserButton />
      </header>
      <main className="flex flex-1 flex-col">
        <NewsFeed />
      </main>
    </div>
  );
}
