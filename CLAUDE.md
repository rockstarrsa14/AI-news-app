# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 현황

범위, 데이터 모델, API, 구현 순서의 기준 문서는 `PRD.md`(한국어)다. 스택은 Next.js 16.4.6(App Router, `cacheComponents` 사용, `src/` 디렉터리, 별칭 `@/*`), React 19.3, Tailwind 4, TypeScript이며, Clerk, Neon + Drizzle, Anthropic SDK, Notion MCP 클라이언트, `fast-xml-parser`가 설치되어 있다. 테스트 러너는 설정되어 있지 않다.

구현됨:

- Clerk 로그인 화면(`src/app/page.tsx`)과 `src/proxy.ts`
- 대시보드(`src/app/dashboard/page.tsx`): 카테고리 필터(`?category=`), 키워드 검색(`?q=`, 한국어·원문의 제목과 요약), 페이지네이션(`?page=`, 9개씩). DB는 서버 컴포넌트에서 직접 조회한다
- 뉴스 가져오기(`POST /api/news/fetch`, `src/lib/rss/`): 최근 24시간, 소스당 최대 30개, Claude(`src/lib/ai/enrich.ts`) 동시 5건
- Notion 저장(`POST /api/news/[id]/save`, `src/lib/notion/`)
- 뉴스 삭제(`DELETE /api/news/[id]`): 카드 오른쪽 상단 X 버튼, DB에서 완전 삭제
- DB 스키마(`src/db/schema.ts`), 마이그레이션(`drizzle/`), 시드

아직 없음:

- 첫 화면의 [게스트로 보기] 버튼(`/dashboard`는 로그인 없이 URL로 열면 읽기 전용으로 보인다)
- 카테고리 추가/수정/삭제 API와 UI
- `GET /api/news`, `GET /api/categories`

## UI 가이드

화면·스타일 작업(컬러, 레이아웃, 카드/카테고리 컴포넌트, 버튼, 상태 표시 등)은 `ui.md`를 따른다. UI 코드를 작성하거나 수정하기 전에 `ui.md`를 먼저 읽는다.

## 명령어

- `npm run dev` — 개발 서버
- `npm run build` — 프로덕션 빌드(타입 체크 포함)
- `npm run lint` — ESLint (flat config, `eslint.config.mjs`)
- `npm run db:generate` / `npm run db:migrate` — Drizzle 마이그레이션 생성 / 적용
- `npm run db:seed` — 초기 카테고리 시드
- `npm run db:studio` — Drizzle Studio

환경변수는 `.env.local`에 둔다: `DATABASE_URL`, `ANTHROPIC_API_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NOTION_TOKEN`, `NOTION_DATA_SOURCE_ID`.

## 새 기능 개발 워크플로

새 기능은 `/news-workflow [브랜치 이름]` 슬래시 명령으로 개발한다(정의: `.claude/commands/news-workflow.md`).

1. 현재 상태 확인 (`main`이 아니면 경고 후 이동할지 질문)
2. 새 브랜치 생성 (이름이 없으면 기능을 묻고 영어 소문자-하이픈 형식으로 제안)
3. 개발 시작 안내 및 기술 스택·컨벤션 정리
4. `완료` 또는 `done` 입력 시 lint·build 실행, 커밋 메시지 제안, 사용자 확인 후 커밋하고 `main`에 병합
5. 작업 내용 요약 (push는 요청할 때만)

## Next.js 버전 주의

`AGENTS.md`에 따르면 이 Next.js 버전은 일반적인 학습 데이터와 다른 호환성 깨짐(breaking change)이 있다. Next.js 코드(라우팅, 미들웨어/프록시, 캐싱 등)를 작성하기 전에 `node_modules/next/dist/docs/`의 관련 가이드를 읽고, 폐기(deprecation) 안내를 따른다.

## 아키텍처 (PRD 기준, 미구현 항목은 "프로젝트 현황" 참고)

- **인증 모델:** 로그인은 Clerk를 사용한다. "게스트"는 첫 화면에서 선택하는 별도의 읽기 전용 모드([로그인] / [게스트로 보기])이며, 구현 방식은 미정이다(PRD §11, 예: 쿠키). 게스트는 같은 공유 데이터를 본다. 쓰기 API(`POST /api/news/fetch`, 카테고리 POST/PATCH/DELETE, `POST /api/news/[id]/save`, `DELETE /api/news/[id]`)는 서버에서 Clerk 인증을 검증해야 하며 게스트에게는 403을 반환한다. UI에서 버튼을 숨기는 것만으로는 부족하다. GET 엔드포인트는 로그인 사용자와 게스트 모두에게 열려 있다.
- **데이터:** Neon + Drizzle, 테이블은 `categories`와 `articles` 두 개다. 데이터는 모든 사용자가 공유한다(사용자별 구분 없음). `articles.url`은 unique이며 URL 정규화 후 비교한다. 이것이 재번역(Claude 비용)과 중복 카드를 막는 중복 제거 기준이다. 카테고리를 삭제하면 `articles.categoryId`는 null("미분류")이 된다. 초기 카테고리 5개를 시드한다.
- **가져오기 파이프라인:** 두 RSS 피드(TechCrunch AI, The Verge AI) 읽기 → 이미 저장된 URL 제외 → 소스당 상한 적용 → 신규 기사를 병렬 처리(서버리스 타임아웃 대비) → 기사당 Claude 호출 1회로 한국어 제목, 한국어 요약, 현재 카테고리 이름+설명 중 선택한 카테고리를 생성 → 저장. 일부 실패 시에도 성공한 기사는 유지하고 오류 메시지를 보여주며, UI에 진행 상태를 표시한다.
- **Notion 저장:** Next.js 서버가 Notion MCP 서버의 MCP 클라이언트로 동작하여 하나의 Notion 데이터베이스에 저장한다(제목, 요약, 카테고리, URL, 출처, 날짜). 중복 저장을 막기 위해 `articles.notionPageUrl`을 기록하고, 버튼은 "저장됨"으로 바뀐다.
- **비밀 값:** Anthropic, Clerk, Neon, Notion 키는 환경변수로 관리하며 클라이언트에 노출하지 않는다.

## 범위 밖 (만들지 말 것)

카테고리 변경 후 기존 기사 재분류, 사용자별 데이터 분리, 소스 추가/삭제 UI, 자동 주기 수집(수집은 버튼 클릭 시에만 실행).
