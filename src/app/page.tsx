import { Suspense } from "react";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";

export default function Home() {
  // <Show>는 요청 시점에 세션을 읽으므로 Cache Components 환경에서는 Suspense 안에 둔다.
  return (
    <Suspense fallback={<div className="flex-1 bg-zinc-50 dark:bg-black" />}>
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
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          AI 뉴스 수집기
        </h1>
        <p className="max-w-sm text-zinc-600 dark:text-zinc-400">
          최신 AI 뉴스를 모아 한국어로 요약하고 분류합니다.
        </p>
      </div>
      <SignInButton mode="modal">
        <button
          type="button"
          className="h-12 w-48 rounded-full bg-zinc-950 font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          로그인
        </button>
      </SignInButton>
    </main>
  );
}

function AppShell() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          AI 뉴스 수집기
        </h1>
        <UserButton />
      </header>
      <main className="flex flex-1 items-center justify-center p-6 text-zinc-500">
        뉴스 목록이 여기에 표시됩니다.
      </main>
    </div>
  );
}
