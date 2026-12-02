const SECTIONS = [
  [
    {
      icon: 'fa-file-alt',
      title: '稿件長度',
      items: ['一般文章：700–2000 字', '短篇文章：400–600 字'],
    },
    {
      icon: 'fa-list-check',
      title: '來稿須附',
      items: ['真實姓名（如刊登筆名請一併註明）', '連絡電話', '通訊與戶籍地址', '所屬教會'],
    },
  ],
  [
    {
      icon: 'fa-triangle-exclamation',
      title: '重要提醒',
      items: [
        '投稿文章必須未曾在任何媒體及社群發表',
        '禁止抄襲或一稿兩投',
        '投稿視為授權論壇報刊登於報紙、網站與相關電子刊物',
        '本報對來稿保留審稿、修改與刊登與否之權利',
        '審稿結果將於一個月內通知',
      ],
    },
    {
      icon: 'fa-newspaper',
      title: '可投稿版位',
      items: ['見證版', '雅歌版', '愛家版', '旅遊版', '靈修版'],
    },
  ],
];

const WELCOME = '歡迎個人信主見證、生命更新見證，以及宣教經驗分享。';

export default function SubmitPage() {
  return (
    <div className="pt-[150px] md:pt-40 pb-28 md:pb-36 bg-theme-bg text-theme-text min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 md:px-10">

        {/* Hero */}
        <div className="mb-12 md:mb-14">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-brand-red" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
              Contribute
            </span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-tight mb-5">
            我要投稿
          </h1>
          <p className="text-theme-text/65 text-base md:text-lg leading-relaxed max-w-2xl">
            {WELCOME}
          </p>
        </div>

        {/* How to submit */}
        <div className="mb-10 md:mb-12 rounded-3xl bg-[#181715] text-white p-7 sm:p-9 md:p-10">
          <span className="inline-flex items-center rounded-full bg-brand-red/20 text-brand-gold font-display text-[11px] font-bold tracking-[0.24em] uppercase px-3.5 py-1 mb-5">
            投稿方式
          </span>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col gap-3.5">
              <div className="flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-full bg-white/10 text-brand-gold flex items-center justify-center shrink-0 mt-0.5">
                  <i className="fas fa-envelope text-sm" />
                </span>
                <div>
                  <a
                    href="mailto:news@ct.org.tw"
                    className="text-white text-lg md:text-xl font-bold hover:text-brand-gold transition-colors"
                  >
                    news@ct.org.tw
                  </a>
                  <p className="text-white/60 text-xs sm:text-sm mt-1">
                    Email 主旨請填寫：「投稿：文章篇名」
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3.5">
                <span className="w-9 h-9 rounded-full bg-white/10 text-brand-gold flex items-center justify-center shrink-0">
                  <i className="fas fa-paperclip text-sm" />
                </span>
                <p className="text-white/75 text-sm">
                  每封信箱容量限制 10MB 以內，超過請分次寄送
                </p>
              </div>
            </div>
            <a
              href="mailto:news@ct.org.tw"
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-brand-red hover:bg-white text-white hover:text-theme-text px-6 py-3 text-xs font-bold tracking-wider transition-colors"
            >
              立即寄信投稿 <i className="fas fa-arrow-right text-[10px]" />
            </a>
          </div>
        </div>

        {/* Info grid */}
        <div className="flex flex-col gap-5 md:gap-6">
          {SECTIONS.map((row, ri) => (
            <div key={ri} className="grid md:grid-cols-2 gap-5 md:gap-6">
              {row.map((block) => (
                <section
                  key={block.title}
                  className="rounded-3xl bg-[#F4F0EA] p-7 md:p-8 flex flex-col"
                >
                  <div className="flex items-center gap-3.5 mb-5">
                    <div className="w-10 h-10 rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center shrink-0">
                      <i className={`fas ${block.icon} text-sm`} />
                    </div>
                    <h2 className="font-serif text-xl font-bold tracking-tight text-theme-text">
                      {block.title}
                    </h2>
                  </div>
                  <ul className="flex flex-col gap-2.5">
                    {block.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-sm md:text-[15px] text-theme-text/75 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-red mt-2 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom colophon */}
        <div className="mt-14 md:mt-20 pt-8 border-t border-theme-text/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-theme-text/45">
          <span>財團法人基督教論壇基金會｜統一編號 00965377</span>
          <span className="font-display tracking-widest uppercase">Christian Tribune Foundation</span>
        </div>
      </div>
    </div>
  );
}
