import { getPlans } from '../api/plans';
import { useAsyncData } from '../hooks/useAsyncData';
import AsyncPageState from '../components/AsyncPageState';
import { OFFLINE_PAYMENT_METHODS, DONATION_CONTACT, REMITTANCE_NOTES } from '../data/donationChannels';

interface DonationGalleryProps {
  openPlan?: (id: number) => void;
}

export default function DonationGallery({ openPlan }: DonationGalleryProps) {
  const { data: plans, error, isLoading, reload } = useAsyncData(
    'donation-plans',
    (signal) => getPlans({ signal }),
    [],
  );

  if (isLoading) return <AsyncPageState />;
  if (error) return <AsyncPageState error={error} onRetry={reload} />;

  return (
    <div className="pt-[150px] md:pt-40 pb-24 bg-theme-bg text-theme-text min-h-screen">
      <div className="max-w-[90rem] mx-auto px-5 sm:px-6 md:px-12 lg:px-20">
        {/* Masthead */}
        <div className="mb-10 md:mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-red">
                Impact Giving · 奉獻方案與支持
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-black tracking-tight text-theme-text leading-none">
              奉獻
            </h1>
          </div>
          <span className="rounded-full bg-[#F4F0EA] px-4 py-1.5 font-display text-xs font-bold tracking-widest text-theme-text/65">
            共 {plans.length} 個方案
          </span>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="group flex h-full flex-col rounded-3xl bg-[#F4F0EA] hover:bg-[#ECE6DC] p-4 sm:p-5 transition-colors duration-300"
            >
              <button
                type="button"
                onClick={() => openPlan?.(plan.id)}
                className="text-left cursor-pointer"
                aria-label={`查看奉獻方案：${plan.title}`}
              >
                <div className="relative aspect-video rounded-2xl bg-theme-bg/60 overflow-hidden mb-4">
                  <img
                    src={plan.imageUrl}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
                    alt={plan.title}
                  />
                </div>
                {plan.subtitle && (
                  <span className="inline-block rounded-full bg-brand-red/10 text-brand-red font-display text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1 mb-2.5">
                    {plan.subtitle}
                  </span>
                )}
                <h3 className="font-serif text-lg md:text-xl font-bold text-theme-text group-hover:text-brand-red transition-colors leading-snug">
                  {plan.title}
                </h3>
                <p className="mt-2.5 text-sm text-theme-text/65 leading-relaxed line-clamp-2">
                  {plan.summary ?? plan.description}
                </p>
              </button>

              {/* mt-auto：卡片文字長短不一時，把 CTA 推到卡片底部，同一列的按鈕才會齊平 */}
              <div className="mt-auto pt-5">
                <button
                  type="button"
                  onClick={() => openPlan?.(plan.id)}
                  className="w-full py-3 rounded-full text-sm font-bold tracking-wider bg-[#181715] text-white hover:bg-brand-red transition-colors cursor-pointer"
                >
                  支持這個方案
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 其他奉獻方式 */}
        <section className="mt-16 md:mt-24">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-teal" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-teal">
                Offline Channels
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-black tracking-tight text-theme-text">
              其他奉獻方式
            </h2>
            <p className="mt-2 text-sm text-theme-text/65">
              不方便線上刷卡，也可以透過劃撥或轉帳支持我們。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {OFFLINE_PAYMENT_METHODS.map((method) => (
              <div key={method.title} className="rounded-3xl bg-[#F4F0EA] p-6 sm:p-7">
                <h3 className="font-display text-[11px] font-bold tracking-[0.22em] uppercase text-brand-teal mb-4">
                  {method.title}
                </h3>
                {/* 固定寬度 label 欄，欄位變窄時 label 不會被壓成直排 */}
                <dl className="space-y-2.5">
                  {method.rows.map((row) => (
                    <div key={row.label} className="grid grid-cols-[3rem_1fr] gap-x-3 items-baseline">
                      <dt className="font-display text-xs font-bold tracking-widest text-theme-text/45 whitespace-nowrap">
                        {row.label}
                      </dt>
                      <dd className="text-sm md:text-base text-theme-text/85 break-words">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}

            <div className="rounded-3xl bg-[#F4F0EA] p-6 sm:p-7">
              <h3 className="font-display text-[11px] font-bold tracking-[0.22em] uppercase text-brand-red mb-4">
                聯絡我們
              </h3>
              <dl className="space-y-2.5">
                <div className="grid grid-cols-[3rem_1fr] gap-x-3 items-baseline">
                  <dt className="font-display text-xs font-bold tracking-widest text-theme-text/45">Tel</dt>
                  <dd className="text-sm md:text-base text-theme-text/85">{DONATION_CONTACT.tel}</dd>
                </div>
                <div className="grid grid-cols-[3rem_1fr] gap-x-3 items-baseline">
                  <dt className="font-display text-xs font-bold tracking-widest text-theme-text/45">Fax</dt>
                  <dd className="text-sm md:text-base text-theme-text/85">{DONATION_CONTACT.fax}</dd>
                </div>
                <div className="grid grid-cols-[3rem_1fr] gap-x-3 items-baseline">
                  <dt className="font-display text-xs font-bold tracking-widest text-theme-text/45">Mail</dt>
                  <dd className="text-sm md:text-base break-all">
                    <a
                      href={`mailto:${DONATION_CONTACT.email}`}
                      className="text-brand-red font-bold underline underline-offset-4 hover:text-theme-text transition-colors"
                    >
                      {DONATION_CONTACT.email}
                    </a>
                  </dd>
                </div>
                <div className="grid grid-cols-[3rem_1fr] gap-x-3 items-baseline">
                  <dt className="font-display text-xs font-bold tracking-widest text-theme-text/45">時間</dt>
                  <dd className="text-sm md:text-base text-theme-text/85">{DONATION_CONTACT.hours}</dd>
                </div>
              </dl>
            </div>
          </div>

          <ul className="mt-6 rounded-2xl bg-[#F4F0EA] px-6 py-5 text-xs md:text-sm text-theme-text/65 leading-relaxed space-y-1.5">
            {REMITTANCE_NOTES.map((note) => (
              <li key={note}>{note}</li>
            ))}
            <li>奉獻收據將於次月寄出，可指定年度彙總開立；如需更改收據抬頭或索取補發，請與客戶服務聯繫。</li>
          </ul>
        </section>

        {/* Scripture Highlight Card */}
        <div className="mt-16 md:mt-20 rounded-3xl bg-[#181715] text-white px-6 sm:px-12 py-14 md:py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <span className="font-serif text-5xl font-black text-brand-gold leading-none block mb-3">“</span>
            <h2 className="text-xl md:text-3xl font-serif font-bold text-white leading-relaxed">
              「因為你們知道我們主耶穌基督的恩典：他本來富足，卻為你們成了貧窮，叫你們因他的貧窮，可以成為富足。」
            </h2>
            <div className="w-12 h-0.5 rounded-full bg-brand-gold mx-auto mt-8 mb-4" />
            <p className="text-brand-gold font-display text-xs font-bold tracking-[0.3em] uppercase">
              哥林多後書 8:9
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
