import { getAllianceMembers, getAllianceArticles } from '../api/alliance';
import { useAsyncData } from '../hooks/useAsyncData';
import AsyncPageState from '../components/AsyncPageState';
import SummitBanner from '../components/SummitBanner';
import FeaturedCarousel from '../components/FeaturedCarousel';

interface ImpactAlliancePageProps {
  openArticle: (id: number) => void;
}

export default function ImpactAlliancePage({ openArticle }: ImpactAlliancePageProps) {
  const { data, error, isLoading, reload } = useAsyncData(
    'alliance-page',
    async (signal) => {
      const [sliderArticles, members] = await Promise.all([
        getAllianceArticles(3, { signal }),
        getAllianceMembers({ signal }),
      ]);
      return { sliderArticles, members };
    },
    null,
  );
  const sliderArticles = data?.sliderArticles ?? [];

  if (isLoading) return <AsyncPageState />;
  if (error || !data) return <AsyncPageState error={error ?? new Error('聯盟資料載入失敗')} onRetry={reload} />;

  return (
    <div className="pt-[190px] md:pt-48 pb-36 bg-theme-bg text-theme-text min-h-screen">
      {/* 1. Page Header */}
      <div className="px-5 md:px-12 lg:px-20 mb-8 md:mb-10">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="w-2 h-2 rounded-full bg-brand-teal" />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-teal">
              Alliance Network
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif font-black tracking-tight text-theme-text leading-none">
            影響力聯盟
          </h1>
        </div>
      </div>

      <div className="px-5 md:px-12 lg:px-20 mb-10 md:mb-16">
        <div className="max-w-[1400px] mx-auto rounded-3xl overflow-hidden">
          <SummitBanner className="border-0 rounded-none" />
        </div>
      </div>

      {/* 2. Featured Spotlight */}
      <div className="px-5 md:px-12 lg:px-20 mb-14 md:mb-20">
        <FeaturedCarousel
          articles={sliderArticles}
          openArticle={openArticle}
          eyebrowLabel="Spotlight"
          categoryLabel="Impact Alliance"
          readMoreLabel="Read Deep Dive"
        />
      </div>

      {/* 3. Alliance Mission / Warm Charcoal Quote Block */}
      <div className="px-5 md:px-12 lg:px-20 mb-16 md:mb-24">
        <div className="max-w-[1400px] mx-auto rounded-3xl bg-[#181715] text-white py-16 md:py-24 px-6 sm:px-12 text-center relative overflow-hidden">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[120px] md:text-[220px] font-serif text-white/[0.04] leading-none pointer-events-none select-none">
            NETWORK
          </div>
          <div className="relative z-10">
            <span className="font-serif text-5xl font-black text-brand-teal leading-none block mb-3">“</span>
            <h2 className="text-2xl md:text-4xl lg:text-5xl font-serif font-black text-white leading-tight max-w-4xl mx-auto">
              我們是一群看見影響力的同行者，透過連結與分享，讓屬靈的資源在亞洲這塊土地上自由流動。
            </h2>
            <div className="w-14 h-1 rounded-full bg-brand-teal mx-auto mt-10" />
          </div>
        </div>
      </div>

      {/* 4. Partner Cards - Contemporary Sand Grid */}
      <div className="px-5 md:px-12 lg:px-20">
        <div className="max-w-[1400px] mx-auto">
          <div className="mb-8 md:mb-12">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-teal" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-brand-teal">
                Partners
              </span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-theme-text">
              合作夥伴與聯盟成員
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {data.members.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => openArticle(member.latestArticleId)}
                className="group text-center flex flex-col items-center rounded-3xl bg-[#F4F0EA] hover:bg-[#ECE6DC] p-7 md:p-8 transition-colors cursor-pointer"
              >
                {/* Round Logo Frame */}
                <div className="relative mb-6 flex justify-center">
                  <div className="w-24 h-24 md:w-28 md:h-28 shrink-0 rounded-full ring-4 ring-theme-bg overflow-hidden flex items-center justify-center bg-white">
                    <img
                      src={member.logoUrl}
                      loading="lazy"
                      decoding="async"
                      className="w-[70%] h-[70%] object-contain"
                      alt={member.name}
                    />
                  </div>
                  <span className="absolute -bottom-2.5 rounded-full px-3 py-0.5 bg-brand-teal text-white text-[10px] font-bold tracking-wider">
                    認證成員
                  </span>
                </div>

                {/* Info Center Aligned */}
                <span className="text-brand-teal font-display text-[11px] font-bold tracking-[0.22em] uppercase mb-2">
                  {member.latestArticleDate}
                </span>
                <h4 className="font-serif text-xl md:text-2xl font-black tracking-tight text-theme-text mb-3 group-hover:text-brand-teal transition-colors leading-snug">
                  {member.name}
                </h4>
                <p className="text-theme-text/65 text-sm line-clamp-2 leading-relaxed mb-5">
                  {member.latestArticleTitle}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 rounded-full bg-theme-bg group-hover:bg-brand-teal text-theme-text/70 group-hover:text-white text-xs font-bold px-4 py-1.5 transition-colors">
                  閱讀報導 <i className="fas fa-arrow-right text-[10px]" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
