import { useLayoutEffect, useState } from 'react';

interface ArticleReadingProgressProps {
  title: string;
  progress: number;
  totalMinutes: number;
}

export default function ArticleReadingProgress({
  title,
  progress,
  totalMinutes,
}: ArticleReadingProgressProps) {
  const [headerHeight, setHeaderHeight] = useState(0);

  useLayoutEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    const sync = () => setHeaderHeight(Math.ceil(header.getBoundingClientRect().height));
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const clamped = Math.min(1, Math.max(0, progress));
  const percent = Math.round(clamped * 100);
  const isFinished = percent >= 98;
  const remainingMinutes = isFinished ? 0 : Math.max(1, Math.ceil(totalMinutes * (1 - clamped)));
  const showDetailStrip = percent >= 2;

  return (
    <div
      role="progressbar"
      aria-label="文章閱讀進度"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      style={{ top: `${headerHeight}px` }}
      className="fixed left-0 right-0 z-30 pointer-events-none"
    >
      {/* Status Strip (appears once reader enters article body) */}
      <div
        className={`bg-theme-bg/95 backdrop-blur-md border-b border-theme-text/[0.08] transition-all duration-200 overflow-hidden ${
          showDetailStrip ? 'max-h-12 opacity-100 pointer-events-auto' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 h-9 flex items-center justify-between gap-3 text-xs">
          <p className="font-serif font-bold text-theme-text/80 truncate min-w-0">
            {title}
          </p>

          <div className="shrink-0 flex items-center gap-2.5">
            <span
              className={`font-display font-bold tabular-nums tracking-wider ${
                isFinished ? 'text-brand-teal' : 'text-brand-red'
              }`}
            >
              {isFinished ? '✓ 已讀完' : `已讀 ${percent}%`}
            </span>
            {!isFinished && (
              <>
                <span className="hidden sm:inline text-theme-text/20">·</span>
                <span className="hidden sm:inline text-theme-text/55 tabular-nums">
                  剩約 {remainingMinutes} 分鐘
                </span>
              </>
            )}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="回到文章頂端"
              title="回到頂端"
              className="w-6 h-6 rounded-full bg-[#F4F0EA] hover:bg-theme-text hover:text-theme-bg text-theme-text/70 flex items-center justify-center transition-colors cursor-pointer"
            >
              <i className="fas fa-arrow-up text-[9px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Prominent 4px Progress Bar Track */}
      <div className="h-1 w-full bg-theme-text/10">
        <div
          className={`h-full origin-left transition-transform duration-100 ${
            isFinished ? 'bg-brand-teal' : 'bg-brand-red'
          }`}
          style={{ transform: `scaleX(${clamped})` }}
        />
      </div>
    </div>
  );
}
