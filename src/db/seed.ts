import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { sql } from "drizzle-orm";
import { categories } from "./schema";

config({ path: ".env.local" });

// 초기 카테고리 5개. 설명은 Claude 자동 분류 기준으로 쓰인다.
const INITIAL_CATEGORIES = [
  {
    name: "AI 모델·연구",
    description: "새 AI 모델 출시, 성능 벤치마크, 논문, 연구 성과, 학습·추론 기술",
  },
  {
    name: "제품·서비스",
    description:
      "AI 기능이 들어간 앱·서비스·도구의 출시와 업데이트(챗봇, 에이전트, 코딩 도구 등)",
  },
  {
    name: "기업·투자",
    description: "스타트업 투자 유치, 인수합병, 기업 전략, 인사, 실적, 파트너십",
  },
  {
    name: "규제·정책·윤리",
    description: "AI 관련 법안, 정부 정책, 소송·저작권, 안전성, 편향, 윤리 논쟁",
  },
  {
    name: "인프라·반도체",
    description: "GPU·칩, 데이터센터, 클라우드, 전력 등 AI를 돌리는 하드웨어와 인프라",
  },
];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL이 설정되지 않았습니다.");
  const db = drizzle({ client: neon(process.env.DATABASE_URL), casing: "snake_case" });

  // 같은 이름이 있으면 설명만 갱신한다(여러 번 실행해도 안전).
  await db
    .insert(categories)
    .values(INITIAL_CATEGORIES)
    .onConflictDoUpdate({
      target: categories.name,
      set: { description: sql`excluded.description` },
    });

  const rows = await db.select({ id: categories.id, name: categories.name }).from(categories);
  console.log(rows);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
