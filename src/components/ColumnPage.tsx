import { useState } from 'react';
import { getNewsByCategory } from '../api/news';
import { getColumnists } from '../api/columnists';
import AsyncPageState from './AsyncPageState';
import SummitBanner from './SummitBanner';
import FeaturedCarousel from './FeaturedCarousel';
import { useAsyncData } from '../hooks/useAsyncData';

interface ColumnPageProps {
  openArticle: (id: number) => void;
  initialSubCategory?: string | null;
}

const COLUMN_TABS = ['好牧人', '天路客', '國度之聲'];

export default function ColumnPage({ openArticle, initialSubCategory }: ColumnPageProps) {
  const resolveTab = (sub?: string | null) => (sub && COLUMN_TABS.includes(sub) ? sub : '好牧人');
  const [activeTab, setActiveTab] = useState(() => resolveTab(initialSubCategory));

  // Header submenu links (專欄 → 天路客 etc.) land here with a specific tab
  // pre-selected; switching tabs within 專欄 doesn't remount, so adjust during render.
  const [syncedSubCategory, setSyncedSubCategory] = useState(initialSubCategory);
  if (syncedSubCategory !== initialSubCategory) {
    setSyncedSubCategory(initialSubCategory);
    setActiveTab(resolveTab(initialSubCategory));
  }

  // Get featured articles
  const { data, error, isLoading, reload } = useAsyncData(
    'column-page',
    async (signal) => {
      const [columnNews, columnists] = await Promise.all([
        getNewsByCategory('專欄', { signal }),
        getColumnists(undefined, { signal }),
      ]);
      return { columnNews, columnists };
    },
    null,
  );
  const featuredArticles = data?.columnNews.slice(0, 3) ?? [];
  const filteredColumnists = data?.columnists.filter((columnist) => columnist.subCategory === activeTab) ?? [];

  if (isLoading) return <AsyncPageState />;
  if (error) return <AsyncPageState error={error} onRetry={reload} />;

  return (
    <div className="pt-[136px] md:pt-40 pb-36 bg-theme-bg text-theme-text min-h-screen">
      {/* 1. Page Header */}
      <div className="px-5 md:px-12 lg:px-20 mb-8 md:mb-10">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="w-2 h-2 rounded-full bg-brand-gold" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-gold">
              Columns & Perspectives
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif font-black tracking-tight text-theme-text leading-none">
            專欄
          </h1>
        </div>
      </div>

      <div className="px-5 md:px-12 lg:px-20 mb-10 md:mb-16">
        <div className="max-w-[1400px] mx-auto rounded-3xl overflow-hidden">
          <SummitBanner className="border-0 rounded-none" />
        </div>
      </div>

      {/* 2. Featured Columnist spotlight */}
      <div className="px-5 md:px-12 lg:px-20 mb-12 md:mb-16">
        <FeaturedCarousel
          articles={featuredArticles}
          openArticle={openArticle}
          eyebrowLabel="Editor's Choice"
          categoryLabel="Column"
          readMoreLabel="Read Full Column"
        />
      </div>

      {/* 3. Column Navigation/Tabs */}
      <div className="px-5 md:px-12 lg:px-20 mb-10 md:mb-14">
        <div className="max-w-[1400px] mx-auto">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F4F0EA] p-1.5">
            {COLUMN_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full py-2 px-5 sm:px-6 text-xs sm:text-sm font-bold tracking-wider transition-colors cursor-pointer ${
                  activeTab === tab
                    ? 'bg-theme-text text-theme-bg'
                    : 'text-theme-text/65 hover:text-theme-text'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Columnist Cards - Contemporary Sand Grid */}
      <div className="px-5 md:px-12 lg:px-20 mb-16 md:mb-24">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredColumnists.map((author) => (
            <button
              key={author.id}
              type="button"
              onClick={() => openArticle(author.latestArticleId)}
              className="group text-center flex flex-col items-center rounded-3xl bg-[#F4F0EA] hover:bg-[#ECE6DC] p-7 md:p-8 transition-colors cursor-pointer"
            >
              {/* Profile Frame */}
              <div className="relative mb-6 flex justify-center">
                <div className="w-24 h-24 md:w-28 md:h-28 shrink-0 rounded-full bg-theme-bg ring-4 ring-theme-bg overflow-hidden">
                  <img
                    src={author.avatarUrl}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                    alt={author.name}
                  />
                </div>
                <span className="absolute -bottom-2.5 rounded-full px-3 py-0.5 bg-brand-red text-white text-[10px] font-bold tracking-wider">
                  認證作家
                </span>
              </div>

              {/* Info */}
              <h4 className="font-serif text-xl md:text-2xl font-black tracking-tight text-theme-text mb-2 group-hover:text-brand-red transition-colors">
                {author.name}
              </h4>
              <div className="flex items-center justify-center gap-2 mb-4 text-[11px] text-theme-text/50">
                <span className="font-display tracking-wider uppercase font-bold">{author.latestArticleDate}</span>
                <span className="w-1 h-1 bg-brand-gold rounded-full" />
                <span className="font-bold text-brand-gold">最新</span>
              </div>
              <h5 className="font-bold text-sm md:text-base leading-relaxed text-theme-text/80 group-hover:text-brand-red transition-colors line-clamp-2 mb-5">
                {author.latestArticleTitle}
              </h5>
              <span className="mt-auto inline-flex items-center gap-1.5 rounded-full bg-theme-bg group-hover:bg-brand-red text-theme-text/70 group-hover:text-white text-xs font-bold px-4 py-1.5 transition-colors">
                閱讀專欄 <i className="fas fa-arrow-right text-[10px]" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 5. Mission Section - Warm Charcoal Quote Block */}
      <div className="px-5 md:px-12 lg:px-20">
        <div className="max-w-[1400px] mx-auto rounded-3xl bg-[#181715] text-white py-16 md:py-24 px-6 sm:px-12 text-center relative overflow-hidden">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[140px] md:text-[240px] font-serif text-white/[0.04] leading-none pointer-events-none select-none">
            VOICE
          </div>
          <div className="relative z-10">
            <span className="font-serif text-5xl font-black text-brand-gold leading-none block mb-3">“</span>
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-serif font-black text-white leading-tight max-w-4xl mx-auto">
              文字是靈魂的迴響，專欄是思想的祭壇。讓我們用最真誠的筆觸，紀錄這個時代的信仰深度。
            </h2>
            <div className="w-14 h-1 rounded-full bg-brand-gold mx-auto mt-10" />
          </div>
        </div>
      </div>
    </div>
  );
}
