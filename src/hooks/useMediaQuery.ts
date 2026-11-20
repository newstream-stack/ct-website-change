import { useCallback, useSyncExternalStore } from 'react';

/** 訂閱 CSS media query，例如 useMediaQuery('(max-width: 767px)') 對應 Tailwind md 斷點以下。 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
