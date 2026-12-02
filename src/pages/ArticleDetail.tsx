import { useState, useEffect, useRef } from 'react';
import DOMPurify from 'dompurify';
import { getArticle, getArticleContent, getArticleTags, getPopularNews, getRecommended } from '../api/news';
import { getAd } from '../api/ads';
import StickySidebarAd from '../components/StickySidebarAd';
import PopularArticleList from '../components/PopularArticleList';
import InlineArticleBanner from '../components/InlineArticleBanner';
import ArticleReaderToolkit from '../components/ArticleReaderToolkit';
import ArticleReadingProgress from '../components/ArticleReadingProgress';
import DailyGreetingBar from '../components/DailyGreetingBar';
import AsyncPageState from '../components/AsyncPageState';
import { useAsyncData } from '../hooks/useAsyncData';
import { getArticleSavedStatus, removeSavedArticle, saveArticle } from '../api/savedArticles';
import { useAuth } from '../hooks/useAuth';
import { getSafeExternalUrl } from '../utils/navigation';
import { formatArticleDate } from '../utils/date';
import { estimateReadingTime } from '../utils/articleQuoteCard';
import { readJsonStorage, writeJsonStorage } from '../utils/storage';

type ArticleFontSize = 'md' | 'lg' | 'xl';
const FONT_SIZE_KEY = 'impact_article_font_size';
const isArticleFontSize = (value: unknown): value is ArticleFontSize =>
    value === 'md' || value === 'lg' || value === 'xl';

const FONT_SIZE_OPTIONS: Array<{ key: ArticleFontSize; label: string; aria: string }> = [
    { key: 'md', label: 'A', aria: '標準字級' },
    { key: 'lg', label: 'A+', aria: '較大字級' },
    { key: 'xl', label: 'A++', aria: '特大字級' },
];

/**
 * 把文章 HTML 從中間的 <h2> 切成兩半，供內文中段插播廣告使用。
 * 小於兩個 <h2> 的文章不切，廣告改放在內文之後。
 */
function splitAtMiddleHeading(html: string): [string, string] {
    const positions = Array.from(html.matchAll(/<h2[\s>]/g), (match) => match.index ?? -1).filter((index) => index > 0);
    if (positions.length < 2) return [html, ''];
    return [html.slice(0, positions[Math.floor(positions.length / 2)]), html.slice(positions[Math.floor(positions.length / 2)])];
}

/** 還沒有真實內文的文章用佔位內文：前兩段之後插播廣告。 */
function splitAfterSecondParagraph(html: string): [string, string] {
    const match = html.match(/(.*?<\/p>\s*.*?<\/p>)(.*)/s);
    return match ? [match[1], match[2]] : [html, ''];
}

interface ArticleDetailProps {
    articleId: number;
    openArticle: (id: number) => void;
    goToCategory: (cat: string) => void;
    goToTag: (tag: string) => void;
    goToAuthor: (author: string) => void;
}

export default function ArticleDetail({ articleId, openArticle, goToCategory, goToTag, goToAuthor }: ArticleDetailProps) {
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    // 使用者在這次載入結果上按過收藏才有值；重新載入（例如登入狀態改變）後回到伺服器給的狀態
    const [savedToggle, setSavedToggle] = useState<{ source: unknown; saved: boolean } | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [fontSize, setFontSize] = useState<ArticleFontSize>(() => {
        if (typeof window === 'undefined') return 'md';
        try {
            return readJsonStorage(window.localStorage, FONT_SIZE_KEY, 'md', isArticleFontSize);
        } catch {
            return 'md';
        }
    });
    const [readProgress, setReadProgress] = useState(0);
    const articleBodyRef = useRef<HTMLDivElement>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const { isLoggedIn } = useAuth();
    const { data, error, isLoading, reload } = useAsyncData(
        `article:${articleId}:auth:${isLoggedIn}`,
        async (signal) => {
            const [article, recommendedNews, popular, content, saved, topAd, inlineAd, sidebarAd] = await Promise.all([
                getArticle(articleId, { signal }),
                getRecommended(articleId, 4, { signal }),
                // 側欄是全站熱門排行，跟頁尾「這篇的推薦文章」是不同來源；
                // 兩邊都打 getRecommended 的話會拿到一模一樣的清單。多抓一篇，扣掉自己後仍有 5 筆。
                getPopularNews(undefined, 6, { signal }).catch(() => []),
                getArticleContent(articleId, { signal }),
                getArticleSavedStatus(articleId, isLoggedIn, { signal }).catch(() => false),
                getAd('infeed', { signal }).catch(() => undefined),
                getAd('inline', { signal }).catch(() => undefined),
                getAd('sidebar', { signal }).catch(() => undefined),
            ]);
            if (!article) throw new Error('找不到文章');
            const popularNews = popular.filter((news) => news.id !== articleId).slice(0, 5);
            // 載入時淨化一次就好，不要每次 render（按收藏、跳 toast）都重跑整篇 DOMPurify
            const [bodyBefore, bodyAfter] = article.content
                ? splitAtMiddleHeading(DOMPurify.sanitize(article.content))
                : splitAfterSecondParagraph(DOMPurify.sanitize(content.part1));
            const placeholderTail = article.content ? null : DOMPurify.sanitize(content.part2);
            return { article, recommendedNews, popularNews, bodyBefore, bodyAfter, placeholderTail, saved, topAd, inlineAd, sidebarAd };
        },
        null,
    );

    const showToast = (message: string) => {
        setToastMessage(message);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToastMessage(null), 2500);
    };

    useEffect(() => () => {
        if (toastTimer.current) clearTimeout(toastTimer.current);
    }, []);

    const hasData = Boolean(data);
    useEffect(() => {
        if (!hasData) return;
        let rafId = 0;
        const updateProgress = () => {
            rafId = 0;
            const bodyEl = articleBodyRef.current;
            if (!bodyEl) {
                setReadProgress(0);
                return;
            }
            const rect = bodyEl.getBoundingClientRect();
            const startOffset = window.innerHeight * 0.45;
            const endOffset = window.innerHeight * 0.78;
            const totalDistance = Math.max(1, bodyEl.offsetHeight - (endOffset - startOffset));
            const passed = startOffset - rect.top;
            setReadProgress(Math.min(1, Math.max(0, passed / totalDistance)));
        };
        const onScroll = () => {
            if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
        };
        updateProgress();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [articleId, hasData]);

    const handleChangeFontSize = (next: ArticleFontSize) => {
        setFontSize(next);
        try {
            writeJsonStorage(window.localStorage, FONT_SIZE_KEY, next);
        } catch {
            // Storage may be unavailable in private browsing.
        }
    };

    if (error) return <AsyncPageState error={error} onRetry={reload} />;
    if (isLoading || !data) return <AsyncPageState />;

    const { article, recommendedNews, popularNews, bodyBefore, bodyAfter, placeholderTail, topAd, inlineAd, sidebarAd } = data;
    const articleTags = getArticleTags(article);
    const isSaved = savedToggle?.source === data ? savedToggle.saved : data.saved;
    const fullBodyHtml = `${bodyBefore}${bodyAfter}${placeholderTail ?? ''}`;
    const readingStats = estimateReadingTime(article, fullBodyHtml);
    const fontSizeClass = fontSize === 'lg' ? 'article-font-lg' : fontSize === 'xl' ? 'article-font-xl' : '';

    const handleShare = async (type: 'fb' | 'ig' | 'lin') => {
        const url = encodeURIComponent(window.location.href);
        switch (type) {
            case 'fb':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
                break;
            case 'lin':
                window.open(`https://social-plugins.line.me/lineit/share?url=${url}`, '_blank', 'width=600,height=400');
                break;
            case 'ig':
                // 非 HTTPS 或使用者拒絕權限時 clipboard 會 reject，別報「已複製」騙人
                try {
                    await navigator.clipboard.writeText(window.location.href);
                    showToast('網址已複製，快去 IG 分享！');
                } catch {
                    showToast('複製失敗，請手動複製網址');
                }
                break;
        }
    };

    const handleToggleSave = async () => {
        if (isSaving) return;
        try {
            setIsSaving(true);
            if (isSaved) await removeSavedArticle(article.id, isLoggedIn);
            else await saveArticle(article.id, isLoggedIn);
            setSavedToggle({ source: data, saved: !isSaved });
            showToast(isSaved ? '已取消收藏' : '已加入收藏！');
        } catch (saveError) {
            showToast(saveError instanceof Error ? saveError.message : '收藏操作失敗，請稍後再試');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            {/* Sticky Reading Progress Bar below Header */}
            <ArticleReadingProgress
                title={article.title}
                progress={readProgress}
                totalMinutes={readingStats.minutes}
            />

            {toastMessage && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] text-center bg-theme-text text-theme-bg text-xs font-bold tracking-widest px-5 py-3 rounded-full shadow-lg pointer-events-none">
                    {toastMessage}
                </div>
            )}

            <div className="pt-[136px] md:pt-44 px-5 sm:px-6 md:px-12 lg:px-20 bg-theme-bg">
                <div className="max-w-[90rem] mx-auto w-full">
                    <div className="w-full aspect-[832/470] bg-theme-text/5 overflow-hidden rounded-2xl sm:rounded-3xl mb-6 md:mb-10">
                        <img src={article.imageUrl} decoding="async" fetchPriority="high" className="w-full h-full object-cover" alt={article.title} />
                    </div>

                    <button
                        type="button"
                        onClick={() => goToCategory(article.category)}
                        className="inline-flex items-center gap-2 rounded-full bg-brand-red text-white text-xs md:text-sm font-bold tracking-wider mb-4 px-4 py-1.5 hover:bg-theme-text transition-colors cursor-pointer"
                    >
                        {article.category}
                        {article.subCategory && <><span className="w-1 h-1 rounded-full bg-white/60" />{article.subCategory}</>}
                    </button>
                    <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-serif font-black text-theme-text leading-[1.28] md:leading-[1.16] tracking-tight mb-5 md:mb-7 max-w-6xl">
                        {article.title}
                    </h1>
                    <div className="inline-flex flex-wrap items-center gap-2.5 md:gap-3 text-theme-text/75 text-xs md:text-sm font-medium bg-[#F4F0EA] px-4 py-2 rounded-full">
                        <button type="button" onClick={() => goToAuthor(article.author)} className="font-bold text-brand-red hover:underline underline-offset-2 cursor-pointer">{article.author}</button>
                        <span className="w-1 h-1 rounded-full bg-theme-text/25" />
                        <span>{formatArticleDate(article.date, { withYear: true })}</span>
                        <span className="w-1 h-1 rounded-full bg-theme-text/25" />
                        <span className="inline-flex items-center gap-1.5 text-theme-text/65">
                            <i className="far fa-clock text-[11px]" aria-hidden="true" />
                            約 {readingStats.minutes} 分鐘閱讀
                        </span>
                    </div>
                </div>
            </div>

            <div className="bg-theme-bg py-6 md:py-16 pb-32 md:pb-24 text-theme-text">
                <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-12 relative">

                    <div className={`lg:col-span-8 article-content ${fontSizeClass}`}>
                        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 mb-7 pb-5 border-b border-theme-text/10">
                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                                {/* 1. 分享文字 */}
                                <span className="text-xs font-bold tracking-wider text-theme-text/55">
                                    分享
                                </span>

                                {/* 2. 圖示容器 */}
                                <div className="flex gap-2">
                                    {/* Facebook */}
                                    <button
                                        type="button"
                                        onClick={() => handleShare('fb')}
                                        aria-label="分享到 Facebook"
                                        className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#F4F0EA] flex items-center justify-center hover:bg-[#1877F2] hover:text-white transition-colors cursor-pointer text-theme-text/80 active:scale-95"
                                    >
                                        <i className="fab fa-facebook-f text-xs" aria-hidden="true"></i>
                                    </button>

                                    {/* Instagram */}
                                    <button
                                        type="button"
                                        onClick={() => handleShare('ig')}
                                        aria-label="分享到 Instagram"
                                        className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#F4F0EA] flex items-center justify-center hover:bg-[#E4405F] hover:text-white transition-colors cursor-pointer text-theme-text/80 active:scale-95"
                                    >
                                        <i className="fab fa-instagram text-xs" aria-hidden="true"></i>
                                    </button>

                                    {/* Line */}
                                    <button
                                        type="button"
                                        onClick={() => handleShare('lin')}
                                        aria-label="分享到 LINE"
                                        className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#F4F0EA] flex items-center justify-center hover:bg-[#06C755] hover:text-white transition-colors cursor-pointer text-theme-text/80 active:scale-95"
                                    >
                                        <i className="fab fa-line text-xs" aria-hidden="true"></i>
                                    </button>
                                </div>

                                {/* 3. 收藏 */}
                                <div className="w-px h-5 bg-theme-text/10 mx-0.5 sm:mx-1"></div>
                                <button
                                    type="button"
                                    onClick={handleToggleSave}
                                    disabled={isSaving}
                                    className={`inline-flex items-center gap-2 px-4 h-10 sm:h-9 rounded-full transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait text-xs font-bold tracking-wider active:scale-95 ${isSaved
                                        ? 'bg-brand-red text-white'
                                        : 'bg-[#F4F0EA] text-theme-text/80 hover:bg-brand-red hover:text-white'
                                        }`}
                                >
                                    <i className={`${isSaved ? 'fas' : 'far'} fa-bookmark text-xs`}></i>
                                    {isSaved ? '已收藏' : '收藏'}
                                </button>
                            </div>

                            {/* 4. 字級切換 */}
                            <div
                                role="group"
                                aria-label="調整文章字級"
                                className="self-start sm:self-auto inline-flex items-center gap-1 rounded-full bg-[#F4F0EA] p-1"
                            >
                                <span className="pl-2.5 pr-1 text-[11px] font-bold text-theme-text/50">字級</span>
                                {FONT_SIZE_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() => handleChangeFontSize(opt.key)}
                                        aria-label={opt.aria}
                                        aria-pressed={fontSize === opt.key}
                                        className={`rounded-full px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-bold transition-colors cursor-pointer ${fontSize === opt.key
                                            ? 'bg-theme-text text-theme-bg'
                                            : 'text-theme-text/65 hover:text-theme-text'
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <ArticleReaderToolkit article={article} rawHtml={fullBodyHtml} />

                        {topAd && (
                            <div className="mb-10 md:mb-14">
                                <a
                                    href={getSafeExternalUrl(topAd.link)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group relative mx-auto flex h-[120px] w-full max-w-[360px] items-end overflow-hidden rounded-3xl bg-[#181715] px-5 py-4 text-white md:h-[152px] md:max-w-[720px] md:px-7 md:py-5"
                                >
                                    <img
                                        src={topAd.imageUrl}
                                        alt={topAd.title}
                                        loading="lazy"
                                        decoding="async"
                                        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />
                                    <div className="relative min-w-0 max-w-[78%]">
                                        <span className="mb-1.5 inline-block rounded-full bg-white/15 px-2.5 py-0.5 font-display text-[9px] font-bold uppercase tracking-[0.22em] text-white/90">{topAd.sponsor}</span>
                                        <div className="line-clamp-2 font-serif text-sm font-black leading-snug text-white group-hover:text-brand-gold transition-colors md:text-lg">{topAd.title}</div>
                                    </div>
                                </a>
                            </div>
                        )}

                        <div ref={articleBodyRef}>
                            <div className="article-prose" dangerouslySetInnerHTML={{ __html: bodyBefore }} />
                            {inlineAd && <InlineArticleBanner ad={inlineAd} />}
                            {bodyAfter && <div className="article-prose" dangerouslySetInnerHTML={{ __html: bodyAfter }} />}

                            {placeholderTail !== null && (
                                <>
                                    {/* 上下各一張全寬圖，取代原本左右並排（並排在窄欄寬會擠成兩條細長圖）*/}
                                    <div className="my-10 md:my-16 flex flex-col gap-5 md:gap-6">
                                        <div className="w-full aspect-[832/470] bg-theme-text/5 overflow-hidden rounded-2xl">
                                            <img src="https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&q=80&w=1600" loading="lazy" decoding="async" className="w-full h-full object-cover" alt="文章內容圖片一" />
                                        </div>
                                        <div className="w-full aspect-[832/470] bg-theme-text/5 overflow-hidden rounded-2xl">
                                            <img src="https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&q=80&w=1600" loading="lazy" decoding="async" className="w-full h-full object-cover" alt="文章內容圖片二" />
                                        </div>
                                    </div>

                                    <div className="article-prose" dangerouslySetInnerHTML={{ __html: placeholderTail }} />
                                </>
                            )}
                        </div>

                        <div className="mt-12 md:mt-16 pt-8 border-t border-theme-text/10 flex flex-col sm:flex-row justify-between items-center gap-6">
                            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                                {articleTags.map((tag) => (
                                    <button key={tag} type="button" onClick={() => goToTag(tag)} className="rounded-full bg-[#F4F0EA] text-theme-text/75 text-xs font-bold px-3.5 py-1.5 hover:bg-theme-text hover:text-theme-bg cursor-pointer transition-colors">
                                        #{tag.replace(/\s+/g, '')}
                                    </button>
                                ))}
                            </div>
                            <div className="flex lg:hidden">
                                <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="rounded-full bg-[#F4F0EA] px-4 py-2 text-xs font-bold text-theme-text/70 hover:bg-theme-text hover:text-theme-bg transition-colors cursor-pointer"><i className="fas fa-arrow-up mr-2"></i>回到頂端</button>
                            </div>
                        </div>

                        {/* 文末承接：帶走今日晨光圖卡 + 會員招募導流（承接從 LINE 直接進文章的讀者） */}
                        <div className="mt-10 space-y-4">
                            <DailyGreetingBar />

                            <div className="rounded-2xl bg-[#181715] text-white px-5 py-5 sm:px-6 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <span className="inline-block font-display text-[10px] font-bold uppercase tracking-[0.24em] text-brand-gold mb-1">
                                        Support Independent Faith Journalism
                                    </span>
                                    <h3 className="font-serif text-lg sm:text-xl font-black text-white leading-snug">
                                        喜歡這篇深度報導？加入論壇報會員
                                    </h3>
                                    <p className="mt-1 text-xs sm:text-sm text-white/65">
                                        解鎖 2007–2018 信仰知識庫、全版閱讀與無干擾深度專題。
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => goToCategory('會員招募')}
                                    className="shrink-0 self-start sm:self-center rounded-full bg-brand-red hover:bg-white hover:text-brand-red text-white px-5 py-2.5 text-xs font-bold tracking-wider transition-colors cursor-pointer inline-flex items-center gap-2"
                                >
                                    了解會員方案 <i className="fas fa-arrow-right text-[10px]" />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-4 space-y-8 md:space-y-10 mt-8 lg:mt-0">
                        <PopularArticleList items={popularNews} openArticle={openArticle} />

                        {sidebarAd && <StickySidebarAd ad={sidebarAd} />}
                    </div>
                </div>

                <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mt-16 md:mt-24">
                    <div className="flex items-end justify-between gap-4 mb-8 md:mb-10">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2 h-2 rounded-full bg-brand-red" />
                                <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
                                    Up Next
                                </span>
                            </div>
                            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-theme-text">
                                推薦文章
                            </h2>
                        </div>
                        <button
                            type="button"
                            onClick={() => goToCategory('最新文章')}
                            className="hidden md:inline-flex items-center gap-2 rounded-full bg-theme-text/[0.06] text-theme-text/80 hover:bg-theme-text hover:text-theme-bg text-xs font-bold tracking-wider px-4 py-2 transition-colors cursor-pointer"
                        >
                            探索更多 <i className="fas fa-arrow-right text-[10px]" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7">
                        {recommendedNews.map(n => (
                            <button type="button" key={n.id} className="group cursor-pointer flex flex-col h-full text-left" onClick={() => openArticle(n.id)}>
                                <div className="relative w-full aspect-[832/470] bg-theme-text/5 overflow-hidden rounded-2xl mb-4">
                                    <img src={n.imageUrl} loading="lazy" decoding="async" className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90" alt={n.title} />
                                    <span className="absolute top-2.5 left-2.5 rounded-full bg-theme-bg/95 text-brand-red text-[10px] font-bold px-2.5 py-0.5">
                                        {n.category}
                                    </span>
                                </div>
                                <h3 className="text-base md:text-lg font-serif font-bold text-theme-text leading-snug group-hover:text-brand-red transition-colors line-clamp-2 mb-2.5">{n.title}</h3>
                                <div className="mt-auto text-xs text-theme-text/50 flex items-center gap-2">
                                    <span className="truncate">{n.author}</span>
                                    <span className="w-1 h-1 rounded-full bg-theme-text/25 shrink-0" />
                                    <span className="shrink-0">{formatArticleDate(n.date)}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <button type="button" className="w-full bg-[#181715] text-white py-16 md:py-32 px-6 text-center group cursor-pointer" onClick={() => goToCategory('首頁')}>
                <h2 className="text-4xl sm:text-6xl md:text-8xl font-serif font-black text-white group-hover:text-brand-gold transition-colors duration-500 leading-none">
                    Back to Index <i className="fas fa-long-arrow-alt-right ml-2 md:ml-4 inline-block transform md:group-hover:translate-x-8 transition-transform duration-500 text-brand-red"></i>
                </h2>
            </button>
        </>
    );
}
