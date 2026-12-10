"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SaveNewsButton({ articleId }: { articleId: number }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setState("saving");
    setError(null);
    try {
      const res = await fetch(`/api/news/${articleId}/save`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Notion에 저장하지 못했습니다.");
      setState("saved");
      router.refresh();
    } catch (e) {
      setState("idle");
      setError(e instanceof Error ? e.message : "Notion에 저장하지 못했습니다.");
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {state === "saved" ? (
        <SavedBadge />
      ) : (
        <button
          type="button"
          onClick={handleClick}
          disabled={state === "saving"}
          className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-navy px-3 py-1.5 text-sm font-medium text-white hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50"
        >
          {state === "saving" && (
            <span
              aria-hidden
              className="size-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"
            />
          )}
          {state === "saving" ? "저장 중…" : "뉴스 저장"}
        </button>
      )}
      {error && (
        <p role="alert" className="text-right text-xs text-zinc-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function SavedBadge() {
  return (
    <button
      type="button"
      disabled
      className="min-h-9 cursor-default rounded-lg bg-zinc-100 px-3 py-1.5 text-sm text-zinc-500"
    >
      저장됨
    </button>
  );
}
