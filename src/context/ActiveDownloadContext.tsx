import React, { createContext, useCallback, useContext, useState } from 'react';

export interface ActiveDownloadProgress {
  bytesWritten: number;
  totalBytes: number;
  speedBps: number;
}

export interface ActiveDownloadState {
  historyId: string;
  jobId: string;
  platform: string;
  videoTitle: string;
  thumbnail?: string;
  phase: 'downloading' | 'paused';
  progress: ActiveDownloadProgress | null;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
}

interface ContextValue {
  active: ActiveDownloadState | null;
  register: (state: Omit<ActiveDownloadState, 'progress'>) => void;
  unregister: (historyId: string) => void;
  updateProgress: (historyId: string, progress: ActiveDownloadProgress | null) => void;
  updatePhase: (historyId: string, phase: 'downloading' | 'paused') => void;
}

const ActiveDownloadContext = createContext<ContextValue>({
  active: null,
  register: () => {},
  unregister: () => {},
  updateProgress: () => {},
  updatePhase: () => {},
});

export function ActiveDownloadProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<ActiveDownloadState | null>(null);

  const register = useCallback((state: Omit<ActiveDownloadState, 'progress'>) => {
    setActive({ ...state, progress: null });
  }, []);

  const unregister = useCallback((historyId: string) => {
    setActive((prev) => (prev?.historyId === historyId ? null : prev));
  }, []);

  const updateProgress = useCallback(
    (historyId: string, progress: ActiveDownloadProgress | null) => {
      setActive((prev) => (prev?.historyId === historyId ? { ...prev, progress } : prev));
    },
    []
  );

  const updatePhase = useCallback(
    (historyId: string, phase: 'downloading' | 'paused') => {
      setActive((prev) => (prev?.historyId === historyId ? { ...prev, phase } : prev));
    },
    []
  );

  return (
    <ActiveDownloadContext.Provider value={{ active, register, unregister, updateProgress, updatePhase }}>
      {children}
    </ActiveDownloadContext.Provider>
  );
}

export function useActiveDownload() {
  return useContext(ActiveDownloadContext);
}
