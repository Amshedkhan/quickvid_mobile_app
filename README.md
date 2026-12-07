# QuickVid Mobile App

React Native + Expo + TypeScript mobile app for the QuickVid video downloader service.

## Requirements

- Node.js >= 22 (use `nvm use 22`)
- Expo CLI (`npm install -g expo-cli`) — optional, `npx` works too
- For iOS: macOS + Xcode, or Expo Go
- For Android: Android Studio, or Expo Go

## Setup

```bash
cd mobile-app
npm install --legacy-peer-deps
```

Create a `.env` file (already included):

```
EXPO_PUBLIC_API_BASE_URL=https://quickvid.info/api/v1
EXPO_PUBLIC_APP_NAME=QuickVid
EXPO_PUBLIC_API_TIMEOUT=30000
```

## Running

```bash
# Start the dev server (choose platform from menu)
npm start

# iOS simulator
npm run ios

# Android emulator
npm run android

# Web browser
npm run web
```

## Type Checking

```bash
npx tsc --noEmit
```

## Building (EAS)

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build for iOS (development)
eas build --platform ios --profile development

# Build for Android (development)
eas build --platform android --profile development

# Production builds
eas build --platform all --profile production
```

## Project Structure

```
src/
  components/
    common/         Reusable UI: Button, Card, Input, LoadingSkeleton, Toast, EmptyState, NetworkBanner
    download/       Download-specific: FormatCard, ProgressBar, DownloadCard
    video/          Video-specific: VideoThumbnail, VideoInfoCard, FormatSelector
  screens/
    SplashScreen    Boot animation, health check, auto-navigates to Home
    HomeScreen      URL input, platform cards, recent downloads
    VideoPreviewScreen  Video info + format selection
    DownloadProgressScreen  Live progress polling, save-to-device
    DownloadsScreen  Completed downloads tab
    HistoryScreen   Full download history with delete
    SettingsScreen  Theme toggle, API health/version, legal links
  navigation/
    index.tsx       Stack + bottom-tab navigator
    types.ts        TypeScript route param types
  services/
    api.ts          Axios instance with interceptors
    videoService.ts POST /video/info
    downloadService.ts POST /download/prepare, GET /download/:id/status
    historyService.ts AsyncStorage history CRUD
    appConfigService.ts GET /app/config|health|version
    authService.ts  Stub — returns unavailable (backend has no auth)
  hooks/            useVideoInfo, useDownload, useHistory, useAppConfig, useClipboard, useTheme
  context/          ThemeContext (light/dark/system), DownloadContext
  constants/        api.ts, colors.ts, platforms.ts
  theme/            react-native-paper light + dark themes
  utils/            validation.ts, formatters.ts, urlHelpers.ts
```

## API Endpoints Used

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/v1/video/info` | Fetch video metadata + available formats |
| POST | `/api/v1/download/prepare` | Queue a download job |
| GET | `/api/v1/download/:id/status` | Poll job progress |
| GET | `/api/v1/download/:id/file` | Stream completed file |
| GET | `/api/v1/app/config` | App config + available formats |
| GET | `/api/v1/app/health` | Server health check |
| GET | `/api/v1/app/version` | API + app version info |

## Adding Support for Facebook, Instagram, or TikTok

When the backend adds support for a new platform:

1. Open `src/constants/platforms.ts`
2. Find the platform object (Facebook, Instagram, or TikTok)
3. Set `enabled: true` and `comingSoon: false`
4. If the platform requires a different API endpoint or body shape, add a service file in `src/services/` (e.g. `facebookService.ts`)

That is all — the HomeScreen already renders all PLATFORMS entries and the UI adapts automatically.

## Design Tokens

| Token | Value |
|-------|-------|
| Primary | `#6C63FF` (deep indigo) |
| Secondary | `#3B82F6` (blue) |
| Success | `#22C55E` |
| Error | `#EF4444` |
| Card border radius | 16px |

## Environment Variables

All Expo public env vars must be prefixed with `EXPO_PUBLIC_` to be exposed to the client bundle.

| Variable | Default |
|----------|---------|
| `EXPO_PUBLIC_API_BASE_URL` | `https://quickvid.info/api/v1` |
| `EXPO_PUBLIC_APP_NAME` | `QuickVid` |
| `EXPO_PUBLIC_API_TIMEOUT` | `30000` |
# quickvid_mobile_app
