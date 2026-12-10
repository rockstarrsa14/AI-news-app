import "server-only";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import {
  StdioClientTransport,
  getDefaultEnvironment,
} from "@modelcontextprotocol/sdk/client/stdio.js";

export type NotionNews = {
  title: string;
  summary: string;
  category: string | null;
  url: string;
  publishedAt: Date | null;
};

// 사용자에게 그대로 보여줘도 되는 설정 오류
export class NotionConfigError extends Error {}

// Notion 텍스트 속성은 한 조각당 2000자까지다
const text = (content: string) => [{ text: { content: content.slice(0, 2000) } }];

// Notion MCP 서버를 자식 프로세스로 실행하고, 데이터베이스에 페이지 1개를 만든 뒤 URL을 돌려준다.
export async function createNewsPage(news: NotionNews): Promise<string> {
  const token = process.env.NOTION_TOKEN;
  const dataSourceId = process.env.NOTION_DATA_SOURCE_ID;
  if (!token || !dataSourceId) {
    throw new NotionConfigError(
      "NOTION_TOKEN, NOTION_DATA_SOURCE_ID 환경변수를 설정해 주세요.",
    );
  }

  const client = new Client({ name: "ai-news-collector", version: "0.1.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [
      path.join(
        /* turbopackIgnore: true */ process.cwd(),
        "node_modules/@notionhq/notion-mcp-server/bin/cli.mjs",
      ),
    ],
    env: { ...getDefaultEnvironment(), NOTION_TOKEN: token },
  });

  try {
    await client.connect(transport);
    const result = await client.callTool({
      name: "API-post-page",
      arguments: {
        parent: { type: "data_source_id", data_source_id: dataSourceId },
        // 속성 이름은 Notion "AI news collection" 데이터베이스와 일치해야 한다
        properties: {
          제목: { title: text(news.title) },
          요약: { rich_text: text(news.summary) },
          // select 옵션 이름에는 쉼표를 쓸 수 없다. 없는 옵션은 Notion이 자동 생성한다
          카테고리: {
            select: { name: (news.category ?? "미분류").replaceAll(",", " ") },
          },
          출처: { url: news.url },
          ...(news.publishedAt && {
            날짜: { date: { start: news.publishedAt.toISOString() } },
          }),
        },
      },
    });

    // API 오류도 도구 결과(JSON 텍스트)로 돌아오므로 본문을 확인한다
    const [first] = result.content as { type: string; text?: string }[];
    const body = parseJson(first?.text);
    if (result.isError || body?.object !== "page" || typeof body.url !== "string") {
      throw new Error(`Notion 저장 실패: ${first?.text ?? "빈 응답"}`);
    }
    return body.url;
  } finally {
    await client.close();
  }
}

function parseJson(value: string | undefined) {
  try {
    return JSON.parse(value ?? "") as { object?: string; url?: unknown };
  } catch {
    return null;
  }
}
