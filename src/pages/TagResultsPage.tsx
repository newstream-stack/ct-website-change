import { getNewsByTag } from '../api/news';
import AsyncPageState from '../components/AsyncPageState';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatArticleDate } from '../utils/date';

interface TagResultsPageProps {
  tag: string;
  openArticle: (id: number) => void;
}

export default function TagResultsPage({ tag, openArticle }: TagResultsPageProps) {
  const { data: articles, error, isLoading, reload } = useAsyncData(
    `news-tag:${tag}`,
    (signal) => getNewsByTag(tag, { signal }),
    [],
  );

  if (isLoading) return <AsyncPageState />;
  if (error) return <AsyncPageState error={error} onRetry={reload} />;

  return (
    <div className="pt-[190px] md:pt-48 pb-32 px-5 md:px-12 lg:px-20 min-h-screen bg-theme-bg text-theme-text">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 md:mb-14">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="w-2 h-2 rounded-full bg-brand-red" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
              Tag Archive
            </span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-none">
              #{tag.toUpperCase()}
            </h1>
            <span className="rounded-full bg-[#F4F0EA] px-4 py-1.5 text-xs font-bold text-theme-text/70">
              共 {articles.length} 篇相關文章
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {articles.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => openArticle(article.id)}
              className="group flex flex-col text-left cursor-pointer"
            >
              <div className="relative aspect-[832/470] overflow-hidden rounded-2xl bg-theme-text/5 mb-4">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                />
                <span className="absolute top-3 left-3 rounded-full bg-theme-bg/95 text-brand-red text-[10px] font-bold px-3 py-1">
                  {article.category}
                </span>
              </div>
              <h2 className="font-serif text-xl md:text-2xl font-black tracking-tight leading-snug group-hover:text-brand-red transition-colors">
                {article.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-theme-text/65 line-clamp-2">{article.excerpt}</p>
              <div className="mt-auto pt-4 flex items-center gap-2 text-xs text-theme-text/45">
                <span className="font-medium truncate">{article.author}</span>
                <span className="w-1 h-1 rounded-full bg-theme-text/25 shrink-0" />
                <span className="font-display text-[11px] tracking-wider uppercase shrink-0">
                  {formatArticleDate(article.date)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
