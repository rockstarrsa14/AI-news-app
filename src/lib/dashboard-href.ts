// 대시보드 URL을 만든다. 카테고리·검색어·페이지 상태는 모두 쿼리 파라미터로 유지한다.
export function dashboardHref({
  category,
  q,
  page = 1,
}: {
  category?: string;
  q?: string;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/dashboard?${qs}` : "/dashboard";
}
