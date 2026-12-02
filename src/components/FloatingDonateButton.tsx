import { useMediaQuery } from '../hooks/useMediaQuery';

interface FloatingDonateButtonProps {
  goToCategory: (cat: string) => void;
}

export default function FloatingDonateButton({ goToCategory }: FloatingDonateButtonProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');

  return (
    <div
      className="fixed right-3 md:right-5 md:bottom-8 z-40 transition-[bottom] duration-200 ease-out"
      style={isMobile ? { bottom: 'calc(var(--floating-ad-height, 0px) + 12px)' } : undefined}
    >
      <span className="absolute inset-0 rounded-full bg-brand-red/50 animate-ping [animation-duration:2.5s]" />
      <button
        type="button"
        onClick={() => goToCategory('奉獻')}
        title="支持奉獻"
        aria-label="支持奉獻"
        className="group relative flex h-14 w-14 sm:h-16 sm:w-16 flex-col items-center justify-center gap-1 rounded-full bg-gradient-to-b from-brand-red to-brand-red/85 text-white ring-2 ring-white/40 shadow-[0_8px_24px_rgba(198,40,40,0.55)] transition-transform duration-300 hover:scale-105 cursor-pointer"
      >
        <i className="fas fa-hand-holding-heart text-sm sm:text-base leading-none" />
        <span className="font-display font-bold text-[9px] sm:text-[10px] leading-none tracking-widest">支持奉獻</span>
      </button>
    </div>
  );
}
