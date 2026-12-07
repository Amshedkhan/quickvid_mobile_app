import AsyncStorage from '@react-native-async-storage/async-storage';

export type HistoryPlatform = 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'unknown';
export type HistoryStatus = 'downloading' | 'paused' | 'completed' | 'failed' | 'cancelled';

export interface HistoryItem {
  id: string;
  jobId: string;
  videoTitle: string;
  thumbnail?: string;
  url: string;
  sourceUrl?: string;
  format: string;
  quality?: string;
  fileSize?: number;
  fileName?: string;
  status: HistoryStatus;
  downloadedAt: string;
  completedAt?: string;
  duration?: number;
  platform?: HistoryPlatform;
  downloadedBytes?: number;
  totalBytes?: number;
  assetId?: string;
}

const STORAGE_KEY = '@quickvid_download_history';
const MAX_HISTORY = 200;

async function readHistory(): Promise<HistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryItem[];
  } catch {
    return [];
  }
}

async function writeHistory(items: HistoryItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export async function addHistoryItem(item: HistoryItem): Promise<void> {
  const history = await readHistory();
  const filtered = history.filter((h) => h.jobId !== item.jobId);
  const updated = [item, ...filtered].slice(0, MAX_HISTORY);
  await writeHistory(updated);
}

export async function updateHistoryItem(id: string, patch: Partial<HistoryItem>): Promise<void> {
  const history = await readHistory();
  const updated = history.map((h) => (h.id === id ? { ...h, ...patch } : h));
  await writeHistory(updated);
}

export async function getHistory(): Promise<HistoryItem[]> {
  return readHistory();
}

export async function getHistoryByPlatform(platform: HistoryPlatform): Promise<HistoryItem[]> {
  const all = await readHistory();
  return all.filter((h) => h.platform === platform);
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export async function removeHistoryItem(id: string): Promise<void> {
  const history = await readHistory();
  await writeHistory(history.filter((h) => h.id !== id));
}
