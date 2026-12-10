import Link from "next/link";
import type { Category } from "@/db/schema";
import { dashboardHref } from "@/lib/dashboard-href";

const base =
  "inline-flex min-h-9 shrink-0 items-center rounded-full border px-4 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy";
const idle =
  "border-zinc-300 bg-white text-black hover:border-navy hover:text-navy";
const active = "border-navy bg-navy text-white";

// selected: undefined = 전체, "none" = 미분류, 그 외 = 카테고리 id
export function CategoryBar({
  categories,
  selected,
  q,
}: {
  categories: Pick<Category, "id" | "name">[];
  selected: string | undefined;
  q: string | undefined;
}) {
  const items = [
    { key: undefined, label: "전체" },
    ...categories.map((c) => ({ key: String(c.id), label: c.name })),
    { key: "none", label: "미분류" },
  ];

  return (
    <div
      role="group"
      aria-label="카테고리"
      className="flex flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] sm:flex-wrap"
    >
      {items.map((item) => {
        const isActive = item.key === selected;
        return (
          <Link
            key={item.label}
            // 카테고리를 바꿔도 검색어는 유지한다
            href={dashboardHref({ category: item.key, q })}
            aria-pressed={isActive}
            className={`${base} ${isActive ? active : idle}`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
