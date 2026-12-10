import Form from "next/form";
import Link from "next/link";
import { dashboardHref } from "@/lib/dashboard-href";

// 버튼 클릭이나 Enter로 제출하면 /dashboard?q=검색어 로 이동한다.
// page는 보내지 않으므로 새 검색은 항상 1페이지부터 보여준다.
export function SearchBar({
  q,
  category,
}: {
  q: string | undefined;
  category: string | undefined;
}) {
  return (
    <Form action="/dashboard" role="search" className="flex flex-wrap items-center gap-2">
      {category && <input type="hidden" name="category" value={category} />}
      <input
        // 주소가 바뀌면(뒤로 가기, 검색 해제 등) 입력란도 그 검색어로 다시 맞춘다
        key={q ?? ""}
        type="search"
        name="q"
        defaultValue={q}
        maxLength={100}
        placeholder="키워드로 뉴스 검색"
        aria-label="뉴스 검색어"
        className="min-h-9 w-full min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-950 placeholder:text-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:max-w-md"
      />
      <button
        type="submit"
        className="min-h-9 shrink-0 rounded-lg bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        검색
      </button>
      {q && (
        <Link
          href={dashboardHref({ category })}
          className="inline-flex min-h-9 shrink-0 items-center px-2 text-sm text-zinc-600 hover:text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          검색 해제
        </Link>
      )}
    </Form>
  );
}
