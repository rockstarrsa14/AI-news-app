import { XMLParser } from "fast-xml-parser";

export type RawItem = {
  url: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  publishedAt: Date | null;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  processEntities: true,
  htmlEntities: true,
  parseTagValue: false,
});

type Node = Record<string, unknown>;

const asArray = <T>(v: T | T[] | undefined): T[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

// 태그 값은 문자열이거나 속성이 있으면 { "#text": ... } 객체다
function text(v: unknown): string {
  if (typeof v === "string") return v.trim();
  if (v && typeof v === "object" && "#text" in v) return text((v as Node)["#text"]);
  return "";
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    // CDATA 안의 HTML 엔티티는 파서가 디코딩하지 않으므로 직접 처리한다
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#?apos;|&rsquo;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function toDate(v: unknown): Date | null {
  const s = text(v);
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function firstImage(html: string): string | null {
  const m = html.match(/<img\b[^>]*?\bsrc=["']([^"']+)["']/i);
  return m ? m[1] : null;
}

// RSS 2.0(TechCrunch)와 Atom(The Verge)을 공통 형태로 변환한다
export function parseFeed(xml: string): RawItem[] {
  const doc = parser.parse(xml) as Node;
  const rssItems = asArray(((doc.rss as Node | undefined)?.channel as Node | undefined)?.item as Node | Node[] | undefined);
  const atomEntries = asArray((doc.feed as Node | undefined)?.entry as Node | Node[] | undefined);

  if (rssItems.length === 0 && atomEntries.length === 0 && !doc.rss && !doc.feed) {
    throw new Error("지원하지 않는 피드 형식입니다.");
  }

  const items: RawItem[] = [];

  for (const it of rssItems) {
    const body = text(it["content:encoded"]) || text(it.description);
    const media = asArray(it["media:content"] as Node | Node[] | undefined)[0];
    const enclosure = it.enclosure as Node | undefined;
    items.push({
      url: text(it.link),
      title: text(it.title),
      description: stripHtml(text(it.description)) || null,
      imageUrl:
        (media?.["@_url"] as string | undefined) ??
        (enclosure?.["@_url"] as string | undefined) ??
        firstImage(body),
      publishedAt: toDate(it.pubDate),
    });
  }

  for (const e of atomEntries) {
    const links = asArray(e.link as Node | Node[] | undefined);
    const link = links.find((l) => !l["@_rel"] || l["@_rel"] === "alternate") ?? links[0];
    const content = text(e.content);
    items.push({
      url: (link?.["@_href"] as string | undefined) ?? "",
      title: stripHtml(text(e.title)),
      description: stripHtml(text(e.summary)) || null,
      imageUrl: firstImage(content) ?? firstImage(text(e.summary)),
      publishedAt: toDate(e.published) ?? toDate(e.updated),
    });
  }

  return items;
}

// 일부 사이트(TechCrunch)는 기본 User-Agent를 차단하므로 식별 가능한 값을 보낸다
export async function fetchFeed(feedUrl: string): Promise<RawItem[]> {
  const res = await fetch(feedUrl, {
    headers: {
      "User-Agent": "ai-news-collector/1.0 (RSS reader)",
      Accept: "application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.8",
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseFeed(await res.text());
}
