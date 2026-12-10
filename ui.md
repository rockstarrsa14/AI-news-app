# UI 가이드 — AI news collection

카드 뉴스 형태의 대시보드가 메인 화면이다. 깔끔하고 읽기 편한 것을 최우선으로 하며, 스타일은 Tailwind CSS 4 유틸리티 클래스로만 작성한다.

## 1. 디자인 원칙

- **읽기 우선:** 장식보다 가독성. 여백을 넉넉히 두고, 한 화면에 강조 요소는 하나만 둔다.
- **세 가지 색만:** 네이비(강조), 블랙(텍스트), 화이트(배경). 그 외에는 회색 계열 중립색만 보조로 쓴다.
- **일관성:** 모서리 둥글기, 간격, 그림자 단계를 아래 토큰으로 통일한다.

## 2. 컬러

| 역할 | 값 | Tailwind |
| --- | --- | --- |
| 메인(네이비) | `#0B1F3A` | `navy` (커스텀 토큰) |
| 네이비 hover | `#13305A` | `navy-hover` |
| 네이비 연한 배경 | `#E8EDF5` | `navy-soft` |
| 텍스트(블랙) | `#0A0A0A` | `text-black` / `text-zinc-950` |
| 보조 텍스트 | `#52525B` | `text-zinc-600` |
| 배경(화이트) | `#FFFFFF` | `bg-white` |
| 페이지 배경 | `#F7F8FA` | `bg-zinc-50` 근접 |
| 구분선 | `#E4E4E7` | `border-zinc-200` |

`src/app/globals.css`의 `@theme inline`에 네이비 토큰을 추가해 쓴다.

```css
@theme inline {
  --color-navy: #0b1f3a;
  --color-navy-hover: #13305a;
  --color-navy-soft: #e8edf5;
}
```

규칙:
- 네이비는 헤더 배경, 주요 버튼, 선택된 카테고리, 카테고리 배지·원문 링크, 카드 hover 테두리, 포커스 링에 쓴다.
- 제목·본문 텍스트는 블랙, 보조 정보(출처·날짜)는 `zinc-600`.
- 다크 모드는 지원하지 않는다(색 구성을 단순하게 유지). 기존 `dark:` 클래스는 정리 대상이다.

## 3. 타이포그래피

- 폰트: 한글 가독성을 위해 시스템 산세리프(`font-sans`, Pretendard 사용 가능 시 우선).
- 앱 이름 `AI news collection`: `text-lg font-bold tracking-tight` (헤더), 로그인 화면은 `text-3xl`.
- 카드 제목: `text-base font-semibold leading-snug text-zinc-950`, 최대 2줄(`line-clamp-2`).
- 카드 요약: `text-sm leading-relaxed text-zinc-700`, 최대 3줄(`line-clamp-3`).
- 메타(출처·날짜): `text-xs text-zinc-500`.

## 4. 레이아웃

```
┌──────────────────────────────────────────────┐
│ Header: AI news collection     [가져오기] [User]│  네이비 배경, 흰 글자
├──────────────────────────────────────────────┤
│ 카테고리: [전체] [모델] [제품] … [+ 추가]       │  가로 스크롤 가능
├──────────────────────────────────────────────┤
│ ┌────┐ ┌────┐ ┌────┐                          │
│ │카드│ │카드│ │카드│   뉴스 카드 그리드          │
│ └────┘ └────┘ └────┘                          │
└──────────────────────────────────────────────┘
```

- 페이지 배경 `bg-zinc-50`, 콘텐츠 컨테이너 `mx-auto max-w-6xl px-6`.
- 헤더: 네이비 배경 `border-b border-navy bg-navy px-6 py-4`, 앱 이름은 흰색(`text-white`), 우측 액션.
- 섹션 간격: 헤더 → 카테고리 `py-4`, 카테고리 → 카드 목록 `mt-6`.

## 5. 카테고리 바 (카드 목록 위)

- 가로 한 줄 `flex flex-wrap gap-2` (모바일에서는 `overflow-x-auto flex-nowrap`).
- 첫 항목은 `전체`, 마지막에 `미분류`가 필요하면 표시한다.
- **칩 기본:** `rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-sm text-zinc-800 hover:border-navy hover:text-navy`
- **칩 선택됨:** `bg-navy border-navy text-white`
- **카테고리 추가 버튼:** 목록 **맨 끝**에 배치. 점선 테두리로 칩과 구분한다.
  `rounded-full border border-dashed border-zinc-400 px-4 py-1.5 text-sm text-zinc-600 hover:border-navy hover:text-navy` — 라벨 `+ 카테고리 추가`.
- 추가 버튼은 로그인 사용자에게만 보인다(게스트에게는 숨기되, 서버에서도 403으로 막는다).
- 추가 클릭 시 모달(또는 인라인 입력)로 이름과 설명을 입력받는다.

## 6. 뉴스 카드

그리드: `grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3`.

카드 컨테이너:
`flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-md hover:border-zinc-300`

카드 구성(위 → 아래):
1. **카테고리 배지:** `w-fit rounded-full bg-navy-soft px-2.5 py-0.5 text-xs font-medium text-navy`. 같은 줄 오른쪽 끝에 **삭제(X) 버튼**(`size-9`, `text-zinc-500 hover:bg-zinc-100 hover:text-navy`, 로그인 사용자에게만 표시).
2. **한국어 제목:** 3절 카드 제목 스타일.
3. **한국어 요약:** 3절 카드 요약 스타일.
4. **메타 줄:** `출처 · 날짜` (`text-xs text-zinc-500`).
5. **액션 줄** (`mt-auto flex items-center justify-between border-t border-zinc-100 pt-3`):
   - 좌: `원문 보기` 링크 — `text-sm font-medium text-navy hover:underline`, `target="_blank" rel="noopener noreferrer"`.
   - 우: `뉴스 저장` 버튼(아래 7절). 저장 완료 시 `저장됨`.

## 7. 버튼

| 종류 | 클래스 |
| --- | --- |
| 주요(Primary) | `rounded-lg bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-hover disabled:opacity-50` |
| 보조(Secondary) | `rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:border-navy hover:text-navy` |
| 저장됨(비활성) | `rounded-lg bg-zinc-100 px-3 py-1.5 text-sm text-zinc-500 cursor-default` |

- 헤더의 `뉴스 가져오기`는 Primary. 진행 중에는 비활성화하고 `가져오는 중…` + 작은 스피너를 표시한다.
- 모든 버튼에 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy`.

## 8. 상태 표시

- **로딩:** 카드 모양의 스켈레톤(`animate-pulse bg-zinc-200 rounded`) 6개.
- **빈 상태:** 중앙 정렬 안내문 `text-zinc-500` + Primary 버튼(`뉴스 가져오기`).
- **오류:** 일부 기사 실패 시 목록 위에 배너 — `rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm`, 왼쪽에 네이비 굵은 세로선(`border-l-4 border-l-navy`). 성공한 카드는 그대로 유지한다.
- **진행률:** 가져오기 중 `n / 전체` 텍스트와 얇은 네이비 진행 바(`h-1 bg-navy`).

## 9. 로그인 / 게스트 첫 화면

- 중앙 정렬, 흰 배경, 앱 이름 `AI news collection`(`text-3xl font-bold`)와 한 줄 설명.
- 버튼 두 개: `로그인`(Primary), `게스트로 보기`(Secondary).
- 게스트 모드에서는 쓰기 UI(가져오기, 카테고리 추가, 저장)를 숨긴다.

## 10. 반응형

- 모바일 우선. 기본 1열 → `sm` 2열 → `lg` 3열.
- 카테고리 바는 모바일에서 가로 스크롤(`overflow-x-auto`), 스크롤바는 숨긴다.
- 터치 대상은 최소 높이 36px 이상.

## 11. 접근성

- 텍스트와 배경의 명도 대비 4.5:1 이상(네이비/블랙 on 화이트는 충족).
- 선택된 카테고리에 `aria-pressed="true"`, 카테고리 바에 `role="group" aria-label="카테고리"`.
- 아이콘만 있는 버튼에는 `aria-label`을 둔다.
- 모달은 포커스 트랩과 `Esc` 닫기를 지원한다.

## 12. 구현 메모

- 컴포넌트 위치: `src/components/` (예: `news-feed.tsx`, `category-bar.tsx`, `news-card.tsx`).
- 클래스가 길어지면 컴포넌트로 분리하고, 임의 값(`[#0b1f3a]`) 대신 위의 `navy` 토큰을 사용한다.
- 범위 밖: 카테고리 변경 후 재분류, 소스 추가/삭제 UI 등은 만들지 않는다(`PRD.md`, `CLAUDE.md` 참고).
