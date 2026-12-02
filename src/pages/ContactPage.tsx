const CONTACT_SECTIONS = [
  {
    icon: 'fa-bullhorn',
    title: '採訪通告',
    body: '歡迎各教會、機構、政府單位及公司企業提供各類新聞及活動採訪通知，我們樂意協助傳遞神國資訊。',
  },
  {
    icon: 'fa-church',
    title: '教會、機構通訊',
    body: '《教會機構通訊》單元歡迎教會與福音機構提供消息，使讀者能參與並代禱，在主裡成就美好。各樣消息來稿請於每週三下午五時三十分前提供，並註明「教會通訊版收」，本報對來函保留審稿權。',
    list: [
      '教會機構迫切代禱需要',
      '教會機構人事異動',
      '教會機構舉辦活動消息',
    ],
    listNote: '刊登優先順序',
  },
  {
    icon: 'fa-pen-nib',
    title: '公民新聞',
    body: '本報邀請教會、機構文字工作者或弟兄姊妹成為文字尖兵。舉凡在各教會、機構舉辦的現場活動，都可以用文字、圖片傳給我們，讓我們一起關心「神國的事」，也透過文字圖片，讓其他弟兄姊妹同蒙祝福。本報對投稿保留使用及修改權。',
  },
];

const CONTACT_METHODS = [
  {
    label: '報紙新聞來稿',
    value: 'news@ct.org.tw',
    icon: 'fa-envelope',
    href: 'mailto:news@ct.org.tw',
  },
  {
    label: '網路新聞來稿',
    value: 'enews@ct.org.tw',
    icon: 'fa-globe',
    href: 'mailto:enews@ct.org.tw',
  },
  {
    label: '傳真',
    value: '(02) 2356-3232',
    icon: 'fa-fax',
    href: 'tel:0223563232',
  },
];

export default function ContactPage() {
  return (
    <div className="pt-[150px] md:pt-40 pb-28 md:pb-36 bg-theme-bg text-theme-text min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 md:px-10">

        {/* Hero header */}
        <div className="mb-12 md:mb-14">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-brand-red" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
              News Desk
            </span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-tight mb-5">
            新聞連絡
          </h1>
          <p className="text-theme-text/65 text-base md:text-lg leading-relaxed max-w-2xl">
            我們歡迎教會、機構及弟兄姊妹提供新聞線索與投稿，一起用文字高舉基督、廣傳福音。
          </p>
        </div>

        {/* Contact methods */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 md:mb-14">
          {CONTACT_METHODS.map((m) => (
            <a
              key={m.label}
              href={m.href}
              className="group flex flex-col gap-4 p-6 rounded-2xl bg-[#F4F0EA] hover:bg-[#ECE6DC] transition-colors"
            >
              <span className="w-11 h-11 rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center">
                <i className={`fas ${m.icon} text-base`} />
              </span>
              <div>
                <p className="font-display text-[11px] font-bold tracking-[0.2em] text-theme-text/45 uppercase mb-1">
                  {m.label}
                </p>
                <p className="text-theme-text text-sm md:text-base font-bold group-hover:text-brand-red transition-colors break-all">
                  {m.value}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Submission sections */}
        <div className="flex flex-col gap-5 md:gap-6">
          {CONTACT_SECTIONS.map((s, i) => (
            <section
              key={s.title}
              className="rounded-3xl bg-[#F4F0EA] p-6 sm:p-8 md:p-9 grid md:grid-cols-[52px_1fr] gap-5 md:gap-7 items-start"
            >
              <div className="flex items-center gap-3 md:flex-col md:items-center md:gap-2">
                <div className="w-11 h-11 rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center shrink-0">
                  <i className={`fas ${s.icon} text-base`} />
                </div>
                <span className="font-display text-brand-red/60 text-xs font-bold tracking-widest">
                  0{i + 1}
                </span>
              </div>
              <div>
                <h2 className="font-serif text-xl md:text-2xl font-bold tracking-tight mb-3 text-theme-text">
                  {s.title}
                </h2>
                <p className="text-theme-text/70 text-sm md:text-base leading-loose">
                  {s.body}
                </p>
                {s.list && (
                  <div className="mt-5 rounded-2xl bg-theme-bg p-5">
                    <p className="font-display text-[11px] font-bold tracking-[0.2em] text-brand-red uppercase mb-3">
                      {s.listNote}
                    </p>
                    <ol className="flex flex-col gap-2.5">
                      {s.list.map((item, idx) => (
                        <li key={item} className="flex items-center gap-3 text-sm text-theme-text/75">
                          <span className="w-6 h-6 rounded-full bg-brand-red/10 text-brand-red font-display text-xs font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>

        {/* Bottom colophon */}
        <div className="mt-14 md:mt-20 rounded-3xl bg-[#181715] text-white px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm text-white/75">
            財團法人基督教論壇基金會｜統一編號 00965377
          </span>
          <span className="font-display text-[11px] font-bold tracking-[0.2em] uppercase text-brand-gold">
            Christian Tribune Foundation
          </span>
        </div>
      </div>
    </div>
  );
}
