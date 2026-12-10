import type { Article } from "@/db/schema";
import { DeleteNewsButton } from "@/components/delete-news-button";
import { SaveNewsButton, SavedBadge } from "@/components/save-news-button";

export type NewsCardData = Pick<
  Article,
  | "id"
  | "url"
  | "source"
  | "titleOriginal"
  | "descriptionOriginal"
  | "titleKo"
  | "summaryKo"
  | "publishedAt"
  | "notionPageUrl"
> & { categoryName: string | null };

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "long",
  day: "numeric",
});

export function NewsCard({
  article,
  canEdit,
}: {
  article: NewsCardData;
  canEdit: boolean;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-navy hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span className="w-fit rounded-full bg-navy-soft px-2.5 py-0.5 text-xs font-medium text-navy">
          {article.categoryName ?? "미분류"}
        </span>
        {canEdit && (
          <DeleteNewsButton
            articleId={article.id}
            title={article.titleKo ?? article.titleOriginal}
          />
        )}
      </div>
      <h2 className="line-clamp-2 text-base leading-snug font-semibold text-black">
        {article.titleKo ?? article.titleOriginal}
      </h2>
      <p className="line-clamp-3 text-sm leading-relaxed text-zinc-700">
        {article.summaryKo ?? article.descriptionOriginal}
      </p>
      <p className="text-xs text-zinc-500">
        {article.source}
        {article.publishedAt && (
          <>
            {" · "}
            <time dateTime={article.publishedAt.toISOString()}>
              {dateFormat.format(article.publishedAt)}
            </time>
          </>
        )}
      </p>
      <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-3">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          원문 보기
        </a>
        {article.notionPageUrl ? (
          <SavedBadge />
        ) : (
          canEdit && <SaveNewsButton articleId={article.id} />
        )}
      </div>
    </article>
  );
}
