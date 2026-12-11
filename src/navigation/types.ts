import { VideoInfo } from '../services/videoService';

export type HomeStackParamList = {
  Home: undefined;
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
  GeneralSettings: undefined;
  Appearance: undefined;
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
  Downloads: undefined;
  History: undefined;
  Settings: undefined;
};
