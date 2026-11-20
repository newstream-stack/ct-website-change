import { useCallback, useEffect, useEffectEvent, useState } from 'react';

export interface AsyncDataState<T> {
  data: T;
  error: Error | null;
  isLoading: boolean;
  reload: () => void;
}

interface SettledState<T> {
  /** 這筆結果是哪一次請求（key + reload 次數）的 */
  requestId: string | null;
  data: T;
  error: Error | null;
}

export function useAsyncData<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
  initialData: T,
): AsyncDataState<T> {
  const [reloadCount, setReloadCount] = useState(0);
  const requestId = `${key}#${reloadCount}`;
  const [settled, setSettled] = useState<SettledState<T>>({ requestId: null, data: initialData, error: null });
  // load 通常是每次 render 都新建的 inline 函式；只有 key 或 reload 才該觸發重抓
  const runLoad = useEffectEvent(load);

  useEffect(() => {
    const controller = new AbortController();

    runLoad(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSettled({ requestId, data, error: null });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setSettled((previous) => ({
            requestId,
            data: previous.data,
            error: error instanceof Error ? error : new Error('資料載入失敗'),
          }));
        }
      });

    return () => controller.abort();
  }, [requestId]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  // 還沒拿到「這次」請求的結果就是載入中；換 key 時沿用上一筆 data，避免畫面整個清空
  const isCurrent = settled.requestId === requestId;
  return {
    data: settled.data,
    error: isCurrent ? settled.error : null,
    isLoading: !isCurrent,
    reload,
  };
}
