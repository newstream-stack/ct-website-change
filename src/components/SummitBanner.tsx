interface SummitBannerProps {
  className?: string;
  onAction?: () => void;
}

export default function SummitBanner({ className = '', onAction }: SummitBannerProps) {
  const content = (
    <div className="relative w-full px-6 py-7 sm:px-8 sm:py-8 md:px-12 md:py-10">
      <img
        src="./images/impact-summit-banner.png"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-bottom opacity-45 group-hover:opacity-60 transition-opacity duration-500"
        alt="IMPACT 2026 SUMMIT 活動現場"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-theme-text/95 via-theme-text/80 to-theme-text/45 pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-left">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-2.5">
            <span className="bg-brand-red text-white text-[10px] font-display font-bold uppercase tracking-[0.25em] px-2.5 py-0.5 rounded-sm">
              年度盛會
            </span>
            <span className="font-display text-[10px] md:text-xs font-bold uppercase tracking-[0.25em] text-theme-bg/60">
              Taipei · 2026
            </span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-theme-bg leading-tight group-hover:text-brand-red transition-colors">
            IMPACT 2026 SUMMIT
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-theme-bg/75 leading-relaxed">
            全球華人影響力高峰會——串聯教會領袖、職場實踐者與新世代行動者，探索信仰與公共文化的下一步。
          </p>
        </div>

        <div className="shrink-0">
          <span className="inline-flex items-center gap-2 bg-brand-red group-hover:bg-theme-bg text-white group-hover:text-theme-text font-display text-xs font-bold uppercase tracking-[0.2em] px-6 py-3 rounded-sm transition-colors">
            立即報名 Register Now <i className="fas fa-arrow-right text-[10px]" />
          </span>
        </div>
      </div>
    </div>
  );

  const shellClass = `group block w-full overflow-hidden rounded-sm bg-theme-text text-theme-bg border border-theme-text/15 border-l-4 border-l-brand-red cursor-pointer transition-colors ${className}`;

  if (onAction) {
    return (
      <aside aria-label="IMPACT 2026 SUMMIT 活動">
        <button type="button" onClick={onAction} className={shellClass}>
          {content}
        </button>
      </aside>
    );
  }

  return (
    <aside aria-label="IMPACT 2026 SUMMIT 活動">
      <a href="?category=%E6%B4%BB%E5%8B%95%E5%A0%B1%E5%90%8D" className={shellClass}>
        {content}
      </a>
    </aside>
  );
}
