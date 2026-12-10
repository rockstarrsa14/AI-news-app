"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type IngestResult = {
  fetched: number;
  withinWindow: number;
  inserted: number;
  failed: number;
  skippedDuplicate: number;
  errors: { source: string; message: string }[];
};

type Status =
  | { kind: "idle" }
  | { kind: "done"; result: IngestResult }
  | { kind: "error"; message: string };

export function FetchNewsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [, startTransition] = useTransition();

  async function handleClick() {
    setLoading(true);
    setStatus({ kind: "idle" });
    try {
      const res = await fetch("/api/news/fetch", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "뉴스를 가져오지 못했습니다.");
      setStatus({ kind: "done", result: data });
      startTransition(() => router.refresh());
    } catch (e) {
      setStatus({
        kind: "error",
        message: e instanceof Error ? e.message : "뉴스를 가져오지 못했습니다.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-navy-soft disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {loading && (
          <span
            aria-hidden
            className="size-3.5 animate-spin rounded-full border-2 border-navy border-t-transparent"
          />
        )}
        {loading ? "가져오는 중…" : "뉴스 가져오기"}
      </button>
      <div role="status" aria-live="polite" className="text-xs text-white/80">
        {status.kind === "done" &&
          `새 기사 ${status.result.inserted}건 번역·저장${status.result.failed ? ` · ${status.result.failed}건 실패` : ""} · 중복 ${status.result.skippedDuplicate}건 제외` +
            status.result.errors.map((e) => ` · ${e.source} 실패(${e.message})`).join("")}
        {status.kind === "error" && status.message}
      </div>
    </div>
  );
}
