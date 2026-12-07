import api from './api';
import { ENDPOINTS } from '../constants/api';

export interface AppConfig {
  youtube_available: boolean;
  retry_after?: number;
  formats: string[];
  limits: {
    max_file_size?: number;
    max_duration?: number;
    [key: string]: unknown;
  };
}

export interface AppHealth {
  status: string;
  db: string;
  ts: string;
}

export interface AppVersion {
  api: string;
  app: string;
  version: string;
}

export async function fetchAppConfig(): Promise<AppConfig> {
  const response = await api.get<{ success: boolean; data: AppConfig }>(ENDPOINTS.APP_CONFIG);
  return response.data.data ?? response.data;
}

export async function fetchAppHealth(): Promise<AppHealth> {
  const response = await api.get<AppHealth | { success: boolean; data: AppHealth }>(
    ENDPOINTS.APP_HEALTH
  );
  // handle both shapes
  if ('data' in response.data && response.data.data) {
    return response.data.data as AppHealth;
  }
  return response.data as AppHealth;
}

export async function fetchAppVersion(): Promise<AppVersion> {
  const response = await api.get<AppVersion | { success: boolean; data: AppVersion }>(
    ENDPOINTS.APP_VERSION
  );
  if ('data' in response.data && response.data.data) {
    return response.data.data as AppVersion;
  }
  return response.data as AppVersion;
}
