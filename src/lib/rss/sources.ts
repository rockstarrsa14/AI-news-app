export type NewsSource = { name: string; feedUrl: string };

export const NEWS_SOURCES: NewsSource[] = [
  {
    name: "TechCrunch AI",
    feedUrl: "https://techcrunch.com/category/artificial-intelligence/feed/",
  },
  {
    name: "The Verge AI",
    feedUrl: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
  },
];

// 소스당 처리 상한(비용·시간 제어 안전장치)
export const MAX_ITEMS_PER_SOURCE = 30;

// 가져오기 대상 기간: 버튼을 누른 시점 기준 지난 24시간
export const WINDOW_MS = 24 * 60 * 60 * 1000;
