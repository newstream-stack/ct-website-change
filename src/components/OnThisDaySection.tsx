import { useState } from 'react';
import { getKnowledgeArticles } from '../api/knowledgeBase';
import { useAsyncData } from '../hooks/useAsyncData';
import { useKnowledgeBaseAccess } from '../hooks/useKnowledgeBaseAccess';
import type { KnowledgeArticle } from '../types/knowledgeBase';
import { getDayOfYear } from '../utils/dailyGreeting';
import { getSafeExternalUrl } from '../utils/navigation';

interface OnThisDaySectionProps {
  goToCategory: (category: string) => void;
}

export default function OnThisDaySection({ goToCategory }: OnThisDaySectionProps) {
  const [today] = useState(() => new Date());
  const { isSubscribed } = useKnowledgeBaseAccess();

  const { data: articles } = useAsyncData(
    `on-this-day:${isSubscribed}`,
    (signal) => getKnowledgeArticles(undefined, { signal }).catch(() => []),
    [] as KnowledgeArticle[],
  );

  if (articles.length === 0) return null;

  const currentYear = today.getFullYear();
  const leadIdx = getDayOfYear(today) % articles.length;
  const lead = articles[leadIdx];
  const others = articles.filter((item) => item.id !== lead.id).slice(0, 3);
  const yearsAgo = Math.max(1, currentYear - lead.year);

  const openArchiveArticle = (article: KnowledgeArticle) => {
    if (!isSubscribed || !article.href) {
      goToCategory('會員招募');
      return;
    }
    const safeUrl = getSafeExternalUrl(article.href);
    if (safeUrl) {
      window.open(safeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section
      aria-label="那年今日信仰知識庫精選"
      className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 mb-16 md:mb-24"
    >
      <div className="rounded-3xl bg-[#F4F0EA] p-6 sm:p-8 md:p-12">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7 md:mb-9">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-gold" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-gold">
                On This Day · 2007–2018 Archive
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-theme-text">
              那年今日 · 信仰知識庫
            </h2>
          </div>

          <button
            type="button"
            onClick={() => goToCategory('會員招募')}
            className="shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wider bg-theme-text text-theme-bg hover:bg-brand-red transition-colors cursor-pointer"
          >
            <i className={`fas ${isSubscribed ? 'fa-book-open' : 'fa-lock'} text-[10px]`} />
            {isSubscribed ? '已解鎖典藏庫' : '訂閱解鎖 2007–2018 典藏'}
          </button>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-stretch">
          {/* Featured Historical Spotlight */}
          <button
            type="button"
            onClick={() => openArchiveArticle(lead)}
            className="lg:col-span-7 text-left group rounded-2xl bg-theme-bg overflow-hidden flex flex-col cursor-pointer transition-colors hover:bg-white"
          >
            <div className="aspect-[16/9] w-full overflow-hidden bg-theme-text/5">
              <img
                src={lead.image}
                alt={lead.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
              />
            </div>

            <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2.5 text-[11px] font-bold">
                  <span className="text-brand-gold tracking-wider">
                    {yearsAgo} 年前的見證 · {lead.year}
                  </span>
                  <span className="text-theme-text/25">/</span>
                  <span className="text-theme-text/55">
                    {lead.date} · {lead.source}
                  </span>
                  {!isSubscribed && (
                    <span className="rounded-full bg-brand-red/10 text-brand-red px-2.5 py-0.5 inline-flex items-center gap-1">
                      <i className="fas fa-lock text-[9px]" />
                      會員專享
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-black text-theme-text group-hover:text-brand-red transition-colors leading-snug">
                  {lead.title}
                </h3>
              </div>

              <div className="flex items-center justify-between text-xs pt-3 border-t border-theme-text/10">
                <span className="text-theme-text/55">{lead.author}</span>
                <span className="font-bold text-brand-red inline-flex items-center gap-1.5">
                  {isSubscribed ? '閱讀歷史原篇' : '加入會員解鎖全文'}
                  <i className="fas fa-arrow-right text-[10px]" />
                </span>
              </div>
            </div>
          </button>

          {/* Historical Timeline List */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            {others.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openArchiveArticle(item)}
                className="group flex-1 text-left rounded-2xl bg-theme-bg hover:bg-white p-4 sm:p-5 flex gap-4 items-center transition-colors cursor-pointer"
              >
                <div className="shrink-0 w-16 h-16 rounded-xl bg-[#F4F0EA] flex flex-col items-center justify-center">
                  <span className="font-display text-lg font-black text-brand-red leading-none">
                    {item.year}
                  </span>
                  <span className="text-[10px] font-bold text-theme-text/45 mt-1">
                    {item.date.slice(5)}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-theme-text/50 mb-1">
                    <span className="truncate">{item.source}</span>
                    {!isSubscribed && <i className="fas fa-lock text-[9px] text-brand-gold shrink-0" />}
                  </div>
                  <h4 className="font-serif font-bold text-sm sm:text-base text-theme-text group-hover:text-brand-red transition-colors leading-snug line-clamp-2">
                    {item.title}
                  </h4>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
