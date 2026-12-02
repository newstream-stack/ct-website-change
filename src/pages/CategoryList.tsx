import { Fragment, useState } from 'react';
import type { NewsItem } from '../types';
import { getNewsByCategory, getPopularNews } from '../api/news';
import { getAd } from '../api/ads';

import NativeAdCard from '../components/NativeAdCard';
import StickySidebarAd from '../components/StickySidebarAd';
import PopularArticleList from '../components/PopularArticleList';
import AsyncPageState from '../components/AsyncPageState';
import SummitBanner from '../components/SummitBanner';
import FeaturedCarousel from '../components/FeaturedCarousel';
import { useAsyncData } from '../hooks/useAsyncData';
import { CT_FORUM_SUBCATEGORIES } from '../data/forumSubCategories';
import { formatArticleDate } from '../utils/date';

interface CategoryListProps {
  category: string;
  openArticle: (id: number) => void;
  initialSubCategory?: string | null;
}

// 生活情報的子分類必須與 Header 的 CATEGORY_SUBMENUS 一致，否則點選單會靜默落回「全部」
const LIFE_SUB_CATEGORIES = ['全部', '找工作', '找服務', '找學習', '找活動', '論壇消息', '桌布'];
const FORUM_SUB_CATEGORIES = ['全部', ...CT_FORUM_SUBCATEGORIES];
const SUB_CATEGORY_TABS: Record<string, string[]> = {
  '生活情報': LIFE_SUB_CATEGORIES,
  '基督教論壇報': FORUM_SUB_CATEGORIES,
};

const HERO_CAROUSEL_CATEGORIES = ['生活情報', '基督教論壇報', '人物見證'];
// 生活情報走雜誌式格狀版面（無側欄），其餘分類走列表 + 側欄版面
const MAGAZINE_CATEGORY = '生活情報';

const CATEGORY_ENGLISH_LABELS: Record<string, string> = {
  '最新文章': 'Latest News',
  '基督教論壇報': 'Christian Tribune',
  '人物見證': 'Testimonies',
  '生活情報': 'Life Info',
};

// ─── Shared pieces ───────────────────────────────────────────────────────────

function CategoryHeading({ category }: { category: string }) {
  const isLife = category === MAGAZINE_CATEGORY;
  const isTestimony = category === '人物見證';
  const dotColor = isLife ? 'bg-brand-teal' : isTestimony ? 'bg-brand-gold' : 'bg-brand-red';
  const eyebrowColor = isLife ? 'text-brand-teal' : isTestimony ? 'text-brand-gold' : 'text-brand-red';

  return (
    <div>
      {CATEGORY_ENGLISH_LABELS[category] && (
        <div className="flex items-center gap-2 mb-2.5">
          <span className={`w-2 h-2 rounded-full ${dotColor}`} />
          <span className={`font-display text-[11px] font-bold uppercase tracking-[0.26em] ${eyebrowColor}`}>
            {CATEGORY_ENGLISH_LABELS[category]}
          </span>
        </div>
      )}
      <h1 className="text-4xl md:text-6xl font-serif font-black tracking-tight text-theme-text leading-none">
        {category}
      </h1>
    </div>
  );
}

interface SubCategoryTabsProps {
  tabs: string[];
  selected: string;
  onSelect: (tab: string) => void;
  accent?: 'red' | 'teal';
}

function SubCategoryTabs({ tabs, selected, onSelect, accent = 'red' }: SubCategoryTabsProps) {
  return (
    <div className="overflow-x-auto flex flex-nowrap items-center gap-2 pb-2 hide-scrollbar px-5 md:px-0 snap-x">
      {tabs.map((tab) => {
        const isSelected = selected === tab;
        const activeClass =
          accent === 'teal'
            ? 'bg-brand-teal text-white'
            : 'bg-theme-text text-theme-bg';
        const idleClass =
          accent === 'teal'
            ? 'bg-[#F4F0EA] text-theme-text/75 hover:bg-brand-teal/15 hover:text-brand-teal'
            : 'bg-[#F4F0EA] text-theme-text/75 hover:bg-[#ECE6DC] hover:text-theme-text';

        return (
          <button
            key={tab}
            type="button"
            onClick={() => onSelect(tab)}
            className={`shrink-0 rounded-full py-2 px-4 sm:px-5 text-xs sm:text-sm font-bold tracking-wide transition-colors whitespace-nowrap snap-center cursor-pointer ${
              isSelected ? activeClass : idleClass
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
}

function EmptyNotice() {
  return (
    <div className="rounded-3xl bg-[#F4F0EA] py-20 px-6 text-center">
      <p className="text-theme-text/55 font-sans text-sm font-medium">此分類目前沒有文章。</p>
    </div>
  );
}

interface ArticleProps {
  news: NewsItem;
  openArticle: (id: number) => void;
}

/** 雜誌式格狀卡片（生活情報） */
function MagazineCard({ news, openArticle }: ArticleProps) {
  return (
    <button type="button" className="group flex flex-col text-left cursor-pointer" onClick={() => openArticle(news.id)}>
      <div className="relative aspect-[832/470] overflow-hidden rounded-2xl mb-4 bg-theme-text/5">
        <img
          src={news.imageUrl}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
          alt={news.title}
        />
        <span className="absolute top-3 left-3 rounded-full bg-theme-bg/95 text-brand-teal text-[10px] font-bold tracking-wider px-3 py-1">
          {news.subCategory || news.category}
        </span>
      </div>
      <h3 className="font-serif text-lg md:text-xl font-black tracking-tight text-theme-text mb-2.5 group-hover:text-brand-teal transition-colors leading-snug line-clamp-2">
        {news.title}
      </h3>
      <p className="text-theme-text/65 text-sm leading-relaxed line-clamp-3 mb-4">{news.excerpt}</p>
      <div className="mt-auto flex items-center justify-between gap-3 text-xs text-theme-text/45">
        <span className="font-medium truncate">{news.author}</span>
        <span className="font-display text-[11px] tracking-wider uppercase shrink-0">
          {formatArticleDate(news.date, { withYear: true })}
        </span>
      </div>
    </button>
  );
}

/** 圖文並排列表列（其餘分類） */
function ArticleRow({ news, openArticle }: ArticleProps) {
  return (
    <button
      type="button"
      className="w-full text-left flex flex-col md:flex-row md:items-center gap-5 md:gap-8 p-4 sm:p-5 -mx-4 sm:-mx-5 rounded-3xl hover:bg-[#F4F0EA] transition-colors group cursor-pointer"
      onClick={() => openArticle(news.id)}
    >
      <div className="w-full md:w-[45%] lg:w-[46%] aspect-[832/470] bg-theme-text/5 overflow-hidden rounded-2xl relative shrink-0">
        <img
          src={news.imageUrl}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
          alt={news.title}
        />
        <span className="absolute top-3 left-3 rounded-full bg-theme-bg/95 text-brand-red text-[10px] font-bold tracking-wider px-3 py-1">
          {news.subCategory || news.category}
        </span>
      </div>
      <div className="w-full md:w-[55%] lg:w-[54%] flex flex-col justify-center">
        <h2 className="text-lg sm:text-xl md:text-2xl font-serif font-black tracking-tight mb-2.5 text-theme-text group-hover:text-brand-red transition-colors leading-snug">
          {news.title}
        </h2>
        <p className="text-sm md:text-base text-theme-text/65 mb-4 line-clamp-2 md:line-clamp-3 leading-relaxed">
          {news.excerpt}
        </p>
        <div className="text-xs text-theme-text/50 mt-auto flex items-center gap-2.5">
          <span className="font-bold text-theme-text/75">{news.author}</span>
          <span className="w-1 h-1 bg-theme-text/25 rounded-full" />
          <span className="font-display text-[11px] tracking-wider uppercase">
            {formatArticleDate(news.date, { withYear: true })}
          </span>
        </div>
      </div>
    </button>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function CategoryList({ category, openArticle, initialSubCategory }: CategoryListProps) {
  const subCategoryTabs = SUB_CATEGORY_TABS[category];
  const isMagazineLayout = category === MAGAZINE_CATEGORY;
  const resolveSubCategory = (sub?: string | null) => (sub && subCategoryTabs?.includes(sub) ? sub : '全部');
  const [selectedSubCategory, setSelectedSubCategory] = useState(() => resolveSubCategory(initialSubCategory));

  // Header submenu links land here with a specific sub-category pre-selected
  // (e.g. 生活情報 → 找工作). Navigating between two sub-categories of the same
  // category doesn't remount this page (and shouldn't refetch), so adjust the tab
  // during render when the prop changes — React's recommended alternative to an effect.
  const [syncedSubCategory, setSyncedSubCategory] = useState(initialSubCategory);
  if (syncedSubCategory !== initialSubCategory) {
    setSyncedSubCategory(initialSubCategory);
    setSelectedSubCategory(resolveSubCategory(initialSubCategory));
  }

  const { data, error, isLoading, reload } = useAsyncData(
    `news-category:${category}`,
    async (signal) => {
      const [allCategoryNews, infeedAd, sidebarAd, popularNews] = await Promise.all([
        getNewsByCategory(category, { signal }),
        getAd('infeed', { signal }).catch(() => undefined),
        // 雜誌版面沒有側欄，別為了不會顯示的版位多打一支請求
        isMagazineLayout ? Promise.resolve(undefined) : getAd('sidebar', { signal }).catch(() => undefined),
        isMagazineLayout ? Promise.resolve([]) : getPopularNews(category, 5, { signal }).catch(() => []),
      ]);
      return { allCategoryNews, infeedAd, sidebarAd, popularNews };
    },
    null,
  );

  const allCategoryNews = data?.allCategoryNews ?? [];
  const filteredNews = subCategoryTabs && selectedSubCategory !== '全部'
    ? allCategoryNews.filter((news) => news.subCategory === selectedSubCategory)
    : allCategoryNews;

  // 輪播是分類層級的頭條，篩了子分類就收起來；否則會出現「列表剩 1 篇、
  // 上面卻還輪播 3 篇無關文章」。展開時列表跳過已輪播的前 3 篇，避免重複。
  const showCarousel = HERO_CAROUSEL_CATEGORIES.includes(category) && selectedSubCategory === '全部';
  const heroArticles = showCarousel ? filteredNews.slice(0, 3) : [];
  const listArticles = showCarousel ? filteredNews.slice(3) : filteredNews;

  if (isLoading) return <AsyncPageState />;
  if (error) return <AsyncPageState error={error} onRetry={reload} />;

  // ── 雜誌式格狀版面（生活情報）────────────────────────────────────────────
  if (isMagazineLayout) {
    return (
      <div className="pt-[136px] md:pt-40 pb-40 px-5 md:px-12 lg:px-20 bg-theme-bg text-theme-text min-h-screen">
        <div className="max-w-[1400px] mx-auto">
          <div className="mb-8 md:mb-10">
            <CategoryHeading category={category} />
          </div>

          <div className="rounded-3xl overflow-hidden mb-10 md:mb-16">
            <SummitBanner className="border-0 rounded-none" />
          </div>

          {heroArticles.length > 0 && (
            <div className="mb-10 md:mb-16">
              <FeaturedCarousel articles={heroArticles} openArticle={openArticle} categoryLabel={category} />
            </div>
          )}

          {subCategoryTabs && (
            <div className="-mx-5 md:mx-0 mb-8 md:mb-10">
              <SubCategoryTabs
                tabs={subCategoryTabs}
                selected={selectedSubCategory}
                onSelect={setSelectedSubCategory}
                accent="teal"
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 lg:gap-x-10 lg:gap-y-12">
            {listArticles.map((news, index) => (
              <Fragment key={news.id}>
                {index === 3 && data?.infeedAd && <NativeAdCard ad={data.infeedAd} />}
                <MagazineCard news={news} openArticle={openArticle} />
              </Fragment>
            ))}
          </div>

          {filteredNews.length === 0 && <EmptyNotice />}

          <div className="mt-20 md:mt-24 rounded-3xl bg-[#181715] text-white px-6 py-14 md:px-14 md:py-20">
            <div className="max-w-3xl mx-auto text-center">
              <span className="font-serif text-4xl font-black text-brand-teal leading-none block mb-3">“</span>
              <h2 className="text-xl md:text-3xl font-serif font-black text-white leading-relaxed">
                生活即是事奉，美學即是禮拜。在日常的瑣碎中，尋見上帝隱藏的溫暖與真理。
              </h2>
              <div className="w-12 h-1 rounded-full bg-brand-teal mx-auto mt-8" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── 列表 + 側欄版面（其餘分類）──────────────────────────────────────────
  return (
    <div className="pt-[136px] md:pt-40 pb-36 md:pb-24 px-5 md:px-12 lg:px-20 min-h-screen bg-theme-bg text-theme-text">
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-8 md:mb-10">
          <CategoryHeading category={category} />
        </div>

        <div className="rounded-3xl overflow-hidden mb-10 md:mb-16">
          <SummitBanner className="border-0 rounded-none" />
        </div>

        {heroArticles.length > 0 && (
          <div className="mb-10 md:mb-16">
            <FeaturedCarousel articles={heroArticles} openArticle={openArticle} categoryLabel={category} />
          </div>
        )}

        {subCategoryTabs && (
          <div className="-mx-5 md:mx-0 mb-8 md:mb-10">
            <SubCategoryTabs tabs={subCategoryTabs} selected={selectedSubCategory} onSelect={setSelectedSubCategory} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-14">
          <div className="lg:col-span-8 flex flex-col gap-3">
            {filteredNews.length === 0 ? (
              <EmptyNotice />
            ) : (
              listArticles.map((news, index) => (
                <Fragment key={news.id}>
                  {index === 2 && data?.infeedAd && (
                    <div className="my-3">
                      <NativeAdCard ad={data.infeedAd} />
                    </div>
                  )}
                  <ArticleRow news={news} openArticle={openArticle} />
                </Fragment>
              ))
            )}
          </div>

          <div className="lg:col-span-4 space-y-8 md:space-y-10">
            <PopularArticleList items={data?.popularNews ?? []} openArticle={openArticle} />
            {data?.sidebarAd && <StickySidebarAd ad={data.sidebarAd} />}
          </div>
        </div>
      </div>
    </div>
  );
}
