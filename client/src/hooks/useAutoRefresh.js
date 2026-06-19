import { useEffect, useRef, useCallback } from 'react';

export default function useAutoRefresh(fetchFn, intervalMs = 30000) {
  const intervalRef = useRef(null);
  const isVisibleRef = useRef(true);

  const start = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      if (isVisibleRef.current) fetchFn();
    }, intervalMs);
  }, [fetchFn, intervalMs]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      isVisibleRef.current = !document.hidden;
      if (document.hidden) {
        stop();
      } else {
        fetchFn();
        start();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    start();

    return () => {
      stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchFn, start, stop]);

  return { stop, restart: start };
}
