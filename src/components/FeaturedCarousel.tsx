import { NewsItem } from '../types';
import { useCarousel } from '../hooks/useCarousel';

interface FeaturedCarouselProps {
  articles: NewsItem[];
  openArticle: (id: number) => void;
  eyebrowLabel?: string;
  categoryLabel?: string;
  readMoreLabel?: string;
}

export default function FeaturedCarousel({
  articles,
  openArticle,
  eyebrowLabel = 'Featured Selection',
  categoryLabel,
  readMoreLabel = 'Read More',
}: FeaturedCarouselProps) {
  const { activeIndex, setActiveIndex, next, prev } = useCarousel(articles.length, { enabled: articles.length > 0 });

  if (articles.length === 0) return null;

  return (
    <div className="max-w-[1400px] mx-auto relative overflow-hidden rounded-3xl bg-[#F4F0EA]">
      <div className="relative w-full aspect-[832/470] bg-black overflow-hidden group/img">
        {articles.map((article, idx) => (
          <img
            // 三張輪播圖都疊在同一個位置、都算在視窗內，統一 lazy 沒有意義且會拖慢
            // 首屏；只讓第一張（LCP 候選）維持 eager，其餘交給瀏覽器延後。
            loading={idx === 0 ? 'eager' : 'lazy'}
            decoding="async"
            key={article.id}
            src={article.imageUrl}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
              idx === activeIndex ? 'opacity-100' : 'opacity-0'
            }`}
            alt={article.title}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

        {/* Progress segments — signal auto-advancing carousel at a glance */}
        {articles.length > 1 && (
          <div className="absolute top-4 md:top-6 inset-x-4 md:inset-x-6 z-20 flex items-center gap-1.5">
            {articles.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className="relative h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
              >
                <span
                  key={`${idx}-${idx === activeIndex ? activeIndex : 'static'}`}
                  className={`absolute inset-y-0 left-0 bg-brand-red rounded-full ${
                    idx < activeIndex
                      ? 'w-full'
                      : idx === activeIndex
                      ? 'w-full animate-carousel-progress'
                      : 'w-0'
                  }`}
                />
              </button>
            ))}
          </div>
        )}

        {articles.length > 1 && (
          <div className="absolute top-9 md:top-12 left-4 md:left-6 z-20 rounded-full bg-black/45 px-3 py-1 font-display text-[10px] md:text-xs font-bold tracking-[0.2em] text-white/90 uppercase">
            {String(activeIndex + 1).padStart(2, '0')} / {String(articles.length).padStart(2, '0')}
          </div>
        )}

        <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between z-20 opacity-100 md:opacity-0 md:group-hover/img:opacity-100 transition-opacity duration-300">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); prev(); }}
            aria-label="上一則精選文章"
            className="w-10 h-10 md:w-12 md:h-12 bg-black/45 hover:bg-brand-red rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <i className="fas fa-chevron-left text-xs md:text-sm" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); next(); }}
            aria-label="下一則精選文章"
            className="w-10 h-10 md:w-12 md:h-12 bg-black/45 hover:bg-brand-red rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <i className="fas fa-chevron-right text-xs md:text-sm" />
          </button>
        </div>
      </div>

      {articles.map((article, idx) => (
        <div key={article.id} className={idx === activeIndex ? 'block' : 'hidden'}>
          <div className="p-6 sm:p-8 md:p-10 lg:p-12">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
                {eyebrowLabel}
              </span>
              <span className="text-theme-text/30">·</span>
              <span className="rounded-full bg-theme-bg px-3 py-0.5 text-[11px] font-bold text-theme-text/75">
                {categoryLabel ?? article.subCategory ?? article.category}
              </span>
            </div>
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight mb-4 leading-snug text-theme-text cursor-pointer hover:text-brand-red transition-colors"
              onClick={() => openArticle(article.id)}
            >
              {article.title}
            </h2>
            <p className="text-theme-text/65 leading-relaxed mb-7 text-sm md:text-base max-w-3xl line-clamp-2 md:line-clamp-3">
              {article.excerpt}
            </p>
            <button
              type="button"
              onClick={() => openArticle(article.id)}
              className="inline-flex items-center gap-2 rounded-full bg-theme-text text-theme-bg hover:bg-brand-red hover:text-white text-xs font-bold tracking-wider px-5 py-2.5 transition-colors cursor-pointer"
            >
              {readMoreLabel} <i className="fas fa-arrow-right text-[10px]" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
