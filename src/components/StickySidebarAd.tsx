import { AdItem } from '../types';
import { getSafeExternalUrl } from '../utils/navigation';

interface Props { ad: AdItem; }

export default function StickySidebarAd({ ad }: Props) {
  const images = [
    { src: ad.imageUrl, alt: ad.title },
    { src: './images/article-sidebar-community-ad.png', alt: '影響力聯盟交流活動' },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-1">
      {images.map((image) => (
        <a
          key={image.src}
          href={getSafeExternalUrl(ad.link)}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block w-full max-w-[300px] aspect-[3/4] mx-auto overflow-hidden rounded-3xl bg-[#F4F0EA]"
        >
          <img
            src={image.src}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-90"
            alt={image.alt}
          />
        </a>
      ))}
    </div>
  );
}
