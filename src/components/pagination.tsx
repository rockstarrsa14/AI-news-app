import Link from "next/link";

const item =
  "inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";
const idle =
  "border-zinc-300 bg-white text-zinc-900 hover:border-navy hover:text-navy";
const active = "border-navy bg-navy text-white";
const disabled = "cursor-default border-zinc-200 bg-zinc-100 text-zinc-400";

function pageHref(page: number, category: string | undefined) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/dashboard?${qs}` : "/dashboard";
}

const SIBLINGS = 2; // 현재 페이지 앞뒤로 보여줄 페이지 수

// 첫·마지막 페이지와 현재 페이지 앞뒤 2개를 보여주고, 번호가 이어지지 않는 곳에만 …를 넣는다
function pageList(current: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total]);
  for (let p = current - SIBLINGS; p <= current + SIBLINGS; p++) pages.add(p);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

function NavButton({
  label,
  page,
  category,
  enabled,
}: {
  label: string;
  page: number;
  category: string | undefined;
  enabled: boolean;
}) {
  return enabled ? (
    <Link href={pageHref(page, category)} className={`${item} ${idle}`}>
      {label}
    </Link>
  ) : (
    <span aria-disabled="true" className={`${item} ${disabled}`}>
      {label}
    </span>
  );
}

export function Pagination({
  page,
  totalPages,
  category,
}: {
  page: number;
  totalPages: number;
  category: string | undefined;
}) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="페이지" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <NavButton label="처음" page={1} category={category} enabled={page > 1} />
      <NavButton label="이전" page={page - 1} category={category} enabled={page > 1} />
      {pageList(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-zinc-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={pageHref(p, category)}
            aria-current={p === page ? "page" : undefined}
            className={`${item} ${p === page ? active : idle}`}
          >
            {p}
          </Link>
        ),
      )}
      <NavButton label="다음" page={page + 1} category={category} enabled={page < totalPages} />
      <NavButton label="끝" page={totalPages} category={category} enabled={page < totalPages} />
    </nav>
  );
}
