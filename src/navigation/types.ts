import { VideoInfo } from '../services/videoService';

export type HomeStackParamList = {
  Home: undefined;
  PlatformDownload: { platformId: 'instagram' | 'tiktok' | 'facebook' };
  VideoPreview: { videoInfo: VideoInfo; url: string; platform?: string };
  DownloadProgress: {
    jobId?: string;
    videoTitle: string;
    thumbnail?: string;
    platform?: string;
    sourceUrl?: string;
    socialStreamUrl?: string;
    socialFileName?: string;
  };
};

export type SettingsStackParamList = {
  SettingsMain: undefined;
  PrivacyPolicy: undefined;
  TermsOfService: undefined;
  CopyrightInfo: undefined;
  About: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  MainTabs: undefined;
};

export type BottomTabParamList = {
  HomeTab: undefined;
  Downloads: { filterPlatform?: string } | undefined;
  History: { filterPlatform?: string } | undefined;
  Settings: undefined;
};
