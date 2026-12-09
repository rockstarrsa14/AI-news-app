"use client";

import { useState } from "react";

type Article = {
  id: number;
  url: string;
  source: string;
  titleKo: string;
  summaryKo: string;
  publishedAt: string;
  category: string | null;
  saved: boolean;
};

const CATEGORIES = [
  "모델·연구",
  "제품·서비스",
  "투자·비즈니스",
  "정책·규제·윤리",
  "인프라·칩·하드웨어",
];

// 화면 확인용 목 데이터. DB 연동 단계에서 교체한다.
const MOCK_ARTICLES: Article[] = [
  {
    id: 1,
    url: "https://techcrunch.com/",
    source: "TechCrunch AI",
    titleKo: "새로운 멀티모달 모델, 주요 벤치마크에서 기존 기록 경신",
    summaryKo:
      "연구진이 공개한 신형 모델이 이미지·음성·텍스트 이해 벤치마크에서 최고 성능을 기록했다. 추론 비용도 이전 세대 대비 절반 수준으로 낮췄다.",
    publishedAt: "2026-12-08",
    category: "모델·연구",
    saved: false,
  },
  {
    id: 2,
    url: "https://www.theverge.com/",
    source: "The Verge AI",
    titleKo: "메신저 앱에 AI 비서 기능 전면 도입",
    summaryKo:
      "대화 요약, 일정 추천, 답장 초안 작성 기능이 기본 탑재된다. 사용자는 설정에서 기능별로 끄고 켤 수 있다.",
    publishedAt: "2026-12-08",
    category: "제품·서비스",
    saved: true,
  },
  {
    id: 3,
    url: "https://techcrunch.com/",
    source: "TechCrunch AI",
    titleKo: "AI 스타트업, 시리즈 B에서 2억 달러 유치",
    summaryKo:
      "기업용 에이전트 플랫폼을 만드는 스타트업이 대형 벤처캐피털 주도로 투자를 받았다. 기업 가치는 약 20억 달러로 평가됐다.",
    publishedAt: "2026-12-07",
    category: "투자·비즈니스",
    saved: false,
  },
  {
    id: 4,
    url: "https://www.theverge.com/",
    source: "The Verge AI",
    titleKo: "AI 생성물 표기 의무화 법안, 의회 소위 통과",
    summaryKo:
      "AI로 만든 이미지와 영상에 출처 표기를 요구하는 법안이 소위를 통과했다. 위반 시 과징금이 부과된다.",
    publishedAt: "2026-12-06",
    category: "정책·규제·윤리",
    saved: false,
  },
  {
    id: 5,
    url: "https://techcrunch.com/",
    source: "TechCrunch AI",
    titleKo: "차세대 AI 가속기 공개, 전력 효율 2배 향상",
    summaryKo:
      "새 가속기는 메모리 대역폭을 늘리고 전력 소모를 줄여 대규모 학습 비용을 낮춘다. 내년 상반기 출하 예정이다.",
    publishedAt: "2026-12-05",
    category: "인프라·칩·하드웨어",
    saved: false,
  },
  {
    id: 6,
    url: "https://www.theverge.com/",
    source: "The Verge AI",
    titleKo: "분류되지 않은 기사 예시",
    summaryKo: "카테고리가 삭제되면 기사는 '미분류'로 표시된다.",
    publishedAt: "2026-12-04",
    category: null,
    saved: false,
  },
];

export function NewsFeed({ readOnly = false }: { readOnly?: boolean }) {
  const [selected, setSelected] = useState<string | null>(null); // null = 전체
  const articles = MOCK_ARTICLES.filter(
    (a) => selected === null || a.category === selected,
  );

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-2" aria-label="카테고리">
          {[null, ...CATEGORIES].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              onClick={() => setSelected(c)}
              aria-pressed={selected === c}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                selected === c
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-950"
                  : "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
              }`}
            >
              {c ?? "전체"}
            </button>
          ))}
        </nav>
        {!readOnly && (
          <button
            type="button"
            className="h-9 rounded-full bg-zinc-950 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            뉴스 가져오기
          </button>
        )}
      </div>

      {articles.length === 0 ? (
        <p className="py-20 text-center text-zinc-500">
          이 카테고리에는 아직 뉴스가 없습니다.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {articles.map((a) => (
            <li
              key={a.id}
              className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {a.category ?? "미분류"}
                </span>
                <span>
                  {a.source} · {a.publishedAt}
                </span>
              </div>
              <h2 className="text-base font-semibold leading-snug text-zinc-950 dark:text-zinc-50">
                {a.titleKo}
              </h2>
              <p className="flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {a.summaryKo}
              </p>
              <div className="flex gap-2">
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  원문보기
                </a>
                {!readOnly && (
                  <button
                    type="button"
                    disabled={a.saved}
                    className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  >
                    {a.saved ? "저장됨" : "저장하기"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
