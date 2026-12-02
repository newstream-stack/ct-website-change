import { AdItem } from '../types';
import { getSafeExternalUrl } from '../utils/navigation';

interface Props { ad: AdItem; className?: string; }

export default function InlineArticleBanner({ ad, className = 'my-10 md:my-14' }: Props) {
  return (
    <a
      href={getSafeExternalUrl(ad.link)}
      target="_blank"
      rel="noopener noreferrer"
      className={`group grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl bg-[#181715] text-white cursor-pointer transition-colors ${className}`}
    >
      <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
        <div>
          <span className="inline-block rounded-full bg-brand-red/20 text-brand-red px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.22em] mb-3">
            {ad.sponsor}
          </span>
          <h3 className="font-serif font-black text-xl md:text-2xl text-white group-hover:text-brand-gold transition-colors leading-snug">
            {ad.title}
          </h3>
          <div className="mt-2.5 text-sm text-white/65 leading-relaxed line-clamp-2 md:line-clamp-3">
            {ad.description}
          </div>
        </div>
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white text-theme-text group-hover:bg-brand-red group-hover:text-white font-sans text-xs font-bold tracking-wider px-5 py-2 transition-colors">
            立即了解 <i className="fas fa-arrow-right text-[10px]" />
          </span>
        </div>
      </div>

      <div className="md:col-span-5 relative aspect-[16/10] md:aspect-auto md:min-h-[210px] overflow-hidden bg-white/5">
        <img
          src={ad.imageUrl}
          alt={ad.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
        />
      </div>
    </a>
  );
}
