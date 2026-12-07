import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface ActiveDownload {
  jobId: string;
  videoTitle: string;
  thumbnail?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  errorMessage?: string;
  startedAt: string;
}

type DownloadAction =
  | { type: 'ADD'; download: ActiveDownload }
  | { type: 'UPDATE'; jobId: string; patch: Partial<ActiveDownload> }
  | { type: 'REMOVE'; jobId: string };

interface DownloadState {
  downloads: Record<string, ActiveDownload>;
}

function reducer(state: DownloadState, action: DownloadAction): DownloadState {
  switch (action.type) {
    case 'ADD':
      return {
        downloads: { ...state.downloads, [action.download.jobId]: action.download },
      };
    case 'UPDATE': {
      const existing = state.downloads[action.jobId];
      if (!existing) return state;
      return {
        downloads: {
          ...state.downloads,
          [action.jobId]: { ...existing, ...action.patch },
        },
      };
    }
    case 'REMOVE': {
      const { [action.jobId]: _, ...rest } = state.downloads;
      return { downloads: rest };
    }
    default:
      return state;
  }
}

interface DownloadContextValue {
  downloads: Record<string, ActiveDownload>;
  addDownload: (download: ActiveDownload) => void;
  updateDownload: (jobId: string, patch: Partial<ActiveDownload>) => void;
  removeDownload: (jobId: string) => void;
  getDownload: (jobId: string) => ActiveDownload | undefined;
}

const DownloadContext = createContext<DownloadContextValue>({
  downloads: {},
  addDownload: () => {},
  updateDownload: () => {},
  removeDownload: () => {},
  getDownload: () => undefined,
});

export function DownloadProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { downloads: {} });

  const addDownload = (download: ActiveDownload) =>
    dispatch({ type: 'ADD', download });

  const updateDownload = (jobId: string, patch: Partial<ActiveDownload>) =>
    dispatch({ type: 'UPDATE', jobId, patch });

  const removeDownload = (jobId: string) =>
    dispatch({ type: 'REMOVE', jobId });

  const getDownload = (jobId: string) => state.downloads[jobId];

  return (
    <DownloadContext.Provider
      value={{ downloads: state.downloads, addDownload, updateDownload, removeDownload, getDownload }}
    >
      {children}
    </DownloadContext.Provider>
  );
}

export function useDownloadContext() {
  return useContext(DownloadContext);
}
