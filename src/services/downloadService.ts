import api from './api';
import { ENDPOINTS } from '../constants/api';

export type DownloadStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface PrepareDownloadResponse {
  success: boolean;
  data: {
    job_id: string;
    status: DownloadStatus;
    status_url: string;
    file_url?: string;
  };
}

export interface DownloadStatusResponse {
  success: boolean;
  data: {
    job_id: string;
    status: DownloadStatus;
    progress: number;
    video_title: string;
    thumbnail?: string;
    duration?: number;
    file_name?: string;
    file_size?: number;
    file_url?: string;
    expires_at?: string;
    error_message?: string;
  };
}

export async function prepareDownload(
  url: string,
  format?: string,
  quality?: string
): Promise<PrepareDownloadResponse['data']> {
  const body: Record<string, string> = { url };
  if (format) body.format = format;
  if (quality) body.quality = quality;
  const response = await api.post<PrepareDownloadResponse>(ENDPOINTS.DOWNLOAD_PREPARE, body);
  if (!response.data.success) {
    throw new Error('Failed to prepare download');
  }
  return response.data.data;
}

export async function fetchDownloadStatus(
  jobId: string
): Promise<DownloadStatusResponse['data']> {
  const response = await api.get<DownloadStatusResponse>(ENDPOINTS.DOWNLOAD_STATUS(jobId));
  if (!response.data.success) {
    throw new Error('Failed to fetch download status');
  }
  return response.data.data;
}

export function getFileDownloadUrl(jobId: string): string {
  const { EXPO_PUBLIC_API_BASE_URL } = process.env;
  const base = EXPO_PUBLIC_API_BASE_URL ?? 'https://quickvid.info/api/v1';
  return `${base}${ENDPOINTS.DOWNLOAD_FILE(jobId)}`;
}

/**
 * Returns the proxy-stream URL for a social media video.
 * The stream endpoint is a GET request that proxies the CDN video,
 * which expo-file-system.downloadAsync can consume directly.
 */
export function getSocialStreamUrl(
  platform: 'instagram' | 'tiktok' | 'facebook',
  videoUrl: string
): string {
  const { EXPO_PUBLIC_API_BASE_URL } = process.env;
  const base = (EXPO_PUBLIC_API_BASE_URL ?? 'https://quickvid.info/api/v1')
    .replace(/\/api\/v1\/?$/, '/api');
  return `${base}/${platform}/stream?url=${encodeURIComponent(videoUrl)}`;
}
