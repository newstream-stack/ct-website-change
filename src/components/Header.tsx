import { useEffect, useRef, useState } from 'react';
import { NEWS_CATEGORIES } from '../api/news';
import { ENABLE_SHOP } from '../config/features';
import { CartItem } from '../types';
import { CT_FORUM_SUBCATEGORIES } from '../data/forumSubCategories';

const CATEGORY_SUBMENUS: Record<string, string[]> = {
  '基督教論壇報': CT_FORUM_SUBCATEGORIES,
  '專欄': ['好牧人', '天路客', '國度之聲'],
  '生活情報': ['找工作', '找服務', '找學習', '找活動', '論壇消息', '桌布'],
};

interface HeaderProps {
  user: { name: string; email: string } | null;
  goToCategory: (cat: string, options?: { register?: boolean; subCategory?: string }) => void;
  showCategoryBar: boolean;
  cartItems: CartItem[];
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

export default function Header({
  user,
  goToCategory,
  showCategoryBar,
  cartItems,
  onOpenCart,
  onOpenSearch,
}: HeaderProps) {
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const categoryBarRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openSubmenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (categoryBarRef.current && !categoryBarRef.current.contains(e.target as Node)) {
        setOpenSubmenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openSubmenu]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileMenuOpen]);

  const cartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <header className="fixed top-0 left-0 w-full z-40 flex flex-col pointer-events-auto bg-theme-bg/90 backdrop-blur-xl border-b border-theme-text/[0.07]">
      {/* Main Navigation Row (Brand Red + White Logo) */}
      <div className="px-3.5 py-2 md:px-8 md:py-4 flex justify-between items-center gap-2 md:gap-3 bg-brand-red text-white w-full">
        <button
          type="button"
          aria-label="回到首頁"
          onClick={() => goToCategory('首頁')}
          className="relative isolate flex h-[54px] w-[144px] sm:w-[168px] shrink-0 cursor-pointer items-center border-0 bg-transparent p-0 text-left md:h-11 md:w-44"
        >
          <img
            src="/S__86589483.png"
            alt="IMPACT 論壇報"
            decoding="async"
            fetchPriority="high"
            className="pointer-events-none md:hidden h-full w-full object-contain object-left brightness-0 invert"
          />
          <img
            src="/S__86589483-original.png"
            alt="IMPACT 論壇報"
            decoding="async"
            fetchPriority="high"
            className="pointer-events-none hidden md:block h-10 w-auto object-contain origin-left scale-[3.8] lg:scale-[4.2] translate-y-2 brightness-0 invert"
          />
        </button>

        <div className="flex items-center gap-0.5 sm:gap-1.5 md:gap-3 pointer-events-auto whitespace-nowrap">
          {/* Desktop Primary Links & Donate Pill */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2 font-sans font-bold text-xs lg:text-sm tracking-wide text-white/90">
            {ENABLE_SHOP && (
              <button
                type="button"
                onClick={() => goToCategory('信仰好物')}
                className="rounded-full px-3.5 py-1.5 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
              >
                信仰好物
              </button>
            )}
            <button
              type="button"
              onClick={() => goToCategory('全版閱讀')}
              className="rounded-full px-3.5 py-1.5 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            >
              全版閱讀
            </button>
            <button
              type="button"
              onClick={() => goToCategory('奉獻')}
              className="ml-1 inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#181715] text-brand-red hover:text-white px-4 py-1.5 text-xs font-bold tracking-wider transition-colors cursor-pointer"
            >
              支持奉獻 <i className="fas fa-arrow-right text-[10px]" />
            </button>
          </div>

          {/* Mobile Compact Donate Icon */}
          <button
            type="button"
            onClick={() => goToCategory('奉獻')}
            title="奉獻"
            aria-label="奉獻"
            className="md:hidden text-white hover:bg-white/15 rounded-full transition-colors flex items-center justify-center w-9 h-9 cursor-pointer"
          >
            <i className="fas fa-hand-holding-heart text-base" />
          </button>

          {/* Login / Member Pill */}
          {user ? (
            <button
              type="button"
              className="rounded-full md:bg-white/15 hover:bg-white text-white hover:text-brand-red md:px-3.5 md:py-1.5 font-sans font-bold text-xs tracking-wide transition-colors flex items-center justify-center w-9 h-9 md:w-auto md:h-auto gap-2 cursor-pointer"
              onClick={() => goToCategory('會員專區')}
              title="會員專區"
              aria-label="會員專區"
            >
              <i className="far fa-user" />
              <span className="hidden md:block truncate max-w-[84px]">{user.name || 'Member'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="rounded-full hover:bg-white/15 md:px-3.5 md:py-1.5 font-sans font-bold text-xs tracking-wide text-white/90 hover:text-white transition-colors flex items-center justify-center w-9 h-9 md:w-auto md:h-auto cursor-pointer"
                onClick={() => goToCategory('會員中心')}
                title="登入"
                aria-label="登入"
              >
                <i className="far fa-user text-base md:hidden" />
                <span className="hidden md:block">登入</span>
              </button>
              <button
                type="button"
                className="hidden md:block rounded-full bg-white/15 hover:bg-white text-white hover:text-brand-red px-3.5 py-1.5 font-sans font-bold text-xs tracking-wide transition-colors cursor-pointer"
                onClick={() => goToCategory('會員中心', { register: true })}
              >
                註冊
              </button>
            </div>
          )}

          {/* Cart Button */}
          {ENABLE_SHOP && (
            <button
              type="button"
              className="rounded-full hover:bg-white/15 text-white/90 hover:text-white transition-colors flex items-center justify-center w-10 h-10 md:w-9 md:h-9 relative cursor-pointer active:scale-95"
              onClick={onOpenCart}
              title="購物車"
              aria-label="購物車"
            >
              <i className="fas fa-shopping-bag text-base md:text-sm" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-white text-brand-red text-[9px] font-sans font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center border border-brand-red">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Search Button */}
          <button
            type="button"
            className="rounded-full hover:bg-white/15 text-white/90 hover:text-white transition-colors flex items-center justify-center w-10 h-10 md:w-9 md:h-9 cursor-pointer active:scale-95"
            onClick={onOpenSearch}
            title="全站搜尋"
            aria-label="全站搜尋"
          >
            <i className="fas fa-search text-base md:text-sm" />
          </button>

          {/* Mobile Hamburger Menu */}
          <div ref={mobileMenuRef} className="relative md:hidden">
            <button
              type="button"
              onClick={() => {
                setOpenSubmenu(null);
                setMobileMenuOpen((open) => !open);
              }}
              title="更多選單"
              aria-label="開啟更多選單"
              aria-expanded={mobileMenuOpen}
              className="rounded-full bg-white/15 hover:bg-white text-white hover:text-brand-red transition-colors flex items-center justify-center w-10 h-10 cursor-pointer active:scale-95"
            >
              <i className={`fas ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'} text-sm`} />
            </button>

            {mobileMenuOpen && (
              <div className="absolute top-full right-0 mt-2.5 w-60 max-h-[70dvh] overflow-y-auto overscroll-contain bg-theme-bg text-theme-text border border-theme-text/10 shadow-[0_20px_50px_rgba(0,0,0,0.16)] rounded-2xl p-2 z-50">
                <button
                  type="button"
                  onClick={() => { goToCategory('首頁2'); setMobileMenuOpen(false); }}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl text-sm font-bold text-left hover:bg-[#F4F0EA] hover:text-brand-red transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <i className="fas fa-columns w-4 text-brand-red" />
                    首頁（畫刊）
                  </span>
                  <span className="text-[9px] font-display font-bold bg-theme-text/10 text-theme-text/75 rounded-full px-2 py-0.5">
                    手風琴
                  </span>
                </button>
                {ENABLE_SHOP && (
                  <button
                    type="button"
                    onClick={() => { goToCategory('信仰好物'); setMobileMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-left hover:bg-[#F4F0EA] hover:text-brand-red transition-colors cursor-pointer"
                  >
                    <i className="fas fa-gift w-4 text-theme-text/50" />
                    信仰好物
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { goToCategory('全版閱讀'); setMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-left hover:bg-[#F4F0EA] hover:text-brand-red transition-colors cursor-pointer"
                >
                  <i className="fas fa-newspaper w-4 text-theme-text/50" />
                  全版閱讀
                </button>
                <button
                  type="button"
                  onClick={() => { goToCategory('活動報名'); setMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-left hover:bg-[#F4F0EA] hover:text-brand-red transition-colors cursor-pointer"
                >
                  <i className="fas fa-calendar-check w-4 text-theme-text/50" />
                  活動報名
                </button>
                <button
                  type="button"
                  onClick={() => { goToCategory('會員招募'); setMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-left hover:bg-[#F4F0EA] hover:text-brand-red transition-colors cursor-pointer"
                >
                  <i className="fas fa-id-card w-4 text-theme-text/50" />
                  會員招募
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category Pill Strip */}
      {showCategoryBar && (
        <div
          ref={categoryBarRef}
          className="relative w-full border-t border-theme-text/[0.06]"
          onMouseLeave={() => setOpenSubmenu((current) => (current ? null : current))}
        >
          <div className="max-w-[100vw] px-4 md:px-8 py-2 flex items-center gap-1.5 md:gap-2 overflow-x-auto hide-scrollbar font-sans font-bold text-xs md:text-[13px] tracking-wide text-theme-text/75 whitespace-nowrap">
            {NEWS_CATEGORIES.map((cat) => {
              const submenuItems = CATEGORY_SUBMENUS[cat];
              const isOpen = openSubmenu === cat;
              return (
                <div
                  key={cat}
                  onMouseEnter={() => {
                    if (submenuItems && window.matchMedia('(hover: hover)').matches) setOpenSubmenu(cat);
                  }}
                  className={`flex items-center shrink-0 rounded-full transition-colors ${
                    isOpen ? 'bg-[#F4F0EA] text-brand-red' : 'hover:bg-[#F4F0EA]/80'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      goToCategory(cat);
                      setOpenSubmenu(null);
                    }}
                    className={`cursor-pointer py-1.5 ${submenuItems ? 'pl-3 pr-1' : 'px-3'} transition-colors hover:text-brand-red`}
                  >
                    {cat}
                  </button>
                  {submenuItems && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setOpenSubmenu((current) => (current === cat ? null : cat));
                      }}
                      title={`展開${cat}子分類`}
                      aria-label={`展開${cat}子分類`}
                      aria-expanded={isOpen}
                      className="cursor-pointer pl-1.5 pr-3 py-2 md:py-1.5 transition-colors hover:text-brand-red"
                    >
                      <i className={`fas fa-chevron-down text-[9px] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => {
                goToCategory('首頁2');
                setOpenSubmenu(null);
              }}
              className="shrink-0 ml-1 cursor-pointer rounded-full bg-[#181715] text-white hover:bg-brand-red px-3.5 py-1.5 text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              首頁（畫刊）
              <span className="text-[9px] font-display font-bold bg-white/20 text-white rounded-full px-1.5 py-0.5 leading-none">
                手風琴
              </span>
            </button>
          </div>

          {openSubmenu && CATEGORY_SUBMENUS[openSubmenu] && (
            <div className="absolute top-full left-0 w-full max-h-[65dvh] overflow-y-auto overscroll-contain bg-theme-bg/98 backdrop-blur-xl border-t border-b border-theme-text/10 shadow-[0_20px_40px_rgba(0,0,0,0.08)] z-50">
              <div className="max-w-4xl mx-auto px-5 sm:px-6 py-4 md:py-6 grid grid-cols-2 sm:grid-cols-3 gap-2 md:gap-3 font-sans font-bold text-xs md:text-sm tracking-wide text-theme-text/80">
                {CATEGORY_SUBMENUS[openSubmenu].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      goToCategory(openSubmenu, { subCategory: item });
                      setOpenSubmenu(null);
                    }}
                    className="cursor-pointer text-left px-3.5 py-3 md:py-2.5 rounded-xl bg-[#F4F0EA]/60 md:bg-transparent hover:bg-[#F4F0EA] hover:text-brand-red transition-colors flex items-center justify-between group"
                  >
                    <span>{item}</span>
                    <i className="fas fa-arrow-right text-[9px] opacity-40 md:opacity-0 group-hover:opacity-100 text-brand-red transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
