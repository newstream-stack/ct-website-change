import { getNewsByAuthor } from '../api/news';
import AsyncPageState from '../components/AsyncPageState';
import { useAsyncData } from '../hooks/useAsyncData';
import { formatArticleDate } from '../utils/date';

interface AuthorResultsPageProps {
  author: string;
  openArticle: (id: number) => void;
}

export default function AuthorResultsPage({ author, openArticle }: AuthorResultsPageProps) {
  const { data: articles, error, isLoading, reload } = useAsyncData(
    `news-author:${author}`,
    (signal) => getNewsByAuthor(author, { signal }),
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
              Author Archive · 作者
            </span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-none">{author}</h1>
            <span className="rounded-full bg-[#F4F0EA] px-4 py-1.5 text-xs font-bold text-theme-text/70">
              共 {articles.length} 篇文章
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
              <div className="mt-auto pt-4 font-display text-[11px] tracking-wider uppercase text-theme-text/45">
                {formatArticleDate(article.date)}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
