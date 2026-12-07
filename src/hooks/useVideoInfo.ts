import { useState, useCallback } from 'react';
import { fetchVideoInfoByUrl, VideoInfo } from '../services/videoService';

interface VideoInfoState {
  data: VideoInfo | null;
  loading: boolean;
  error: string | null;
}

export function useVideoInfo() {
  const [state, setState] = useState<VideoInfoState>({
    data: null,
    loading: false,
    error: null,
  });

  const fetch = useCallback(async (url: string): Promise<{ data: VideoInfo | null; error: string | null }> => {
    setState({ data: null, loading: true, error: null });
    try {
      const data = await fetchVideoInfoByUrl(url);
      setState({ data, loading: false, error: null });
      return { data, error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load video info';
      setState({ data: null, loading: false, error: message });
      return { data: null, error: message };
    }
  }, []);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  return { ...state, fetch, reset };
}
