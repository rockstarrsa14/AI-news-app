import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull().unique(),
  description: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const articles = pgTable(
  "articles",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    // 정규화된 원문 URL. 중복 번역·중복 카드 방지 기준
    url: text().notNull().unique(),
    source: text().notNull(),
    titleOriginal: text().notNull(),
    // RSS 원문 설명(요약 입력용)
    descriptionOriginal: text(),
    // 번역·요약 전에는 null. 카드는 원문으로 대체 표시한다
    titleKo: text(),
    summaryKo: text(),
    imageUrl: text(),
    publishedAt: timestamp({ withTimezone: true }),
    // 카테고리 삭제 시 null = "미분류"
    categoryId: integer().references(() => categories.id, {
      onDelete: "set null",
    }),
    notionPageUrl: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("articles_category_id_idx").on(t.categoryId),
    index("articles_published_at_idx").on(t.publishedAt),
  ],
);

export type Category = typeof categories.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
