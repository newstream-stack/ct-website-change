import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getAd } from '../api/ads';
import { useAsyncData } from '../hooks/useAsyncData';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { AdItem } from '../types';
import { getSafeExternalUrl } from '../utils/navigation';

export default function FloatingImageAd() {
  const { data: ads } = useAsyncData<AdItem[]>(
    'floating-dock-ads',
    async (signal) => {
      const [primary, secondary] = await Promise.all([
        getAd('floating', { signal }).catch(() => undefined),
        getAd('accordion', { signal }).catch(() => undefined),
      ]);
      const list: AdItem[] = [];
      if (primary) list.push(primary);
      if (secondary && secondary.id !== primary?.id) list.push(secondary);
      return list;
    },
    [],
  );

  // 手機預設收合成貼底條，保留閱讀空間並避開奉獻鈕；桌機預設展開 485×242（970×485 Retina 2x）
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [userCollapsed, setUserCollapsed] = useState<boolean | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const asideRef = useRef<HTMLElement>(null);

  const isCollapsed = userCollapsed ?? isMobile;
  const adCount = ads.length;

  // 即時將底部廣告實際高度同步到 CSS 變數，供手機版 FloatingDonateButton 動態避讓
  useLayoutEffect(() => {
    const el = asideRef.current;
    if (!el || adCount === 0) {
      document.documentElement.style.setProperty('--floating-ad-height', '0px');
      return;
    }
    const syncHeight = () => {
      document.documentElement.style.setProperty('--floating-ad-height', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    };
    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.documentElement.style.setProperty('--floating-ad-height', '0px');
    };
  }, [adCount]);

  useEffect(() => {
    if (adCount <= 1 || isCollapsed || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % adCount);
    }, 6000);
    return () => clearInterval(timer);
  }, [adCount, isCollapsed, isPaused]);

  if (adCount === 0) return null;

  const safeIndex = activeIndex % adCount;
  const activeAd = ads[safeIndex];

  return (
    <aside
      ref={asideRef}
      aria-label="底部主要贊助廣告"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-[95vw] max-w-[485px] animate-slide-up"
    >
      <div className="overflow-hidden rounded-t-2xl bg-[#181715] text-white border border-b-0 border-white/10 shadow-[0_-10px_36px_rgba(0,0,0,0.28)] pb-[env(safe-area-inset-bottom)]">
        {/* Dock Handle Bar */}
        <div className="flex items-center justify-between gap-2 px-3.5 h-10 bg-[#181715]">
          <button
            type="button"
            onClick={() => setUserCollapsed(!isCollapsed)}
            aria-expanded={!isCollapsed}
            className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer group py-1"
          >
            <span className="shrink-0 w-2 h-2 rounded-full bg-brand-red" />
            <span className="text-xs font-serif font-bold text-white group-hover:text-brand-gold transition-colors truncate">
              {activeAd.title}
            </span>
          </button>

          <div className="shrink-0 flex items-center gap-1.5">
            {adCount > 1 && !isCollapsed && (
              <div className="hidden sm:flex items-center gap-1 mr-1">
                {ads.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsPaused(true);
                      setActiveIndex(idx);
                    }}
                    aria-label={`切換至第 ${idx + 1} 則廣告`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === safeIndex ? 'w-4 bg-brand-red' : 'w-1.5 bg-white/35 hover:bg-white/65'
                    }`}
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setUserCollapsed(!isCollapsed)}
              aria-label={isCollapsed ? '展開底部廣告' : '收合底部廣告'}
              aria-expanded={!isCollapsed}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-brand-red text-white text-[10px] font-sans font-bold tracking-wider transition-colors cursor-pointer"
            >
              <span>{isCollapsed ? '展開' : '收合'}</span>
              <i className={`fas ${isCollapsed ? 'fa-chevron-up' : 'fa-chevron-down'} text-[9px]`} />
            </button>
          </div>
        </div>

        {/* Collapsible 970x485 (2:1) Pure Poster Body */}
        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            isCollapsed ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
          }`}
        >
          <div className="overflow-hidden">
            <div className="relative border-t border-theme-bg/10 bg-black">
              <a
                href={getSafeExternalUrl(activeAd.link)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${activeAd.sponsor}：${activeAd.title}`}
                className="group relative block w-full aspect-[2/1] overflow-hidden"
              >
                <img
                  key={activeAd.id}
                  src={activeAd.imageUrl}
                  alt={`${activeAd.sponsor} - ${activeAd.title}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-95"
                />
              </a>

              {adCount > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPaused(true);
                      setActiveIndex((prev) => (prev - 1 + adCount) % adCount);
                    }}
                    aria-label="上一則廣告"
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-brand-red text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <i className="fas fa-chevron-left text-xs" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPaused(true);
                      setActiveIndex((prev) => (prev + 1) % adCount);
                    }}
                    aria-label="下一則廣告"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-brand-red text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <i className="fas fa-chevron-right text-xs" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
