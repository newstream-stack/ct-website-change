import { useEffect, useRef, useState } from 'react';
import { getNewsByCategory } from '../api/news';
import { getAd } from '../api/ads';
import { getColumnists } from '../api/columnists';
import { getEditorPicks, getFeaturedVideos, type FeaturedVideo } from '../api/home';
import SummitBanner from '../components/SummitBanner';
import AsyncPageState from '../components/AsyncPageState';
import DailyGreetingBar from '../components/DailyGreetingBar';
import OnThisDaySection from '../components/OnThisDaySection';
import { useAsyncData } from '../hooks/useAsyncData';
import { AdItem, Columnist, NewsItem } from '../types';
import { formatArticleDate } from '../utils/date';
import { getSafeExternalUrl } from '../utils/navigation';

interface HomeNewsGridProps {
  openArticle: (id: number) => void;
  goToCategory: (category: string, options?: { subCategory?: string }) => void;
}

const SECTION_CATEGORIES = ['基督教論壇報', '人物見證', '專欄', '生活情報'] as const;
const COLUMN_SECTIONS = [
  { key: '好牧人', eyebrow: 'Good Shepherd' },
  { key: '天路客', eyebrow: 'Pilgrim Voices' },
  { key: '國度之聲', eyebrow: 'Kingdom Voices' },
] as const;
const LIFE_SUB_CATEGORIES = ['全部', '找工作', '找服務', '找學習', '找活動', '論壇消息', '桌布'] as const;

const TODAY_LABEL = new Date().toLocaleDateString('zh-TW', {
  month: 'long',
  day: 'numeric',
  weekday: 'short',
});

function ModernSectionHeader({
  eyebrow,
  title,
  onMore,
  dark = false,
  accent = 'red',
}: {
  eyebrow: string;
  title: string;
  onMore?: () => void;
  dark?: boolean;
  accent?: 'red' | 'teal' | 'gold';
}) {
  const dotColor =
    accent === 'teal'
      ? 'bg-brand-teal'
      : accent === 'gold'
        ? 'bg-brand-gold'
        : 'bg-brand-red';

  const eyebrowColor =
    accent === 'teal'
      ? 'text-brand-teal'
      : accent === 'gold'
        ? 'text-brand-gold'
        : 'text-brand-red';

  return (
    <div className="flex items-end justify-between gap-4 mb-7 md:mb-10">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className={`w-2 h-2 rounded-full ${dotColor}`} />
          <span className={`font-display text-[11px] font-bold uppercase tracking-[0.26em] ${eyebrowColor}`}>
            {eyebrow}
          </span>
        </div>
        <h2
          className={`font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-tight ${
            dark ? 'text-white' : 'text-theme-text'
          }`}
        >
          {title}
        </h2>
      </div>
      {onMore && (
        <button
          type="button"
          onClick={onMore}
          className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wider transition-colors cursor-pointer ${
            dark
              ? 'bg-white/10 text-white hover:bg-brand-gold hover:text-theme-text'
              : 'bg-theme-text/[0.06] text-theme-text/80 hover:bg-theme-text hover:text-theme-bg'
          }`}
        >
          探索更多 <i className="fas fa-arrow-right text-[10px]" />
        </button>
      )}
    </div>
  );
}

function MembershipPromoBanner({ ad, onAction }: { ad: AdItem; onAction: () => void }) {
  return (
    <aside aria-label={ad.sponsor}>
      <button
        type="button"
        onClick={onAction}
        className="group w-full text-left rounded-3xl bg-brand-red hover:bg-[#82151C] text-white px-6 py-8 sm:px-10 sm:py-10 md:px-14 md:py-12 transition-colors cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-6 md:gap-8"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-3.5">
            <span className="inline-block rounded-full bg-white text-brand-red font-bold px-3.5 py-1 text-xs tracking-wider">
              {ad.sponsor}
            </span>
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-white/75">
              Membership Recruitment
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white leading-tight">
            {ad.title}
          </h2>
          {ad.description && (
            <p className="mt-2.5 text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
              {ad.description}
            </p>
          )}
        </div>
        <span className="shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-white text-brand-red group-hover:bg-[#181715] group-hover:text-white px-7 py-3.5 text-sm md:text-base font-bold tracking-wider transition-colors self-start lg:self-center">
          立即加入會員 <i className="fas fa-arrow-right text-xs" />
        </span>
      </button>
    </aside>
  );
}

function EditorialFeatureCard({ ad }: { ad: AdItem }) {
  return (
    <aside aria-label="精選活動">
      <a
        href={getSafeExternalUrl(ad.link)}
        target="_blank"
        rel="noopener noreferrer"
        className="group grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl bg-[#181715] text-white transition-colors"
      >
        <div className="md:col-span-5 relative aspect-[16/10] md:aspect-auto md:min-h-[260px] overflow-hidden bg-white/5">
          <img
            src={ad.imageUrl}
            alt={ad.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-90"
          />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 md:p-11 flex flex-col justify-between gap-6">
          <div>
            <span className="inline-block rounded-full bg-brand-red/20 text-brand-red px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.22em] mb-4">
              {ad.sponsor}
            </span>
            <h3 className="font-serif text-xl sm:text-2xl md:text-3xl font-black leading-snug text-white group-hover:text-brand-gold transition-colors">
              {ad.title}
            </h3>
            <p className="mt-3 text-sm text-white/65 leading-relaxed line-clamp-2 md:line-clamp-3">
              {ad.description}
            </p>
          </div>
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white text-theme-text group-hover:bg-brand-red group-hover:text-white font-sans text-xs font-bold tracking-wider px-5 py-2.5 transition-colors">
              立即了解 <i className="fas fa-arrow-right text-[10px]" />
            </span>
          </div>
        </div>
      </a>
    </aside>
  );
}

function ColumnistRow({ columnists, openArticle }: { columnists: Columnist[]; openArticle: (id: number) => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollBy = (delta: number) => scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });

  return (
    <div className="relative group/row">
      <div
        ref={scrollRef}
        className="-mx-5 px-5 sm:mx-0 sm:px-0 flex gap-3.5 md:gap-5 overflow-x-auto hide-scrollbar scroll-smooth snap-x py-1"
      >
        {columnists.map((c) => (
          <button
            type="button"
            key={c.id}
            onClick={() => openArticle(c.latestArticleId)}
            className="shrink-0 w-[256px] md:w-[270px] snap-start text-left group/card rounded-2xl p-5 bg-[#F4F0EA] hover:bg-[#ECE6DC] transition-colors duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-white bg-theme-text/5 shrink-0">
                  <img
                    src={c.avatarUrl}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                    alt={c.name}
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="font-serif font-bold text-base text-theme-text group-hover/card:text-brand-red transition-colors truncate">
                    {c.name}
                  </h4>
                  <span className="text-[10px] font-display uppercase tracking-[0.2em] text-theme-text/45 block">
                    Columnist
                  </span>
                </div>
              </div>
              <p className="text-sm font-medium text-theme-text/80 leading-relaxed line-clamp-2">
                {c.latestArticleTitle}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-theme-text/50 group-hover/card:text-brand-red transition-colors">
              閱讀專欄 <i className="fas fa-arrow-right text-[10px]" />
            </span>
          </button>
        ))}
      </div>
      {columnists.length > 3 && (
        <>
          <button
            type="button"
            onClick={() => scrollBy(-280)}
            aria-label="往前看更多專欄作家"
            className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-theme-bg border border-theme-text/10 items-center justify-center text-theme-text/70 hover:text-white hover:bg-theme-text transition-colors cursor-pointer"
          >
            <i className="fas fa-chevron-left text-xs" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(280)}
            aria-label="往後看更多專欄作家"
            className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-theme-bg border border-theme-text/10 items-center justify-center text-theme-text/70 hover:text-white hover:bg-theme-text transition-colors cursor-pointer"
          >
            <i className="fas fa-chevron-right text-xs" />
          </button>
        </>
      )}
    </div>
  );
}

function VideoTheaterSection({ videos }: { videos: FeaturedVideo[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  if (videos.length === 0) return null;
  const activeVideo = videos[selectedIdx % videos.length];
  const isPlayingCurrent = playingVideoId === activeVideo.videoId;

  return (
    <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20">
      <ModernSectionHeader eyebrow="Video Stories" title="影音特輯" accent="teal" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Main Theater Player */}
        <div className="lg:col-span-8 flex flex-col rounded-3xl overflow-hidden bg-[#151718] text-white">
          <div className="relative aspect-video w-full bg-black overflow-hidden">
            {isPlayingCurrent ? (
              <iframe
                key={activeVideo.videoId}
                className="absolute inset-0 w-full h-full"
                src={`https://www.youtube.com/embed/${activeVideo.videoId}?autoplay=1&rel=0&playsinline=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlayingVideoId(activeVideo.videoId)}
                aria-label={`播放影片：${activeVideo.title}`}
                className="group relative w-full h-full block cursor-pointer text-left"
              >
                <img
                  src={activeVideo.thumbnail}
                  alt={activeVideo.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/95 group-hover:bg-brand-teal text-theme-text group-hover:text-white flex items-center justify-center transition-colors">
                    <i className="fas fa-play text-xl md:text-2xl ml-1" />
                  </span>
                </div>
                <span className="absolute top-4 left-4 rounded-full bg-brand-teal text-white font-display text-[10px] font-bold uppercase tracking-[0.22em] px-3 py-1">
                  Now Playing · 0{selectedIdx + 1}
                </span>
              </button>
            )}
          </div>
          <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-serif text-xl md:text-2xl font-black text-white leading-snug">
                {activeVideo.title}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-white/65 leading-relaxed">
                {activeVideo.description}
              </p>
            </div>
            {!isPlayingCurrent && (
              <button
                type="button"
                onClick={() => setPlayingVideoId(activeVideo.videoId)}
                className="shrink-0 inline-flex items-center gap-2 rounded-full bg-brand-teal hover:bg-white text-white hover:text-theme-text text-xs font-bold tracking-wider px-5 py-2.5 transition-colors cursor-pointer"
              >
                立即播放 <i className="fas fa-play text-[9px]" />
              </button>
            )}
          </div>
        </div>

        {/* Playlist Sidebar */}
        <div className="lg:col-span-4 flex flex-col rounded-3xl bg-[#F4F0EA] p-4 sm:p-5 gap-3">
          <div className="px-2 pt-1 pb-2 flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase tracking-[0.22em] text-theme-text/70">
              Up Next · 片單
            </span>
            <span className="rounded-full bg-brand-teal/15 text-brand-teal font-display text-[10px] font-bold px-2.5 py-0.5">
              0{selectedIdx + 1} / 0{videos.length}
            </span>
          </div>
          <div className="flex-1 flex flex-col gap-2.5">
            {videos.map((video, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  type="button"
                  key={video.id}
                  onClick={() => {
                    setSelectedIdx(idx);
                    setPlayingVideoId(null);
                  }}
                  className={`w-full text-left p-3 rounded-2xl flex items-center gap-3.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-theme-bg' : 'hover:bg-theme-bg/60'
                  }`}
                >
                  <div className="relative w-24 h-14 shrink-0 overflow-hidden rounded-xl bg-theme-text/10">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                      <i className={`fas ${isSelected ? 'fa-volume-up text-brand-teal' : 'fa-play'} text-xs`} />
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-display text-[10px] uppercase tracking-[0.18em] text-theme-text/45 block mb-0.5">
                      Episode 0{idx + 1}
                    </span>
                    <h4
                      className={`font-serif font-bold text-sm leading-snug line-clamp-2 transition-colors ${
                        isSelected ? 'text-brand-teal' : 'text-theme-text'
                      }`}
                    >
                      {video.title}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomeNewsGrid({ openArticle, goToCategory }: HomeNewsGridProps) {
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [activeLifeSub, setActiveLifeSub] = useState<(typeof LIFE_SUB_CATEGORIES)[number]>('全部');

  const { data, error, isLoading, reload } = useAsyncData(
    'home-news-grid-v2',
    async (signal) => {
      const [latest, editorPicks, testimonyNews, lifeNews, videos, infeedAd, headerAd, columnistGroups] =
        await Promise.all([
          getNewsByCategory('最新文章', { signal }),
          getEditorPicks({ signal }).catch(() => []),
          getNewsByCategory('人物見證', { signal }),
          getNewsByCategory('生活情報', { signal }),
          getFeaturedVideos({ signal }).catch(() => []),
          getAd('infeed', { signal }).catch(() => undefined),
          getAd('header', { signal }).catch(() => undefined),
          Promise.all(COLUMN_SECTIONS.map((section) => getColumnists(section.key, { signal }).catch(() => []))),
        ]);
      return { latest, editorPicks, testimonyNews, lifeNews, videos, infeedAd, headerAd, columnistGroups };
    },
    null,
  );

  const heroCount = data ? Math.min(data.latest.length, 4) : 0;

  useEffect(() => {
    if (heroCount <= 1 || isHeroPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      setActiveHeroIndex((prev) => (prev + 1) % heroCount);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroCount, isHeroPaused]);

  if (isLoading) return <AsyncPageState />;
  if (error) return <AsyncPageState error={error} onRetry={reload} />;
  if (!data || data.latest.length === 0) {
    return (
      <div className="min-h-[100dvh] pt-[190px] flex items-center justify-center bg-theme-bg text-sm text-theme-text/55">
        目前沒有可顯示的文章
      </div>
    );
  }

  const heroStories = data.latest.slice(0, 4);
  const sideFeatureStories =
    data.latest.length >= 6 ? data.latest.slice(4, 6) : data.latest.slice(1, 3);
  const safeHeroIndex = activeHeroIndex % heroStories.length;
  const spotlightStory = heroStories[safeHeroIndex];

  const { editorPicks, testimonyNews, lifeNews } = data;
  const editorPickLead = editorPicks[0];
  const editorPickSide = editorPicks.slice(1, 5);

  const testimonyLead = testimonyNews[0];
  const testimonyRest = testimonyNews.slice(1, 4);

  const filteredLifeNews: NewsItem[] =
    activeLifeSub === '全部'
      ? lifeNews.slice(0, 6)
      : lifeNews.filter((item) => item.subCategory === activeLifeSub).slice(0, 6);
  const lifeLead = filteredLifeNews[0];
  const lifeList = filteredLifeNews.slice(1, 6);

  return (
    <div className="pt-[132px] md:pt-40 pb-36 md:pb-28 min-h-screen bg-theme-bg text-theme-text">
      {/* ── 0. Daily Greeting & Grace Card Strip ── */}
      <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-5 md:mb-6">
        <DailyGreetingBar />
      </section>

      {/* ── 1. Contemporary Minimal Masthead & Pill Ticker ── */}
      <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-7 md:mb-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.28em] text-theme-text/45 mb-1.5">
              {TODAY_LABEL} · IMPACT DIGITAL EDITION
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-serif font-black tracking-tight text-theme-text leading-none">
              今日焦點
            </h1>
          </div>

          <div className="-mx-5 px-5 sm:mx-0 sm:px-0 flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 snap-x">
            {SECTION_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => goToCategory(cat)}
                className="shrink-0 snap-start rounded-full px-4 py-2 sm:py-1.5 text-xs font-bold bg-[#F4F0EA] text-theme-text/80 hover:bg-theme-text hover:text-theme-bg transition-colors cursor-pointer"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Soft Pill Ticker */}
        <div className="flex items-center gap-3 rounded-full bg-[#F4F0EA] pl-2.5 pr-2 py-1.5">
          <span className="shrink-0 rounded-full bg-brand-red text-white font-sans text-[11px] font-bold px-3 py-1 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            快訊
          </span>
          <button
            type="button"
            onClick={() => openArticle(spotlightStory.id)}
            className="flex-1 min-w-0 text-left font-sans text-xs sm:text-sm font-bold text-theme-text hover:text-brand-red transition-colors truncate cursor-pointer"
          >
            {spotlightStory.title}
          </button>
          <div className="shrink-0 flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setIsHeroPaused(true);
                setActiveHeroIndex((prev) => (prev - 1 + heroStories.length) % heroStories.length);
              }}
              aria-label="上一則焦點"
              className="w-8 h-8 rounded-full bg-theme-bg text-theme-text/70 hover:bg-theme-text hover:text-theme-bg flex items-center justify-center transition-colors cursor-pointer"
            >
              <i className="fas fa-chevron-left text-[10px]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsHeroPaused(true);
                setActiveHeroIndex((prev) => (prev + 1) % heroStories.length);
              }}
              aria-label="下一則焦點"
              className="w-8 h-8 rounded-full bg-theme-bg text-theme-text/70 hover:bg-theme-text hover:text-theme-bg flex items-center justify-center transition-colors cursor-pointer"
            >
              <i className="fas fa-chevron-right text-[10px]" />
            </button>
          </div>
        </div>
      </section>

      {/* ── 2. Contemporary Magazine Bento Hero ── */}
      <section
        className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-14 md:mb-20"
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 8 Cols: Cover Story Stage (832x470 ratio) */}
          <div className="lg:col-span-8 relative rounded-3xl overflow-hidden bg-black flex flex-col justify-between">
            <button
              type="button"
              onClick={() => openArticle(spotlightStory.id)}
              aria-label={`閱讀頭條：${spotlightStory.title}`}
              className="group relative w-full aspect-[832/470] text-left flex flex-col justify-between p-5 sm:p-7 md:p-9 cursor-pointer"
            >
              <img
                key={spotlightStory.id}
                src={spotlightStory.imageUrl}
                alt={spotlightStory.title}
                loading="eager"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover opacity-95 group-hover:opacity-100 transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15 pointer-events-none" />

              {/* Top Pill Badges */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-red text-white text-[10px] sm:text-[11px] font-bold tracking-wider px-3 py-1">
                    焦點封面
                  </span>
                  <span className="rounded-full bg-black/50 text-white/95 text-[10px] sm:text-[11px] font-medium tracking-wider px-3 py-1">
                    {spotlightStory.subCategory || spotlightStory.category}
                  </span>
                </div>
                <span className="rounded-full bg-black/45 text-white/85 font-display text-[10px] sm:text-[11px] font-bold tracking-[0.2em] px-3 py-1">
                  0{safeHeroIndex + 1} / 0{heroStories.length}
                </span>
              </div>

              {/* Bottom Headline */}
              <div className="relative z-10 max-w-2xl">
                <h2 className="text-xl sm:text-3xl md:text-4xl font-serif font-black text-white leading-tight tracking-tight mb-2 sm:mb-3 line-clamp-2">
                  {spotlightStory.title}
                </h2>
                <p className="hidden sm:line-clamp-2 text-xs sm:text-sm md:text-base text-white/80 leading-relaxed mb-4">
                  {spotlightStory.excerpt}
                </p>
                <div className="flex items-center justify-between gap-4 text-xs text-white/75">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-bold text-white truncate">{spotlightStory.author}</span>
                    <span className="w-1 h-1 rounded-full bg-white/40 shrink-0" />
                    <span className="shrink-0">{formatArticleDate(spotlightStory.date, { withYear: true })}</span>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white text-theme-text group-hover:bg-brand-red group-hover:text-white font-bold px-3.5 sm:px-4 py-1.5 transition-colors">
                    閱讀全文 <i className="fas fa-arrow-right text-[9px]" />
                  </span>
                </div>
              </div>
            </button>

            {/* Bottom Segmented Switcher Bar */}
            {heroStories.length > 1 && (
              <div className="relative z-10 bg-[#151412] px-5 sm:px-7 py-3.5 flex items-center gap-3">
                <div className="flex-1 grid grid-cols-4 gap-2.5">
                  {heroStories.map((story, idx) => {
                    const isCurrent = idx === safeHeroIndex;
                    return (
                      <button
                        key={story.id}
                        type="button"
                        onClick={() => {
                          setIsHeroPaused(true);
                          setActiveHeroIndex(idx);
                        }}
                        aria-label={`切換頭條 ${idx + 1}：${story.title}`}
                        className="group/seg text-left py-1 cursor-pointer"
                      >
                        <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden mb-1.5">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isCurrent ? 'w-full bg-brand-red' : 'w-0 group-hover/seg:w-full group-hover/seg:bg-white/50'
                            }`}
                          />
                        </div>
                        <span
                          className={`hidden sm:block text-[11px] font-medium truncate transition-colors ${
                            isCurrent ? 'text-white' : 'text-white/45 group-hover/seg:text-white/80'
                          }`}
                        >
                          {story.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="shrink-0 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsHeroPaused(true);
                      setActiveHeroIndex((prev) => (prev - 1 + heroStories.length) % heroStories.length);
                    }}
                    aria-label="上一則頭條"
                    className="w-8 h-8 rounded-full bg-white/10 text-white/80 hover:bg-brand-red hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <i className="fas fa-chevron-left text-[10px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsHeroPaused(true);
                      setActiveHeroIndex((prev) => (prev + 1) % heroStories.length);
                    }}
                    aria-label="下一則頭條"
                    className="w-8 h-8 rounded-full bg-white/10 text-white/80 hover:bg-brand-red hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <i className="fas fa-chevron-right text-[10px]" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right 4 Cols: 2 Stacked Visual Sub-Lead Cards (832x470 ratio) */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {sideFeatureStories.map((news) => (
              <button
                key={news.id}
                type="button"
                onClick={() => openArticle(news.id)}
                className="group relative w-full aspect-[832/470] text-left rounded-3xl overflow-hidden bg-black flex flex-col justify-between p-5 sm:p-6 cursor-pointer"
              >
                <img
                  src={news.imageUrl}
                  alt={news.title}
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover opacity-95 group-hover:opacity-100 transition-opacity duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-black/10 pointer-events-none" />

                <div className="relative z-10">
                  <span className="inline-block rounded-full bg-white/20 text-white text-[10px] font-bold tracking-wider px-3 py-1">
                    {news.subCategory || news.category}
                  </span>
                </div>

                <div className="relative z-10 pt-10">
                  <h3 className="font-serif text-lg sm:text-xl font-black text-white group-hover:text-brand-gold transition-colors leading-snug line-clamp-2 mb-2.5">
                    {news.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-white/70">
                    <span className="truncate">{news.author}</span>
                    <span className="w-7 h-7 rounded-full bg-white/15 group-hover:bg-brand-red text-white flex items-center justify-center transition-colors shrink-0">
                      <i className="fas fa-arrow-right text-[10px]" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Membership Recruitment Promo Banner ── */}
      {data.headerAd && (
        <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-16 md:mb-24">
          <MembershipPromoBanner ad={data.headerAd} onAction={() => goToCategory('會員招募')} />
        </section>
      )}

      {/* ── 3. Frameless Editorial Grid: 編輯精選 ── */}
      {editorPickLead && (
        <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-16 md:mb-24">
          <ModernSectionHeader
            eyebrow="Editor's Picks"
            title="編輯精選"
            onMore={() => goToCategory('最新文章')}
            accent="red"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
            {/* Lead Frameless Feature */}
            <button
              type="button"
              onClick={() => openArticle(editorPickLead.id)}
              className="lg:col-span-6 text-left group cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[832/470] w-full overflow-hidden rounded-2xl bg-theme-text/5 mb-5">
                <img
                  src={editorPickLead.imageUrl}
                  alt={editorPickLead.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                />
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="rounded-full bg-brand-red text-white text-[11px] font-bold px-3 py-1">
                    編輯精選
                  </span>
                  <span className="rounded-full bg-theme-bg/95 text-theme-text text-[11px] font-bold px-3 py-1">
                    {editorPickLead.subCategory || editorPickLead.category}
                  </span>
                </div>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-black text-theme-text group-hover:text-brand-red transition-colors leading-snug mb-3">
                {editorPickLead.title}
              </h3>
              <p className="text-sm sm:text-base text-theme-text/65 leading-relaxed line-clamp-3 mb-5">
                {editorPickLead.excerpt}
              </p>
              <div className="mt-auto flex items-center justify-between text-xs text-theme-text/50">
                <span className="font-medium">{editorPickLead.author}</span>
                <span className="text-brand-red font-bold inline-flex items-center gap-1.5">
                  深度閱讀 <i className="fas fa-arrow-right text-[10px]" />
                </span>
              </div>
            </button>

            {/* Right 2x2 Frameless Cards */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-7">
              {editorPickSide.map((news) => (
                <button
                  type="button"
                  key={news.id}
                  onClick={() => openArticle(news.id)}
                  className="text-left group cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[832/470] overflow-hidden rounded-2xl bg-theme-text/5 mb-3.5">
                    <img
                      src={news.imageUrl}
                      alt={news.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-theme-bg/95 text-theme-text text-[10px] font-bold px-2.5 py-0.5">
                      {news.subCategory || news.category}
                    </span>
                  </div>
                  <h4 className="font-serif font-bold text-base text-theme-text group-hover:text-brand-red transition-colors leading-snug line-clamp-2 mb-2">
                    {news.title}
                  </h4>
                  <span className="mt-auto text-xs text-theme-text/45">{news.author}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Editorial Spread Feature ── */}
      {data.infeedAd && (
        <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-16 md:mb-24">
          <EditorialFeatureCard ad={data.infeedAd} />
        </section>
      )}

      {/* ── 4. Voices & Testimonies (Warm Dark Rounded Showcase) ── */}
      {testimonyLead && (
        <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-16 md:mb-24">
          <div className="rounded-3xl bg-[#181715] text-white p-6 sm:p-10 md:p-14">
            <ModernSectionHeader
              eyebrow="Voices & Stories"
              title="人物見證"
              onMore={() => goToCategory('人物見證')}
              dark
              accent="gold"
            />

            {/* Featured Testimony Spread */}
            <button
              type="button"
              onClick={() => openArticle(testimonyLead.id)}
              className="w-full text-left group cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center pb-10 mb-10 border-b border-white/10"
            >
              <div className="lg:col-span-6 relative aspect-[832/470] overflow-hidden rounded-2xl bg-white/5">
                <img
                  src={testimonyLead.imageUrl}
                  alt={testimonyLead.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                />
                <span className="absolute top-3.5 left-3.5 rounded-full bg-brand-gold text-theme-text text-[11px] font-bold px-3 py-1">
                  封面人物
                </span>
              </div>
              <div className="lg:col-span-6 flex flex-col justify-between">
                <span className="font-serif text-5xl font-black text-brand-gold leading-none mb-2">“</span>
                <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-black text-white group-hover:text-brand-gold transition-colors leading-snug mb-4">
                  {testimonyLead.title}
                </h3>
                <p className="text-sm md:text-base text-white/70 leading-relaxed line-clamp-3 mb-6">
                  {testimonyLead.excerpt}
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/55">{testimonyLead.author}</span>
                  <span className="rounded-full bg-brand-gold/15 text-brand-gold group-hover:bg-brand-gold group-hover:text-theme-text font-bold px-4 py-2 transition-colors inline-flex items-center gap-2">
                    閱讀專訪 <i className="fas fa-arrow-right text-[10px]" />
                  </span>
                </div>
              </div>
            </button>

            {/* Supporting Testimonies */}
            {testimonyRest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonyRest.map((news) => (
                  <button
                    type="button"
                    key={news.id}
                    onClick={() => openArticle(news.id)}
                    className="text-left group cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-[832/470] overflow-hidden rounded-2xl bg-white/10 mb-4">
                      <img
                        src={news.imageUrl}
                        alt={news.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                      />
                    </div>
                    <h4 className="font-serif font-bold text-base md:text-lg text-white group-hover:text-brand-gold transition-colors leading-snug line-clamp-2 mb-2">
                      {news.title}
                    </h4>
                    <span className="text-xs text-white/45">{news.author}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── 5. Video Theater ── */}
      {data.videos.length > 0 && (
        <div className="mb-16 md:mb-24">
          <VideoTheaterSection videos={data.videos} />
        </div>
      )}

      {/* ── Summit Event Banner ── */}
      <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-16 md:mb-24">
        <div className="rounded-3xl overflow-hidden">
          <SummitBanner onAction={() => goToCategory('活動報名')} className="border-0 rounded-none" />
        </div>
      </section>

      {/* ── 6. Columns & Voices (Independent Sections) ── */}
      <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-16 md:mb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 md:mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-gold" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-gold">
                Columns & Perspectives
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-theme-text">
              專欄與名家觀點
            </h2>
          </div>

          <button
            type="button"
            onClick={() => goToCategory('專欄')}
            className="rounded-full px-4 py-2 text-xs font-bold bg-theme-text/[0.06] text-theme-text/80 hover:bg-theme-text hover:text-theme-bg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            全部專欄 <i className="fas fa-arrow-right text-[10px]" />
          </button>
        </div>

        {/* Independent Columnist Sections: 好牧人 / 天路客 / 國度之聲 */}
        {(() => {
          const visibleColumnSections = COLUMN_SECTIONS.map((section, idx) => ({
            ...section,
            columnists: data.columnistGroups[idx] ?? [],
          })).filter((section) => section.columnists.length > 0);

          if (visibleColumnSections.length === 0) return null;

          return (
            <div className="space-y-10 md:space-y-12">
              {visibleColumnSections.map((section, visibleIdx) => (
                <div
                  key={section.key}
                  className={visibleIdx > 0 ? 'pt-10 md:pt-12 border-t border-theme-text/10' : undefined}
                >
                  <div className="flex items-end justify-between gap-4 mb-5">
                    <div>
                      <span className="font-display text-[10px] font-bold uppercase tracking-[0.24em] text-brand-gold block mb-1">
                        {section.eyebrow}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl font-black tracking-tight text-theme-text">
                        {section.key}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToCategory('專欄', { subCategory: section.key })}
                      className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold bg-theme-text/[0.06] text-theme-text/75 hover:bg-theme-text hover:text-theme-bg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      更多{section.key} <i className="fas fa-arrow-right text-[10px]" />
                    </button>
                  </div>
                  <ColumnistRow columnists={section.columnists} openArticle={openArticle} />
                </div>
              ))}
            </div>
          );
        })()}
      </section>

      {/* ── 6.5. On This Day (信仰知識庫精選) ── */}
      <OnThisDaySection goToCategory={goToCategory} />

      {/* ── 7. Lifestyle & City Guide (生活情報) ── */}
      {lifeNews.length > 0 && (
        <section className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20">
          <ModernSectionHeader
            eyebrow="City & Lifestyle"
            title="生活情報"
            onMore={() => goToCategory('生活情報')}
            accent="teal"
          />

          <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2 mb-6 md:mb-8">
            {LIFE_SUB_CATEGORIES.map((sub) => {
              const isSelected = sub === activeLifeSub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveLifeSub(sub)}
                  className={`shrink-0 rounded-full text-xs font-bold px-4 py-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-brand-teal text-white'
                      : 'bg-[#F4F0EA] text-theme-text/75 hover:bg-brand-teal/15 hover:text-brand-teal'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>

          {lifeLead ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
              <button
                type="button"
                onClick={() => openArticle(lifeLead.id)}
                className="lg:col-span-5 text-left group cursor-pointer flex flex-col rounded-3xl overflow-hidden bg-[#F4F0EA] hover:bg-[#ECE6DC] transition-colors"
              >
                <div className="relative aspect-[832/470] overflow-hidden bg-theme-text/5">
                  <img
                    src={lifeLead.imageUrl}
                    alt={lifeLead.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3.5 left-3.5 rounded-full bg-brand-teal text-white text-[10px] font-bold px-3 py-1">
                    {lifeLead.subCategory || lifeLead.category}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-xl font-black text-theme-text group-hover:text-brand-teal transition-colors leading-snug mb-2">
                      {lifeLead.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-theme-text/65 line-clamp-2 mb-4">
                      {lifeLead.excerpt}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-theme-text/50">
                    <span>{lifeLead.author}</span>
                    <span className="text-brand-teal font-bold">查看詳情 →</span>
                  </div>
                </div>
              </button>

              <div className="lg:col-span-7 flex flex-col gap-2">
                {lifeList.map((news) => (
                  <button
                    type="button"
                    key={news.id}
                    onClick={() => openArticle(news.id)}
                    className="w-full text-left p-3 sm:p-4 rounded-2xl hover:bg-[#F4F0EA] flex items-center gap-4 group transition-colors cursor-pointer"
                  >
                    <div className="w-28 aspect-[832/470] shrink-0 overflow-hidden rounded-xl bg-theme-text/5">
                      <img
                        src={news.imageUrl}
                        alt={news.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="rounded-full bg-brand-teal/15 text-brand-teal text-[10px] font-bold px-2.5 py-0.5">
                          {news.subCategory || news.category}
                        </span>
                        <span className="text-[11px] text-theme-text/45">
                          {formatArticleDate(news.date)}
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-sm sm:text-base text-theme-text group-hover:text-brand-teal transition-colors line-clamp-1">
                        {news.title}
                      </h4>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-theme-text/[0.05] group-hover:bg-brand-teal text-theme-text/45 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                      <i className="fas fa-arrow-right text-[10px]" />
                    </span>
                  </button>
                ))}
                {lifeList.length === 0 && (
                  <div className="py-10 text-center text-xs text-theme-text/50 rounded-2xl bg-[#F4F0EA]">
                    此分類目前只有以上精選文章
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-12 px-6 text-center rounded-3xl bg-[#F4F0EA]">
              <p className="text-sm text-theme-text/60 mb-4">「{activeLifeSub}」目前尚無最新情報</p>
              <button
                type="button"
                onClick={() => setActiveLifeSub('全部')}
                className="rounded-full text-xs font-bold bg-theme-text text-theme-bg hover:bg-brand-teal px-5 py-2.5 transition-colors cursor-pointer"
              >
                顯示全部生活情報
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
