import { useEffect, useEffectEvent, useRef, useCallback, type RefObject } from 'react';

// ─── YouTube IFrame API Types ─────────────────────────────────────────────────

interface YTPlayerEvent {
  target: YTPlayer;
  data: number;
}

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  mute(): void;
  unMute(): void;
  destroy(): void;
}

interface YTPlayerOptions {
  events: {
    onReady?: (event: YTPlayerEvent) => void;
    onStateChange?: (event: YTPlayerEvent) => void;
  };
}

declare global {
  interface Window {
    YT?: {
      Player: new (el: HTMLIFrameElement, opts: YTPlayerOptions) => YTPlayer;
      PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseYouTubePlayerOptions {
  /** Only initialise when this is true (e.g. panel is active) */
  enabled: boolean;
  isMuted: boolean;
  onPlayStateChange: (playing: boolean) => void;
}

const YOUTUBE_API_SCRIPT_ID = 'youtube-iframe-api';
let youtubeApiPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise<void>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      resolve();
    };

    const existing = document.getElementById(YOUTUBE_API_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('error', () => reject(new Error('YouTube API 載入失敗')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = YOUTUBE_API_SCRIPT_ID;
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.addEventListener('error', () => {
      script.remove();
      youtubeApiPromise = null;
      reject(new Error('YouTube API 載入失敗'));
    }, { once: true });
    document.head.appendChild(script);
  });

  return youtubeApiPromise;
}

export function useYouTubePlayer(
  videoRef: RefObject<HTMLIFrameElement | null>,
  /** 換影片（iframe src 改變）時跟著換值，播放器會重新初始化 */
  videoKey: string | number,
  { enabled, isMuted, onPlayStateChange }: UseYouTubePlayerOptions,
) {
  const playerRef = useRef<YTPlayer | null>(null);
  // 播放器事件裡要讀「當下」的靜音狀態與 callback，但它們變了不該重建播放器
  const applyInitialMute = useEffectEvent((player: YTPlayer) => {
    if (isMuted) player.mute();
    else player.unMute();
  });
  const reportPlayState = useEffectEvent((playing: boolean) => onPlayStateChange(playing));

  /** (Re-)initialise the player whenever the video or enabled changes */
  useEffect(() => {
    if (!enabled || !videoRef.current) return;
    let cancelled = false;

    const init = () => {
      if (cancelled || !window.YT?.Player) return;
      try {
        playerRef.current?.destroy();
        playerRef.current = null;

        if (!videoRef.current) return;

        playerRef.current = new window.YT!.Player(videoRef.current, {
          events: {
            onReady(event) {
              try {
                event.target.playVideo();
                applyInitialMute(event.target);
              } catch { /* noop */ }
            },
            onStateChange(event) {
              const { PLAYING, PAUSED } = window.YT!.PlayerState;
              if (event.data === PLAYING) reportPlayState(true);
              else if (event.data === PAUSED) reportPlayState(false);
            },
          },
        });
      } catch { /* The iframe may have been removed while the API was initialising. */ }
    };

    void loadYouTubeApi().then(init).catch(() => {
      if (!cancelled) reportPlayState(false);
    });

    return () => {
      cancelled = true;
      try { playerRef.current?.destroy(); } catch { /* noop */ }
      playerRef.current = null;
    };
  }, [enabled, videoKey, videoRef]);

  const play = useCallback(() => {
    try { playerRef.current?.playVideo(); } catch { /* noop */ }
  }, []);

  const pause = useCallback(() => {
    try { playerRef.current?.pauseVideo(); } catch { /* noop */ }
  }, []);

  const mute = useCallback((val: boolean) => {
    try {
      if (val) playerRef.current?.mute();
      else playerRef.current?.unMute();
    } catch { /* noop */ }
  }, []);

  return { play, pause, mute, playerRef };
}
