import { getSafeExternalUrl } from '../utils/navigation';

const CARD_IMAGE = 'https://ct.org.tw/upload/static_cooperation_cms/%E8%B3%87%E7%94%A2%201.png';
const APPLICATION_URL = 'https://cbank.bot.com.tw/Effect/OA_CreditCard1';
const REBATE_DETAILS_URL = 'https://docs.google.com/spreadsheets/d/1VN2hBtdNg6rDZvWtZcym1zelflA2o6UCG0uAhOzFuJg/edit?usp=sharing';

export default function BlessingCardPage() {
  return (
    <div className="pt-[150px] md:pt-40 pb-28 md:pb-36 bg-theme-bg text-theme-text min-h-screen">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 md:px-10">
        {/* Hero */}
        <div className="mb-12 md:mb-14">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-brand-gold" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-gold">
              Blessing Card
            </span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-black tracking-tight leading-tight mb-5">
            祝福卡申辦／捐款
          </h1>
          <p className="text-theme-text/65 text-base md:text-lg leading-relaxed max-w-2xl">
            使用祝福卡，讓每一次日常消費都成為支持信仰媒體與公益推展的力量。
          </p>
        </div>

        {/* Main showcase card */}
        <div className="rounded-3xl bg-[#F4F0EA] p-6 sm:p-8 md:p-12 grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-8 md:gap-12 items-center">
          <div className="rounded-2xl overflow-hidden bg-theme-bg p-4 sm:p-5">
            <img
              src={CARD_IMAGE}
              alt="臺灣銀行詩篇23篇祝福卡"
              loading="lazy"
              decoding="async"
              className="w-full h-auto rounded-xl"
            />
          </div>

          <div>
            <span className="inline-flex items-center rounded-full bg-brand-red/10 text-brand-red font-display text-[11px] font-bold tracking-[0.2em] uppercase px-3.5 py-1 mb-4">
              0.3% 公益回饋
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-black tracking-tight leading-tight mb-5 text-theme-text">
              臺灣銀行<br />詩篇23篇祝福卡
            </h2>
            <p className="text-theme-text/75 text-sm md:text-base leading-loose mb-5">
              基督教論壇基金會與臺灣銀行合作，共同發行全國第一張「詩篇23篇祝福卡」。凡使用祝福卡刷卡消費，臺灣銀行將自每一筆消費中提撥 0.3% 回饋金予基督教論壇基金會，作為公益推展使用。
            </p>
            <p className="text-theme-text/75 text-sm md:text-base leading-loose">
              期待透過您的支持與投入，讓以信、望、愛為本的媒體傳播者，結合信仰與公益的平台力量，成為淨化社會的另一個聲音，並提升社會道德與文化。
            </p>
          </div>
        </div>

        {/* CTA section */}
        <section className="mt-8 md:mt-10 rounded-3xl bg-[#181715] text-white p-7 sm:p-9 md:p-10">
          <p className="text-white/75 text-sm md:text-base leading-relaxed mb-6">
            歡迎至臺灣銀行各分行洽辦，或透過線上服務申辦。
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={getSafeExternalUrl(APPLICATION_URL)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-brand-red hover:bg-white text-white hover:text-theme-text px-7 py-3.5 text-xs sm:text-sm font-bold tracking-wider transition-colors"
            >
              詩篇23篇祝福卡線上申辦
              <i className="fas fa-arrow-up-right-from-square text-[10px]" />
            </a>
            <a
              href={getSafeExternalUrl(REBATE_DETAILS_URL)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white px-7 py-3.5 text-xs sm:text-sm font-bold tracking-wider transition-colors"
            >
              認同卡回饋金明細
              <i className="fas fa-arrow-up-right-from-square text-[10px]" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
