interface AsyncPageStateProps {
  error?: Error | null;
  onRetry?: () => void;
}

export default function AsyncPageState({ error, onRetry }: AsyncPageStateProps) {
  return (
    <div className="min-h-[100dvh] pt-[190px] md:pt-32 flex items-center justify-center bg-theme-bg text-theme-text px-6">
      <div className="text-center">
        {error ? (
          <div className="rounded-3xl bg-[#F4F0EA] px-8 py-10 max-w-md w-full mx-auto">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.24em] text-brand-red">
                Notice
              </span>
            </div>
            <p className="font-serif text-xl sm:text-2xl font-black tracking-tight mb-3 text-theme-text">
              資料載入失敗
            </p>
            <p className="text-sm text-theme-text/60 mb-7 leading-relaxed">{error.message}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 bg-brand-red hover:bg-theme-text text-white text-xs font-bold tracking-wider transition-colors cursor-pointer"
              >
                重新載入 <i className="fas fa-rotate-right text-[10px]" />
              </button>
            )}
          </div>
        ) : (
          <div className="inline-flex items-center gap-3 rounded-full bg-[#F4F0EA] px-5 py-2.5 font-display text-xs font-bold uppercase tracking-[0.24em] text-theme-text/60">
            <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
            Loading
          </div>
        )}
      </div>
    </div>
  );
}
