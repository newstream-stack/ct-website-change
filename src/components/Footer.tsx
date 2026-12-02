const LINK_GROUPS = [
  {
    title: '關於',
    links: ['關於我們', '新聞連絡', '財務報表'],
  },
  {
    title: '服務',
    links: ['我要投稿', '申請合作', '客戶服務'],
  },
  {
    title: '更多',
    links: ['版權隱私權聲明', '祝福卡申辦/捐款', '論壇Line貼圖'],
  },
];

const SOCIALS = [
  { label: 'Instagram', icon: 'fa-instagram', href: 'https://www.instagram.com/christian_tribune/' },
  { label: 'Facebook', icon: 'fa-facebook-f', href: 'https://www.facebook.com/ctnewsfans/' },
  { label: 'YouTube', icon: 'fa-youtube', href: 'https://www.youtube.com/@ImpactChristianTribune' },
];

interface FooterProps {
  goToCategory: (cat: string) => void;
}

export default function Footer({ goToCategory }: FooterProps) {
  return (
    <footer className="bg-[#151412] text-white border-t border-white/10">
      {/* 主體 */}
      <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 pt-14 md:pt-20 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* 左：品牌識別與行動呼籲 */}
          <div className="lg:col-span-5 flex flex-col gap-6 max-w-md">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="font-display text-2xl md:text-3xl font-bold tracking-[0.18em] text-white">
                  IMPACT
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-brand-red" />
                <span className="font-serif text-base md:text-lg text-white/90 tracking-wider">
                  基督教論壇報
                </span>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">
                以信仰的眼光看見世界，用文字與影像陪伴每一個在路上的靈魂。
              </p>
            </div>

            {/* 現代膠囊 CTA */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => goToCategory('奉獻')}
                className="inline-flex items-center gap-2 rounded-full bg-brand-red hover:bg-white text-white hover:text-theme-text px-5 py-2.5 text-xs font-bold tracking-wider transition-colors cursor-pointer"
              >
                支持奉獻 <i className="fas fa-arrow-right text-[10px]" />
              </button>
              <button
                type="button"
                onClick={() => goToCategory('會員招募')}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 text-xs font-bold tracking-wider transition-colors cursor-pointer"
              >
                訂閱會員
              </button>
            </div>

            {/* 社群 */}
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIALS.map(({ label, icon, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/[0.06] hover:bg-brand-red text-white/70 hover:text-white flex items-center justify-center transition-colors"
                >
                  <i className={`fab ${icon} text-sm`} />
                </a>
              ))}
            </div>
          </div>

          {/* 右：連結群組 */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 md:gap-10 lg:pl-12">
            {LINK_GROUPS.map(({ title, links }) => (
              <div key={title}>
                <p className="text-brand-gold text-[11px] font-bold uppercase tracking-[0.22em] mb-4 font-display">
                  {title}
                </p>
                <ul className="flex flex-col gap-2">
                  {links.map((link) => (
                    <li key={link}>
                      <button
                        type="button"
                        onClick={() => goToCategory(link)}
                        className="py-1 text-white/70 text-sm hover:text-white transition-colors text-left cursor-pointer"
                      >
                        {link}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 底部版權條 */}
      <div className="border-t border-white/10">
        <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-16 flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-xs text-white/45">
          <span>© 2026 基督教論壇報 All Rights Reserved. 版權所有 盜用必究</span>
          <span>財團法人基督教論壇基金會｜統一編號 00965377</span>
        </div>
      </div>
    </footer>
  );
}
