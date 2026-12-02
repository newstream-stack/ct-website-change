import type { NewsItem } from '../types';

interface PopularArticleListProps {
  items: NewsItem[];
  openArticle: (id: number) => void;
  title?: string;
}

/** 編號式熱門文章清單；分類頁與文章頁側欄共用。 */
export default function PopularArticleList({ items, openArticle, title = '熱門文章' }: PopularArticleListProps) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-3xl bg-[#F4F0EA] p-6 sm:p-7">
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2 h-2 rounded-full bg-brand-red" />
          <span className="font-display text-[10px] font-bold uppercase tracking-[0.24em] text-brand-red">
            Most Read
          </span>
        </div>
        <h2 className="font-serif text-xl font-black tracking-tight text-theme-text">
          {title}
        </h2>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((news, index) => (
          <button
            type="button"
            key={news.id}
            className="w-full text-left flex items-start gap-3.5 p-2.5 -mx-2.5 rounded-2xl hover:bg-theme-bg transition-colors cursor-pointer group"
            onClick={() => openArticle(news.id)}
          >
            <span className="font-display font-bold text-lg text-brand-red/70 group-hover:text-brand-red transition-colors leading-none shrink-0 w-7 pt-0.5">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="font-serif font-bold text-sm md:text-base text-theme-text leading-snug group-hover:text-brand-red transition-colors line-clamp-3">
              {news.title}
            </h3>
          </button>
        ))}
      </div>
    </div>
  );
}
