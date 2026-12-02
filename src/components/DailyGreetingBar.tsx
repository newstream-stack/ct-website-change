import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  formatCardDate,
  getDailyOccasion,
  getDailyVerse,
  getTimeGreeting,
  renderDailyCardDataUrl,
  type DailyGreetingContent,
} from '../utils/dailyGreeting';

const CARD_THEME_STYLES: Record<
  DailyGreetingContent['accent'],
  {
    wrapper: string;
    border: string;
    badge: string;
    muted: string;
    divider: string;
  }
> = {
  red: {
    wrapper: 'bg-gradient-to-b from-[#9C1B23] to-[#5E0F14] text-white',
    border: 'border-white/20',
    badge: 'bg-white text-brand-red',
    muted: 'text-white/80',
    divider: 'border-white/20',
  },
  gold: {
    wrapper: 'bg-gradient-to-b from-[#F8F3EA] to-[#EDE3D2] text-[#181715]',
    border: 'border-[#181715]/15',
    badge: 'bg-[#A67C52] text-white',
    muted: 'text-[#181715]/70',
    divider: 'border-[#181715]/15',
  },
  teal: {
    wrapper: 'bg-gradient-to-b from-[#163837] to-[#0E2423] text-[#FBF9F5]',
    border: 'border-[#FBF9F5]/20',
    badge: 'bg-brand-teal text-white',
    muted: 'text-[#FBF9F5]/75',
    divider: 'border-[#FBF9F5]/20',
  },
  ink: {
    wrapper: 'bg-gradient-to-b from-[#1C1B19] to-[#100F0E] text-[#FBF9F5]',
    border: 'border-[#FBF9F5]/20',
    badge: 'bg-brand-red text-white',
    muted: 'text-[#FBF9F5]/75',
    divider: 'border-[#FBF9F5]/20',
  },
};

interface DailyGreetingBarProps {
  variant?: 'bar' | 'floating-pill';
  topOffset?: number;
}

export default function DailyGreetingBar({ variant = 'bar', topOffset = 0 }: DailyGreetingBarProps) {
  const [today] = useState(() => new Date());
  const [isOpen, setIsOpen] = useState(false);
  const [verseOffset, setVerseOffset] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const greeting = getTimeGreeting(today);
  const occasion = getDailyOccasion(today);
  const content = getDailyVerse(today, verseOffset);
  const dateInfo = formatCardDate(today);
  const cardStyle = CARD_THEME_STYLES[content.accent];

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2200);
    return () => clearTimeout(timer);
  }, [feedback]);

  const handleDownload = () => {
    const dataUrl = renderDailyCardDataUrl({
      date: today,
      greeting,
      occasion,
      content,
    });
    if (!dataUrl) {
      setFeedback('瀏覽器不支援匯出圖卡');
      return;
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `impact-daily-${dateInfo.iso}.png`;
    link.click();
    setFeedback('已下載今日圖卡');
  };

  const handleCopyText = async () => {
    const text = [
      `${dateInfo.full}｜${occasion.label}`,
      `${greeting.salutation}，${occasion.isHoliday ? occasion.detail : greeting.subtitle}`,
      '',
      `「${content.verse}」— ${content.reference}`,
      content.prayer,
      '',
      'IMPACT 基督教論壇報 · 每日晨光',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setFeedback('已複製，可直接貼到 LINE');
    } catch {
      setFeedback('複製失敗，請手動選取文字');
    }
  };

  return (
    <>
      {variant === 'floating-pill' ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          style={{ top: `${topOffset + 10}px` }}
          className="fixed left-4 md:left-auto md:right-7 z-30 inline-flex items-center gap-2 rounded-full bg-[#181715]/85 hover:bg-brand-red backdrop-blur-md border border-white/15 text-white px-3 py-1.5 md:px-3.5 md:py-2 text-[11px] md:text-xs font-bold tracking-wider shadow-lg transition-colors cursor-pointer active:scale-95"
        >
          <span className="w-2 h-2 rounded-full bg-brand-gold shrink-0" />
          <span>{greeting.salutation}</span>
          <span className="hidden sm:inline text-white/40">·</span>
          <span className="hidden sm:inline text-white/85">{occasion.label}</span>
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] inline-flex items-center gap-1">
            <i className="far fa-image text-[9px]" />
            今日圖卡
          </span>
        </button>
      ) : (
        /* Compact Daily Greeting Strip */
        <div className="rounded-2xl bg-[#F4F0EA] px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center justify-between gap-2 sm:contents">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 shrink-0 font-serif font-black text-sm sm:text-base text-theme-text">
                <span className="w-2 h-2 rounded-full bg-brand-gold" />
                {greeting.salutation}
              </span>

              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wider ${
                  occasion.isHoliday
                    ? 'bg-brand-red text-white'
                    : 'bg-theme-text/[0.08] text-theme-text/80'
                }`}
              >
                {occasion.label}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="sm:order-3 shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-theme-text text-theme-bg hover:bg-brand-red px-3.5 sm:px-4 py-1.5 text-xs font-bold tracking-wider transition-colors cursor-pointer active:scale-95"
            >
              <i className="far fa-image text-[11px]" />
              今日圖卡
            </button>
          </div>

          <p className="sm:order-2 sm:flex-1 text-xs sm:text-sm text-theme-text/75 line-clamp-2 sm:line-clamp-1 min-w-0 leading-relaxed">
            「{content.verse}」
            <span className="text-theme-text/45 ml-1.5">— {content.reference}</span>
          </p>
        </div>
      )}

      {/* Daily Card Preview & Share Modal (Portal above fixed Header / Floating Ad) */}
      {isOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="今日晨光圖文卡"
            className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-6"
            onClick={() => setIsOpen(false)}
          >
            <div
              className="relative w-full sm:max-w-[420px] max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-theme-bg shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Pinned Top Bar (Always visible, never covered by Header) */}
              <div className="shrink-0 px-4 sm:px-5 pt-3 pb-2.5 border-b border-theme-text/[0.06] bg-theme-bg">
                <div className="sm:hidden w-10 h-1 rounded-full bg-theme-text/15 mx-auto mb-2.5" />
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-[11px] font-bold uppercase tracking-[0.24em] text-theme-text/55">
                    Daily Grace Card
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="關閉今日圖卡"
                    className="w-9 h-9 rounded-full bg-theme-text/[0.08] hover:bg-theme-text hover:text-theme-bg text-theme-text/80 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                  >
                    <i className="fas fa-times text-sm" />
                  </button>
                </div>
              </div>

              {/* Scrollable Card Body */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 py-3.5 sm:py-4">
                <div className={`rounded-2xl p-3 sm:p-4 ${cardStyle.wrapper}`}>
                  <div
                    className={`border ${cardStyle.border} rounded-xl p-4 sm:p-6 flex flex-col justify-between min-h-[320px] sm:min-h-[440px]`}
                  >
                    {/* Header */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
                        <span className={`text-[11px] font-medium tracking-wide ${cardStyle.muted}`}>
                          {dateInfo.full}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider ${cardStyle.badge}`}>
                          {occasion.label}
                        </span>
                      </div>

                      <p className="font-serif text-2xl sm:text-3xl font-black tracking-tight mb-1">
                        {greeting.salutation}。
                      </p>
                      <p className={`text-xs sm:text-sm ${cardStyle.muted}`}>
                        {occasion.isHoliday ? occasion.detail : greeting.subtitle}
                      </p>
                    </div>

                    {/* Verse Body */}
                    <div className={`my-4 sm:my-6 py-4 sm:py-5 border-y ${cardStyle.divider}`}>
                      <span className={`block text-[11px] font-bold tracking-wider mb-2.5 ${cardStyle.muted}`}>
                        今日領受 · {content.themeLabel}
                      </span>
                      <blockquote className="font-serif text-base sm:text-xl font-bold leading-relaxed mb-2.5">
                        「{content.verse}」
                      </blockquote>
                      <p className={`text-xs font-semibold ${cardStyle.muted}`}>— {content.reference}</p>
                    </div>

                    {/* Prayer & Signature */}
                    <div>
                      <p className={`text-xs sm:text-sm leading-relaxed mb-4 sm:mb-5 ${cardStyle.muted}`}>
                        {content.prayer}
                      </p>
                      <div className={`pt-3 border-t ${cardStyle.divider} flex items-center justify-between text-[11px]`}>
                        <span className="font-serif font-black tracking-wide">IMPACT 基督教論壇報</span>
                        <span className={`font-display uppercase tracking-[0.2em] text-[10px] ${cardStyle.muted}`}>
                          Daily Grace
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pinned Bottom Action Bar */}
              <div className="shrink-0 px-4 sm:px-5 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-theme-text/[0.06] bg-theme-bg">
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="rounded-full bg-brand-red hover:bg-[#82151C] text-white py-2.5 px-3 text-xs font-bold tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <i className="fas fa-download text-[10px]" />
                    下載圖卡
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="rounded-full bg-theme-text hover:bg-theme-text/85 text-theme-bg py-2.5 px-3 text-xs font-bold tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <i className="far fa-copy text-[10px]" />
                    複製金句
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerseOffset((prev) => prev + 1)}
                    className="rounded-full bg-[#F4F0EA] hover:bg-[#E7E0D6] text-theme-text py-2.5 px-3 text-xs font-bold tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <i className="fas fa-sync-alt text-[10px]" />
                    換一則
                  </button>
                </div>

                {feedback && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-2 text-center text-xs font-bold text-brand-red"
                  >
                    {feedback}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
