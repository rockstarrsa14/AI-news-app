# AI news collection

해외 AI 뉴스를 RSS로 모아 Claude가 한국어로 번역·요약·분류하고, 카드 뉴스로 보여주는 웹앱입니다. 마음에 드는 뉴스는 Notion 데이터베이스에 저장할 수 있습니다.

## 주요 기능

- **뉴스 가져오기:** TechCrunch AI와 The Verge AI의 최근 24시간 기사를 가져옵니다(소스당 최대 30건).
- **번역·요약·분류:** Claude가 한국어 제목과 요약을 만들고 카테고리를 고릅니다.
- **중복 제거:** 정규화한 원문 URL을 기준으로, 이미 저장한 기사는 다시 처리하지 않습니다.
- **카테고리 필터:** 카테고리별로 골라 보고, 페이지당 9건씩 넘겨 볼 수 있습니다.
- **Notion 저장:** 카드의 `뉴스 저장` 버튼을 누르면 Notion에 저장되고 `저장됨`으로 바뀝니다.
- **로그인:** Clerk를 사용합니다. 뉴스 가져오기와 저장은 로그인한 사용자만 할 수 있습니다.

### 아직 구현하지 않은 기능

- 첫 화면의 `게스트로 보기` 버튼
- 카테고리 추가·수정·삭제

전체 요구사항은 [PRD.md](PRD.md)에 있습니다.

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프레임워크 | Next.js 16 (App Router), React 19, TypeScript |
| 스타일 | Tailwind CSS 4 |
| 인증 | Clerk |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| AI | Claude API (Anthropic SDK) |
| Notion 연동 | Notion MCP 서버 (Next.js 서버가 MCP 클라이언트로 호출) |

## 시작하기

### 준비물

- Node.js 20.9 이상
- [Clerk](https://clerk.com), [Neon](https://neon.com), [Anthropic](https://console.anthropic.com), [Notion](https://www.notion.so) 계정

### 1. 설치

```bash
git clone https://github.com/rockstarrsa14/AI-news-app.git
cd AI-news-app
npm install
```

### 2. 환경변수

프로젝트 루트에 `.env.local` 파일을 만듭니다. 이 파일은 Git에 올라가지 않습니다.

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Neon
DATABASE_URL=

# Claude API
ANTHROPIC_API_KEY=

# Notion
NOTION_TOKEN=
NOTION_DATA_SOURCE_ID=
```

### 3. 데이터베이스

테이블을 만들고 초기 카테고리 5개를 넣습니다.

```bash
npm run db:migrate
```

### 4. Notion 설정

1. Notion에 데이터베이스를 만들고 아래 속성을 **이름과 타입 그대로** 추가합니다.

   | 속성 이름 | 타입 | 저장되는 값 |
   | --- | --- | --- |
   | 제목 | 제목(Title) | 한국어 제목 |
   | 요약 | 텍스트 | 한국어 요약 |
   | 카테고리 | 선택(Select) | 카테고리 이름 |
   | 출처 | URL | 원문 URL |
   | 날짜 | 날짜 | 발행일 |

2. [Notion 통합 페이지](https://www.notion.so/profile/integrations)에서 내부(Internal) 통합을 만들고, 토큰을 `NOTION_TOKEN`에 넣습니다.
3. 데이터베이스의 `⋯` → **연결**에서 만든 통합을 추가합니다.
4. 데이터베이스 설정의 **데이터 소스 관리**에서 데이터 소스 ID를 복사해 `NOTION_DATA_SOURCE_ID`에 넣습니다. 데이터베이스 ID와는 다른 값입니다.

### 5. 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 로그인한 뒤 `뉴스 가져오기`를 누릅니다.

## 명령어

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드(타입 체크 포함) |
| `npm run start` | 빌드한 앱 실행 |
| `npm run lint` | ESLint 검사 |
| `npm run db:generate` | 스키마 변경으로 마이그레이션 파일 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |
| `npm run db:seed` | 초기 카테고리 5개 다시 넣기(같은 이름은 설명만 갱신) |
| `npm run db:studio` | Drizzle Studio 실행 |

## 프로젝트 구조

```
src/
├── app/
│   ├── page.tsx              # 로그인 화면
│   ├── dashboard/            # 뉴스 대시보드
│   └── api/news/
│       ├── fetch/            # POST: 뉴스 가져오기
│       └── [id]/save/        # POST: Notion에 저장
├── components/               # 뉴스 카드, 카테고리 바, 버튼 등
├── db/                       # Drizzle 스키마와 연결
├── lib/
│   ├── rss/                  # RSS 수집과 URL 정규화
│   ├── ai/                   # Claude 번역·요약·분류
│   └── notion/               # Notion MCP 클라이언트
└── proxy.ts                  # Clerk 세션 연결
drizzle/                      # 데이터베이스 마이그레이션
```

## 참고 사항

- Notion 저장에 쓰는 `@notionhq/notion-mcp-server`는 Notion이 더 이상 적극적으로 관리하지 않는 패키지입니다.
- Notion 저장은 서버에서 별도 프로세스를 실행합니다. 서버리스 환경에 배포할 때는 동작 확인이 필요합니다.

## 문서

- [PRD.md](PRD.md): 제품 요구사항
- [ui.md](ui.md): UI 가이드
