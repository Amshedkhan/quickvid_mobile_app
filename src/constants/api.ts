export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://quickvid.info/api/v1';

// Web API base — social media endpoints live here (not under /api/v1)
export const WEB_API_BASE_URL = (() => {
  const base = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://quickvid.info/api/v1';
  return base.replace(/\/api\/v1\/?$/, '/api');
})();

export const API_TIMEOUT = Number(process.env.EXPO_PUBLIC_API_TIMEOUT ?? 30000);

export const ENDPOINTS = {
  VIDEO_INFO: '/video/info',
  DOWNLOAD_PREPARE: '/download/prepare',
  DOWNLOAD_STATUS: (jobId: string) => `/download/${jobId}/status`,
  DOWNLOAD_FILE: (jobId: string) => `/download/${jobId}/file`,
  APP_CONFIG: '/app/config',
  APP_HEALTH: '/app/health',
  APP_VERSION: '/app/version',
} as const;

export const SOCIAL_ENDPOINTS = {
  instagram: { info: '/instagram/info', stream: '/instagram/stream' },
  tiktok:    { info: '/tiktok/info',    stream: '/tiktok/stream'    },
  facebook:  { info: '/facebook/info',  stream: '/facebook/stream'  },
} as const;

export const POLL_INTERVAL_MS = 2000;
