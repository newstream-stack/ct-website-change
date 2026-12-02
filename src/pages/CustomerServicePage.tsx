import { getSafeExternalUrl } from '../utils/navigation';

const SERVICE_DETAILS = [
  {
    icon: 'fa-phone',
    label: '電話',
    value: '(02) 2396-1010',
    href: 'tel:0223961010',
  },
  {
    icon: 'fa-fax',
    label: '傳真',
    value: '(02) 2396-1309',
    href: 'tel:0223961309',
  },
  {
    icon: 'fa-headset',
    label: '客服專線',
    value: '0800-096-101',
    href: 'tel:0800096101',
  },
  {
    icon: 'fa-envelope',
    label: '客服信箱',
    value: 'service@ct.org.tw',
    href: 'mailto:service@ct.org.tw',
  },
];

const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=100510%20%E5%8F%B0%E7%81%A3%E5%8F%B0%E5%8C%97%E5%B8%82%E4%B8%AD%E6%AD%A3%E5%8D%80%E6%96%B0%E7%94%9F%E5%8D%97%E8%B7%AF%E4%B8%80%E6%AE%B550%E8%99%9F8%E6%A8%93%E4%B9%8B3';

export default function CustomerServicePage() {
  return (
    <div className="pt-[150px] md:pt-40 pb-28 md:pb-36 bg-theme-bg text-theme-text min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 md:px-10">
        {/* Hero */}
        <div className="mb-12 md:mb-14">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-brand-red" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
              Customer Service
            </span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-tight mb-5">
            客戶服務
          </h1>
          <p className="text-theme-text/65 text-base md:text-lg leading-relaxed max-w-2xl">
            若您有奉獻或網站服務相關問題，歡迎於服務時間來電或來信與我們聯繫。
          </p>
        </div>

        {/* Contact grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 md:mb-12">
          {SERVICE_DETAILS.map((detail) => (
            <a
              key={detail.label}
              href={detail.href}
              className="group flex items-center gap-4 p-6 rounded-2xl bg-[#F4F0EA] hover:bg-[#ECE6DC] transition-colors"
            >
              <span className="w-12 h-12 shrink-0 rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center">
                <i className={`fas ${detail.icon} text-base`} />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[11px] font-bold tracking-[0.2em] text-theme-text/45 uppercase mb-1">
                  {detail.label}
                </span>
                <span className="block text-theme-text text-base md:text-lg font-bold group-hover:text-brand-red transition-colors break-all">
                  {detail.value}
                </span>
              </span>
            </a>
          ))}
        </div>

        {/* Foundation info */}
        <section className="rounded-3xl bg-[#181715] text-white p-7 sm:p-9 md:p-11">
          <span className="inline-flex items-center rounded-full bg-white/10 text-brand-gold font-display text-[11px] font-bold tracking-[0.24em] uppercase px-3.5 py-1 mb-5">
            Foundation Info
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-black tracking-tight mb-6 text-white">
            財團法人基督教論壇基金會
          </h2>
          <div className="grid gap-3.5 text-sm md:text-base leading-relaxed text-white/75">
            <p className="flex items-center gap-3">
              <i className="fas fa-building text-brand-gold w-4 text-center shrink-0" />
              <span>統一編號：00965377</span>
            </p>
            <div className="flex items-start gap-3">
              <i className="fas fa-location-dot text-brand-gold w-4 text-center shrink-0 mt-1" />
              <a
                href={getSafeExternalUrl(MAPS_URL)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit text-white hover:text-brand-gold transition-colors underline underline-offset-4 decoration-white/25 hover:decoration-brand-gold"
              >
                100510 台灣台北市中正區新生南路一段50號8樓之3
              </a>
            </div>
            <p className="flex items-center gap-3">
              <i className="fas fa-clock text-brand-gold w-4 text-center shrink-0" />
              <span>服務時間：週一至週五 08:30–17:30</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
