import { AdItem } from '../types';
import { getSafeExternalUrl } from '../utils/navigation';

interface NativeAdCardProps {
  ad: AdItem;
}

export default function NativeAdCard({ ad }: NativeAdCardProps) {
  return (
    <a
      href={getSafeExternalUrl(ad.link)}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-[#F4F0EA] hover:bg-[#ECE6DC] transition-colors duration-300 cursor-pointer col-span-1"
    >
      <div className="w-full aspect-[832/470] relative overflow-hidden bg-theme-text/5">
        <img
          src={ad.imageUrl}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-90"
          alt={ad.title}
        />
      </div>
      <div className="p-5 sm:p-6 flex flex-col justify-between flex-grow">
        <div>
          <span className="inline-block rounded-full bg-brand-red/12 text-brand-red font-display text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 mb-3">
            {ad.sponsor}
          </span>
          <h3 className="font-serif font-black text-base md:text-lg leading-snug mb-2 text-theme-text group-hover:text-brand-red transition-colors line-clamp-2">
            {ad.title}
          </h3>
          <p className="text-sm text-theme-text/65 leading-relaxed line-clamp-2 md:line-clamp-3">
            {ad.description}
          </p>
        </div>
        <div className="mt-5 flex items-center justify-between text-xs font-bold text-theme-text/65 group-hover:text-brand-red transition-colors">
          <span>查看詳情</span>
          <span className="w-8 h-8 rounded-full bg-theme-bg group-hover:bg-brand-red text-theme-text/60 group-hover:text-white flex items-center justify-center transition-colors">
            <i className="fas fa-arrow-right text-[10px]" />
          </span>
        </div>
      </div>
    </a>
  );
}
