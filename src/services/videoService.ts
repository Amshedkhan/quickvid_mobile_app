import axios from 'axios';
import api from './api';
import { ENDPOINTS, SOCIAL_ENDPOINTS, WEB_API_BASE_URL, API_TIMEOUT } from '../constants/api';
import { detectPlatform } from '../utils/urlHelpers';

export interface VideoFormat {
  format_id: string;
  quality: string;
  ext: string;
  filesize?: number;
  filesize_approx?: number;
  format_note?: string;
  width?: number;
  height?: number;
  fps?: number;
  vcodec?: string;
  acodec?: string;
  abr?: number;
  tbr?: number;
  url?: string;
}

export interface VideoInfo {
  video_id: string;
  title: string;
  thumbnail: string;
  duration: number;
  uploader: string;
  view_count: number;
  formats: VideoFormat[];
  description?: string;
  upload_date?: string;
  webpage_url?: string;
  /** Set for social media videos to identify the correct download/stream endpoint. */
  platform?: 'youtube' | 'instagram' | 'tiktok' | 'facebook';
}

export interface VideoInfoResponse {
  success: boolean;
  data: VideoInfo;
}

/** Fetch YouTube video info via mobile API v1. */
export async function fetchVideoInfo(url: string): Promise<VideoInfo> {
  const response = await api.post<VideoInfoResponse>(ENDPOINTS.VIDEO_INFO, { url });
  if (!response.data.success) {
    throw new Error('Failed to fetch video info');
  }
  return response.data.data;
}

const webApi = axios.create({
  baseURL: WEB_API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

/** Fetch Instagram, TikTok, or Facebook video info via web API. */
export async function fetchSocialVideoInfo(
  url: string,
  platform: 'instagram' | 'tiktok' | 'facebook'
): Promise<VideoInfo> {
  const endpoint = SOCIAL_ENDPOINTS[platform].info;
  const response = await webApi.post<{ success: boolean; data: Record<string, unknown>; message?: string }>(
    endpoint,
    { url }
  );
  if (!response.data.success) {
    // Propagate actual backend error message, stripped of internal prefixes
    const raw = response.data.message ?? `Failed to fetch ${platform} video info`;
    // Convert LOGIN_REQUIRED prefix to a user-friendly message
    const msg = raw.startsWith('LOGIN_REQUIRED:')
      ? `This ${platform} video requires authentication. Try a public video or contact support.`
      : raw;
    throw new Error(msg);
  }
  const d = response.data.data;
  return {
    video_id:   String(d.id ?? ''),
    title:      String(d.title ?? `${platform} Video`),
    thumbnail:  String(d.thumbnail ?? ''),
    duration:   Number(d.duration ?? 0),
    uploader:   String(d.uploader ?? 'Unknown'),
    view_count: 0,
    formats:    Array.isArray(d.formats) ? (d.formats as VideoFormat[]) : [],
    platform,
  };
}

/** Detect platform from URL and fetch video info from the right endpoint. */
export async function fetchVideoInfoByUrl(url: string): Promise<VideoInfo> {
  const platform = detectPlatform(url);
  if (platform === 'instagram' || platform === 'tiktok' || platform === 'facebook') {
    return fetchSocialVideoInfo(url, platform);
  }
  return fetchVideoInfo(url);
}
