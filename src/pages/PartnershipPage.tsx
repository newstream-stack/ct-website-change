const COOPERATION_TYPES = [
  {
    icon: 'fa-newspaper',
    title: '內容合作',
    body: '網站投稿、開設專欄、新聞內容合作。',
  },
  {
    icon: 'fa-handshake',
    title: '專案合作',
    body: '各項活動、行銷合作。',
  },
];

const COOPERATION_EMAIL = 'service@ct.org.tw';

export default function PartnershipPage() {
  return (
    <div className="pt-[150px] md:pt-40 pb-28 md:pb-36 bg-theme-bg text-theme-text min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 md:px-10">
        {/* Hero */}
        <div className="mb-12 md:mb-14">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-brand-gold" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-gold">
              Partnership
            </span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-tight mb-5">
            申請合作
          </h1>
          <p className="text-theme-text/65 text-base md:text-lg leading-relaxed max-w-2xl">
            基督教論壇報歡迎各項內容與專案合作，期待與您一同傳遞有影響力的訊息。
          </p>
        </div>

        {/* Cooperation cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
          {COOPERATION_TYPES.map((type) => (
            <a
              key={type.title}
              href={`mailto:${COOPERATION_EMAIL}`}
              className="group flex flex-col p-7 sm:p-9 rounded-3xl bg-[#F4F0EA] hover:bg-[#ECE6DC] transition-colors"
            >
              <span className="w-12 h-12 rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center mb-7">
                <i className={`fas ${type.icon} text-lg`} />
              </span>
              <h2 className="font-serif text-2xl md:text-3xl font-black tracking-tight mb-3 text-theme-text">
                {type.title}
              </h2>
              <p className="text-theme-text/70 text-sm md:text-base leading-relaxed mb-8">
                {type.body}
              </p>
              <span className="mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-theme-text text-theme-bg group-hover:bg-brand-red group-hover:text-white px-5 py-2.5 text-xs font-bold tracking-wider transition-colors">
                聯繫我們
                <i className="fas fa-arrow-right text-[10px]" />
              </span>
            </a>
          ))}
        </div>

        {/* Bottom inquiry card */}
        <div className="mt-8 md:mt-10 rounded-3xl bg-[#181715] text-white p-7 sm:p-9 md:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-[11px] font-bold tracking-[0.24em] text-brand-gold uppercase mb-2">
              合作洽詢信箱
            </p>
            <a
              href={`mailto:${COOPERATION_EMAIL}`}
              className="font-serif text-xl md:text-2xl font-bold text-white hover:text-brand-gold transition-colors"
            >
              {COOPERATION_EMAIL}
            </a>
          </div>
          <a
            href={`mailto:${COOPERATION_EMAIL}`}
            className="shrink-0 inline-flex w-fit items-center gap-2 rounded-full bg-brand-red hover:bg-white text-white hover:text-theme-text px-6 py-3 text-xs font-bold tracking-wider transition-colors"
          >
            寄信洽詢 <i className="fas fa-arrow-right text-[10px]" />
          </a>
        </div>
      </div>
    </div>
  );
}
