import { useState, useCallback, useRef, useEffect } from 'react';
import {
  prepareDownload,
  fetchDownloadStatus,
  DownloadStatus,
} from '../services/downloadService';
import { POLL_INTERVAL_MS } from '../constants/api';

export interface DownloadJobState {
  jobId: string | null;
  status: DownloadStatus | null;
  progress: number;
  videoTitle: string;
  thumbnail?: string;
  fileName?: string;
  fileSize?: number;
  fileUrl?: string;
  errorMessage?: string;
  loading: boolean;
  error: string | null;
}

const initialState: DownloadJobState = {
  jobId: null,
  status: null,
  progress: 0,
  videoTitle: '',
  thumbnail: undefined,
  fileName: undefined,
  fileSize: undefined,
  fileUrl: undefined,
  errorMessage: undefined,
  loading: false,
  error: null,
};

export function useDownload() {
  const [state, setState] = useState<DownloadJobState>(initialState);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const startPolling = useCallback(
    (jobId: string) => {
      stopPolling();
      pollRef.current = setInterval(async () => {
        try {
          const statusData = await fetchDownloadStatus(jobId);
          setState((prev) => ({
            ...prev,
            status: statusData.status,
            progress: statusData.progress ?? prev.progress,
            videoTitle: statusData.video_title ?? prev.videoTitle,
            thumbnail: statusData.thumbnail ?? prev.thumbnail,
            fileName: statusData.file_name ?? prev.fileName,
            fileSize: statusData.file_size ?? prev.fileSize,
            fileUrl: statusData.file_url ?? prev.fileUrl,
            errorMessage: statusData.error_message ?? prev.errorMessage,
          }));
          if (statusData.status === 'completed' || statusData.status === 'failed') {
            stopPolling();
          }
        } catch (err) {
          // keep polling unless 5 consecutive failures — simple approach: just log
          console.warn('Poll error', err);
        }
      }, POLL_INTERVAL_MS);
    },
    [stopPolling]
  );

  const prepare = useCallback(
    async (url: string, format?: string, quality?: string) => {
      setState({ ...initialState, loading: true });
      try {
        const job = await prepareDownload(url, format, quality);
        setState((prev) => ({
          ...prev,
          jobId: job.job_id,
          status: job.status,
          loading: false,
          error: null,
        }));
        startPolling(job.job_id);
        return job.job_id;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Download preparation failed';
        setState({ ...initialState, loading: false, error: message });
        return null;
      }
    },
    [startPolling]
  );

  const reset = useCallback(() => {
    stopPolling();
    setState(initialState);
  }, [stopPolling]);

  return { ...state, prepare, reset, stopPolling };
}
