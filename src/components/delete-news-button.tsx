"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function DeleteNewsButton({
  articleId,
  title,
}: {
  articleId: number;
  title: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const busy = deleting || refreshing;

  async function handleClick() {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/news/${articleId}`, { method: "DELETE" });
      // 404는 이미 삭제된 기사이므로 목록만 새로 고친다
      if (!res.ok && res.status !== 404) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "뉴스를 삭제하지 못했습니다.");
      }
      // 서버 컴포넌트를 다시 렌더링해 카드를 없애고 다음 기사로 자리를 채운다
      startTransition(() => router.refresh());
    } catch (e) {
      setError(e instanceof Error ? e.message : "뉴스를 삭제하지 못했습니다.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="-mt-2 -mr-2 flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-label={`뉴스 삭제: ${title}`}
        title="삭제"
        className="inline-flex size-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50"
      >
        {busy ? (
          <span
            aria-hidden
            className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="size-4"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        )}
      </button>
      {error && (
        <p role="alert" className="text-right text-xs text-zinc-600">
          {error}
        </p>
      )}
    </div>
  );
}
