# QuickVid Feature Inventory
*Phase 1 — Generated 2026-12-11*

---

## Framework & Architecture

| Item | Detail |
|---|---|
| Framework | React Native 0.88.1 / Expo SDK 58 |
| New Architecture | Enabled (Hermes, JSI) |
| Navigation | @react-navigation/native-stack + @react-navigation/bottom-tabs (NOT Expo Router, despite expo-router being installed) |
| Theming | Custom ThemeContext (`src/context/ThemeContext.tsx`), 3 modes: system/light/dark, persisted in AsyncStorage `@quickvid_theme_mode` |
| Icons | @expo/vector-icons — Ionicons set only |
| State | React Context (ThemeContext, ActiveDownloadContext, DownloadContext) |
| Persistence | AsyncStorage for history, theme, quality pref, Wi-Fi only pref |
| Download engine | expo-file-system DownloadResumable (social) + server-side processing + file download (YouTube) |

---

## Navigation Tree

```
RootStack
├── Splash                    SplashScreen.tsx
└── MainTabs (BottomTabs)
    ├── HomeTab (HomeStack)
    │   ├── Home              HomeScreen.tsx
    │   ├── VideoPreview      VideoPreviewScreen.tsx  ("Choose Quality")
    │   └── DownloadProgress  DownloadProgressScreen.tsx
    ├── History               HistoryScreen.tsx
    ├── Downloads             DownloadsScreen.tsx
    └── Settings (SettingsStack)
        ├── SettingsMain      SettingsScreen.tsx
        ├── GeneralSettings   GeneralSettingsScreen.tsx
        ├── Appearance        AppearanceScreen.tsx
        ├── PrivacyPolicy     PrivacyPolicyScreen.tsx
        ├── TermsOfService    TermsOfServiceScreen.tsx
        ├── CopyrightInfo     CopyrightInfoScreen.tsx
        └── About             AboutScreen.tsx
```

---

## Screen-by-Screen Inventory

### Bottom Tab Bar
*File: `src/navigation/index.tsx` — `CustomTabBar`*

| Control | Handler | Notes |
|---|---|---|
| Home tab | `navigation.navigate('HomeTab')` | Ionicons `home` / `home-outline` |
| History tab | `navigation.navigate('History')` | Ionicons `time` / `time-outline` |
| Downloads tab | `navigation.navigate('Downloads')` | Ionicons `cloud-download` / `cloud-download-outline` |
| Settings tab | `navigation.navigate('Settings')` | Ionicons `settings` / `settings-outline` |
| Active indicator | — | Bottom bar 44 dp wide, `#E30613` |
| Tab dividers | — | 1 dp vertical, `#F4CCCF` light / `colors.border` dark — **defect #12** |

---

### SplashScreen
*File: `src/screens/SplashScreen.tsx`*

| Control | Handler |
|---|---|
| (Automatic) | Auto-navigates to MainTabs after 2800 ms |
| Background | Animated logo spring-in + text fade |
| Health ping | `fetchAppHealth()` — fires-and-forgets on mount |

---

### HomeScreen
*File: `src/screens/HomeScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| QuickVid logo | — | `QuickVidLogo` component, 54 dp |
| "QuickVid" wordmark | — | Display text |
| Settings gear button | `navigation.getParent()?.navigate('Settings')` | Ionicons `settings-outline`; no `accessibilityLabel` — **defect #14** |
| URL TextInput | `handleUrlChange` | `keyboardType="url"`, `returnKeyType="go"` |
| Clear URL (×) | Clears input + resets video info | Shows only when `url.length > 0` |
| Paste button | `handlePaste` via `useClipboard` | Ionicons `copy-outline`; no label — **defect #14** |
| Get Download Options (CTA) | `handleGetOptions` → `fetchVideoInfo` → navigate to VideoPreview | Full-width red pill; shows `ActivityIndicator` while loading |
| "Automatic link detection" badge | — | Display only |
| Recent Activity list | `DownloadCard` per item | Shows last 5 history items |
| "See all" link | `navigation.getParent()?.navigate('History')` | Only shown when history non-empty |
| Legal notice | — | Static text |
| Pull-to-refresh | `loadHistory()` | RefreshControl |

---

### VideoPreviewScreen ("Choose Quality")
*File: `src/screens/VideoPreviewScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| Back (header) | `navigation.goBack()` | Native stack header |
| "Choose Quality" header title | — | Set in navigation options |
| VideoInfoCard | — | Thumbnail, title, uploader, view count |
| FormatSelector / FormatCard list | `setSelectedFormat` | Shows `__best__` + all available formats |
| Best Quality card | Selects `__best__` | Amber (`#F59E0B`) accent — **defect #6** |
| Each format card (video) | Selects format | Red (`COLORS.primary`) accent — correct |
| Each format card (audio M4A/MP3) | Selects format | Ionicons `musical-notes-outline` |
| Start Download button | `handleStartDownload` → `prepareDownload` / `handleSocialDownload` | Full-width; loading spinner |
| Selected format summary | — | Footer text above button |
| Rights notice | — | Static text in footer |
| Toast | Shows on API error | |

---

### DownloadProgressScreen
*File: `src/screens/DownloadProgressScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| Back (header) | Native header | |
| Thumbnail | — | `Image` or placeholder |
| Video title | — | 3-line clamp |
| Status dot + label | — | pending/processing/completed/failed |
| ProgressBar (YouTube) | — | Animated; server-polled progress |
| Cancel (while pending/processing) | Stops poll, adds cancelled history entry, `navigation.goBack()` | |
| Save to Device button | `handleSaveToDevice` | YouTube only; shown when status=completed |
| Pause (save-to-device) | `handlePauseSaving` | While saving |
| Resume (save-to-device) | `handleResumeSaving` | While paused |
| Cancel (save-to-device) | `handleCancelSaving` | Cleans up partial file |
| Progress bar + bytes + % + speed (social) | Live via `ActiveDownloadContext` + `DownloadResumable` callback | |
| Pause (social) | `handlePauseSocial` | |
| Resume (social) | `handleResumeSocial` | |
| Cancel (social) | `handleCancelSocial` | Confirms if progress > 0 |
| Download Another | `navigation.popToTop()` | After completion |
| Go Back | `navigation.goBack()` | On failure |

---

### HistoryScreen
*File: `src/screens/HistoryScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| "History" title + item count | — | With red accent bar |
| Sort button (↑↓) | `toggleSort` → 'newest'/'oldest' | Ionicons `arrow-down-outline` / `arrow-up-outline`; **icon renders correctly** |
| Clear/Trash button | `handleClear` → `Alert.alert` → `clear()` | Ionicons `trash-outline`; shown only when `items.length > 0`; **icon renders correctly** |
| Search TextInput | `setSearch` | |
| Clear search (×) | `setSearch('')` | |
| Filter chips | `setActiveFilter` | All, Completed, In Progress, Failed, Cancelled (chips hide when count=0) |
| DownloadCard per item | — | see DownloadCard below |
| ⋮ overflow (active item) | `Alert.alert('Download Options')` with Pause/Resume + Cancel | |
| ⋮ overflow / trash (completed, has assetId) | `Alert.alert('Remove Download')` with Remove from History + Delete from Device | |
| ⋮ overflow / trash (no assetId) | `Alert.alert('Remove')` with Remove | |
| Pull-to-refresh | `load()` | |
| Empty state | `EmptyState` component | |
| Toast | Removal / cleared confirmation | |

---

### DownloadsScreen
*File: `src/screens/DownloadsScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| "Downloads" title + completed/active count | — | With red accent bar |
| Sort button (↑↓) | `toggleSort` | Ionicons `arrow-down-outline` / `arrow-up-outline`; `accessibilityLabel="Sort downloads"` |
| Search TextInput | `setSearch` | Searches completed items only |
| Clear search (×) | `setSearch('')` | |
| Active Downloads section | `DownloadCard` per item | Shows downloading/paused items |
| Completed section | `DownloadCard` per item | Filtered + sorted |
| Pull-to-refresh | `load()` | |
| Empty state | `EmptyState` with `archive-outline` icon | |
| Toast | Removal confirmation | |

---

### SettingsScreen
*File: `src/screens/SettingsScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| "Settings" page title | — | With red accent bar |
| App card (logo + name + version) | — | `Version {appVersion}` from API — **defect #2** |
| General Settings row | `navigation.navigate('GeneralSettings')` | Icon: `settings-outline`; solid red circle bg — **defect #13** |
| Appearance row | `navigation.navigate('Appearance')` | Icon: `sunny-outline`; shows current theme mode |
| Privacy Policy row | `navigation.navigate('PrivacyPolicy')` | Icon: `shield-checkmark-outline`; subtitle: "Your data is safe with us" — **Phase 4 wording** |
| Terms of Service row | `navigation.navigate('TermsOfService')` | Icon: `document-text-outline` |
| About QuickVid row | `navigation.navigate('About')` | Icon: `information-circle-outline` |
| "Rate us" card | `Linking.openURL('https://quickvid.info')` | Opens website, NOT Play listing — **policy risk** |
| Legal notice | — | Static text |

---

### GeneralSettingsScreen
*File: `src/screens/GeneralSettingsScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| (Header "General Settings") | — | Stack navigator header |
| Best Quality option | `saveQuality('best')` → AsyncStorage `@quickvid_default_quality` | Shows `checkmark-circle` only when selected; no radio ring when unselected — **defect #11** |
| HD (720p) option | `saveQuality('hd')` | Same radio issue |
| SD (480p) option | `saveQuality('sd')` | Same radio issue |
| Wi-Fi Only switch | `saveWifiOnly(val)` → AsyncStorage `@quickvid_wifi_only` | Switch component |
| Clear Cache button | `handleClearCache` → `Alert.alert` → delete .mp4/.webm/.m4a from cacheDirectory | Ionicons `trash-outline`; solid red circle bg |
| Info notice | — | Static text |

---

### AppearanceScreen
*File: `src/screens/AppearanceScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| In-page "Appearance" heading | — | Duplicate of stack header — **defect #10** |
| (Stack header "Appearance") | — | Set in navigation options |
| System option | `setThemeMode('system')` | Icon: `phone-portrait-outline`; has radio ring for unselected |
| Light option | `setThemeMode('light')` | Icon: `sunny-outline` |
| Dark option | `setThemeMode('dark')` | Icon: `moon-outline` |
| Info note | — | Static text |

---

### DownloadCard (shared component)
*File: `src/components/download/DownloadCard.tsx`*

| Control | Handler | Notes |
|---|---|---|
| Thumbnail image | — | 112×74 dp with play overlay |
| Platform badge | — | Colored circle with PlatformIcon |
| Video title | — | 1-line, truncated |
| Meta line (format · size) | — | |
| Progress bar | — | Shows only when `isActive && totalBytes > 0` — **defect #4** (bar missing when totalBytes=0) |
| Speed text | — | Shows live speed from ActiveDownloadContext |
| Status icon + label | — | Different per status |
| Timestamp (date) | — | `formatDate` → full locale datetime string — **defect #3** |
| ⋮ menu (active) | `handleMenuPress` → Alert | Pause/Resume + Cancel |
| Trash icon (inactive) | Alert → Remove from History / Delete from Device | |

---

### FormatCard (shared component)
*File: `src/components/download/FormatCard.tsx`*

| Control | Handler | Notes |
|---|---|---|
| Format label | — | "Best Quality", "MP4 1080p", "Audio M4A", etc. |
| Format meta | — | Resolution, fps, file size |
| Icon box | — | Star for Best, `musical-notes-outline` for audio, `videocam-outline` for video |
| Selection indicator | — | `checkmark-circle` when selected, `radio-button-off` when not |
| Accent color | — | Amber `#F59E0B` for Best Quality, red `COLORS.primary` for others — **defect #6** |

---

### EmptyState (shared component)
*File: `src/components/common/EmptyState.tsx`*

| Control | Handler | Notes |
|---|---|---|
| Icon (Ionicons) | — | 64 dp, `colors.textMuted` |
| Title text | — | |
| Description text | — | Optional |
| Action button | `onAction` | Optional |

---

### VideoInfoCard (shared component)
*File: `src/components/video/VideoInfoCard.tsx`*

| Control | Handler | Notes |
|---|---|---|
| Thumbnail | — | Full-width, 210 dp height |
| Duration badge | — | Via VideoThumbnail |
| Title | — | |
| Uploader | — | With `person-outline` icon |
| View count | — | Shown only when `info.view_count != null`; shows "0 views" when count=0 — **defect #5** |

---

### AboutScreen
*File: `src/screens/AboutScreen.tsx`*

| Control | Handler | Notes |
|---|---|---|
| Logo + name + tagline + version badge | — | |
| About description card | — | |
| Features list card | — | 6 features |
| Disclaimer card | — | Full non-affiliation text |
| Website link | `Linking.openURL('https://quickvid.info')` | |
| Privacy Policy link | `Linking.openURL('https://quickvid.info/privacy')` | |
| Terms of Service link | `Linking.openURL('https://quickvid.info/terms')` | |

---

### PrivacyPolicyScreen / TermsOfServiceScreen / CopyrightInfoScreen
*Files: `src/screens/{Privacy,Terms,Copyright}*.tsx`*

All are static scrollable content screens with no interactive controls except external links in CopyrightInfoScreen.

---

## Dialogs (Alert-based)

| Dialog | Location | Actions |
|---|---|---|
| Clear History | HistoryScreen `handleClear` | Cancel · Clear (destructive) |
| Remove (no asset) | DownloadCard | Cancel · Remove (destructive) |
| Remove Download (has asset) | DownloadCard | Cancel · Remove from History · Delete from Device (destructive) |
| Download Options (active) | DownloadCard | Pause or Resume · Cancel (destructive) · Dismiss |
| Cancel Social Download (with progress) | DownloadProgressScreen | Keep Downloading · Cancel Download (destructive) |
| Clear Cache | GeneralSettingsScreen | Cancel · Clear Cache (destructive) |

---

## Controls NOT in Screenshots (extra screens)

| Screen | Key Controls |
|---|---|
| DownloadProgressScreen | Pause/Resume/Cancel for both YouTube-save and social-stream phases |
| AboutScreen | Feature list, links to website/privacy/ToS |
| PrivacyPolicyScreen | Static sections |
| TermsOfServiceScreen | Static sections |
| CopyrightInfoScreen | Sections + quickvid.info link |

---

## Unknown top-right actions — resolved

The screenshots show two unlabeled icon buttons on History and Downloads whose icons are broken in release builds.

**History top-right (left button)**: Sort — `toggleSort()` swaps `newest` ↔ `oldest`. Icon: `arrow-down-outline` / `arrow-up-outline` (Ionicons).

**History top-right (right button)**: Clear all / trash — `handleClear()` opens an `Alert.alert` to confirm clearing history. Icon: `trash-outline` (Ionicons). Hidden when history is empty.

**Downloads top-right**: Sort only — `toggleSort()`. Icon: `arrow-down-outline` / `arrow-up-outline`. Has `accessibilityLabel="Sort downloads"`.

These icons render fine in development but fail in release builds due to the font-loading issue (defect #1).
