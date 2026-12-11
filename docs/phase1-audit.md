# QuickVid Phase 1 Audit Report
*Generated 2026-12-11*

---

## 1. Framework & Stack Identification

| Item | Finding |
|---|---|
| **Framework** | React Native 0.88.1, Expo SDK 58, New Architecture (Hermes/JSI) |
| **Build system** | Expo CNG — `android/` is generated and checked in; native edits must go through `app.json` + config plugins |
| **Navigation** | @react-navigation v7, manual stack/tab setup (not Expo Router, despite `expo-router` being an installed dependency) |
| **Icons** | Exclusively `@expo/vector-icons` Ionicons |
| **Theming** | Custom ThemeContext + AsyncStorage persistence |
| **Preferences** | AsyncStorage only (quality key: `@quickvid_default_quality`, Wi-Fi only: `@quickvid_wifi_only`, theme: `@quickvid_theme_mode`) |
| **Downloads** | YouTube: server-side job + poll + DownloadResumable save-to-device; Social: direct DownloadResumable |

---

## 2. Broken Icon Root Cause — Defect #1

**Symptom:** In release builds, icons on the History sort button, History trash button, Downloads sort button, the Downloads empty-state icon, and the FormatCard audio icon appear as stray characters ("ɞ", "e", "賊", a squiggle). These same icons render perfectly in development.

**Root cause:** `App.tsx` does not load any fonts before the first render. It calls no `useFonts()` or `Font.loadAsync()`. The `expo-font` plugin listed in `app.json` only registers the plugin — it does not auto-preload any fonts. In development the Expo bundler has the font available immediately. In a release APK, the JS bundle starts executing before the native font asset is available to the renderer. Components that use `Ionicons` render immediately using whatever font happens to be mapped at their glyph code points in the system font, producing garbled characters.

The vector-icon font **is** physically bundled in the APK (confirmed: `@expo/vector-icons` packages the font files and they appear in the build output). The problem is timing — the font asset is not registered with React Native's font system before the first JS paint.

**Fix required:**
```tsx
// App.tsx — add before first render
import * as Font from 'expo-font';
import { Ionicons } from '@expo/vector-icons';

const [fontsLoaded] = useFonts(Ionicons.font);
if (!fontsLoaded) return null;  // or show a minimal loading view
```
This must be wrapped with `SplashScreen.preventAutoHideAsync()` / `SplashScreen.hideAsync()` so the native splash stays visible during font load (adds ~50–100 ms, invisible to users).

---

## 3. Version Display Bug — Defect #2

**Symptom:** Settings shows "Version QuickVid" instead of "Version 1.0.0".

**Root cause:** `SettingsScreen.tsx` calls `useAppVersion()` which fetches `/app/version` from the server. The API response shape is `{ api: string, app: string, version: string }`. The field `app` contains the app **name** ("QuickVid"), while the actual version number is in the `version` field (e.g., "1.0.0"). The code reads `version?.app` which returns "QuickVid".

Additionally, relying on a server round-trip for the app version is fragile — if the network is unavailable the fallback shows "1.0.0" with no versionCode.

**Fix required:**
- Use `expo-constants` (`Constants.expoConfig?.version` and `Constants.expoConfig?.android?.versionCode`) to read the version directly from the build config — no network required, always accurate.
- Remove the `useAppVersion` call from SettingsScreen and AboutScreen (or keep it only for the API version line in AboutScreen where it makes sense).

---

## 4. All 14 Defects — Findings Summary

| # | Severity | Defect | File(s) | Root Cause |
|---|---|---|---|---|
| 1 | High | Broken icons in release | `App.tsx` | No `useFonts(Ionicons.font)` call before first render |
| 2 | High | "Version QuickVid" | `SettingsScreen.tsx`, `useAppConfig.ts` | `version?.app` reads app name, not version number |
| 3 | High | Timestamp overflow | `DownloadCard.tsx` | `formatDate()` → full locale datetime (e.g. "12/11/2026, 3:45:22 PM") too long for single-line status row |
| 4 | High | No progress % on in-progress cards | `DownloadCard.tsx` | `pct` is calculated but never shown as text; bar is hidden when `totalBytes === 0` |
| 5 | Medium | "0 views" shown | `VideoInfoCard.tsx` | Guard is `view_count != null` but not `view_count > 0` |
| 6 | Medium | Orange selection color | `FormatCard.tsx` | `accentColor = best ? '#F59E0B' : COLORS.primary` — Best Quality uses amber |
| 7 | Medium | Bottom nav visible on detail screens | `navigation/index.tsx` | Tab bar has no `tabBarStyle: { display: 'none' }` for pushed screens |
| 8 | Medium | Hero clipping | `HomeScreen.tsx` | `clapImg` fixed at 220×170 dp; `clapShadow` uses `left: '50%' as any` with no `overflow: hidden` on heroWrap |
| 9 | Medium | Settings header / status-bar overlap | `SettingsScreen.tsx` | SafeAreaView `edges={['top']}` is correct but `content` padding starts at 16 dp with no additional top inset buffer |
| 10 | Medium | Duplicate "Appearance" heading | `AppearanceScreen.tsx` | `pageTitleRow` with large heading exists alongside the navigator header |
| 11 | Medium | Inconsistent radio buttons | `GeneralSettingsScreen.tsx` | Only `checkmark-circle` shown when selected; no radio ring for unselected rows (AppearanceScreen has correct rings) |
| 12 | Low | Tab bar dividers + pink glow | `navigation/index.tsx` | `divider` Views between tabs; `borderColor: '#F4CCCF'` / `shadowColor: '#E30613'` |
| 13 | Low | Solid red icon circles in Settings | `SettingsScreen.tsx` | `iconCircle.backgroundColor = COLORS.primary` — solid red fill with white icon |
| 14 | Low | Paste button unlabeled | `HomeScreen.tsx` | `TouchableOpacity` with `Ionicons copy-outline` has no `accessibilityLabel` or visible text |

---

## 5. AndroidManifest & Permissions Audit

**Current permissions (main):**
```
ACCESS_MEDIA_LOCATION
INTERNET
READ_EXTERNAL_STORAGE (maxSdkVersion=32)
READ_MEDIA_AUDIO
READ_MEDIA_IMAGES
READ_MEDIA_VIDEO
READ_MEDIA_VISUAL_USER_SELECTED
VIBRATE
WRITE_EXTERNAL_STORAGE (maxSdkVersion=32)
```

**Findings:**

| Item | Finding | Risk |
|---|---|---|
| `WRITE_EXTERNAL_STORAGE` | Capped at maxSdkVersion=32. On API 33+ the app uses `READ_MEDIA_VIDEO` + `MediaLibrary.createAssetAsync()` which is correct. | Low — correctly bounded |
| `READ_EXTERNAL_STORAGE` | Capped at maxSdkVersion=32. Correct. | Low |
| `READ_MEDIA_AUDIO` | Present but no audio file reading in app code. Only video files are saved. | Medium — may confuse Data Safety form; consider removing if unused |
| `ACCESS_MEDIA_LOCATION` | From `expo-media-library` plugin (even though `isAccessMediaLocationEnabled: false` in app.json). The plugin still declares it. | Medium — unnecessary; set `isAccessMediaLocationEnabled: false` already in config, verify it removes this |
| `VIBRATE` | From expo-modules. No explicit vibration calls in app code. | Low |
| `READ_MEDIA_VISUAL_USER_SELECTED` | Android 14+ partial media access. Correct to include. | Fine |
| Foreground service | **No `FOREGROUND_SERVICE` permission or foreground service declaration.** Downloads run on the JS thread via DownloadResumable. If the app is backgrounded during a large download, Android may kill it. No Android 14 `foregroundServiceType` concern since there is no foreground service. | Medium — downloads can be interrupted; not a Play Store policy violation |
| `POST_NOTIFICATIONS` | **Not declared.** The app shows no push notifications, so this is correct. | Fine |
| Clipboard | `useClipboard` reads clipboard only on explicit user tap of the Paste button (`handlePaste`). No background clipboard monitoring. | Fine for Play Store |
| `android:requestLegacyExternalStorage="true"` | Still set in AndroidManifest. On API 33+ this is ignored; on 29–32 it opts in to legacy paths. Since the app uses MediaLibrary (MediaStore) this flag is redundant. | Low risk; harmless but unnecessary |

**No `MANAGE_EXTERNAL_STORAGE`** — good. No access to arbitrary file paths outside MediaLibrary.

---

## 6. Data & Privacy Audit (for Data Safety form)

| Category | Finding |
|---|---|
| **Data collected** | None sent to backend beyond the video URL the user deliberately enters |
| **Data shared** | Nothing. No analytics, no crash reporting, no ad SDKs |
| **Data retained** | Download history in AsyncStorage — local only, never transmitted |
| **Network calls** | POST to `quickvid.info/api/v1/video/info` (URL), POST to `quickvid.info/api/v1/download/prepare` (URL), GET poll for download status, GET for social stream files, GET for `/app/health`, `/app/version`, `/app/config` |
| **SDKs present** | expo-*, @react-navigation/*, axios, @react-native-async-storage, react-hook-form, zod — none have third-party data collection |
| **Data safety answers** | "Data is not collected", no data shared with third parties, no data encrypted (local AsyncStorage), users can delete via Clear History |

---

## 7. Play Store Policy Risks (Report Only — No Removals)

| Risk | Description | Severity |
|---|---|---|
| **Trademark use in UI** | Platform logos rendered via `PlatformIcon` component (platform badge on DownloadCard). These are Ionicons approximations, not official logos — lower risk. | Medium |
| **Platform names in strings** | "YouTube, Instagram, TikTok, Facebook" appear in disclaimer text, Privacy Policy, Terms of Service, About screen. This is disclosure, not advertising — generally permissible. | Low |
| **"Rate us" opens website** | `SettingsScreen` "Rate us" `Linking.openURL('https://quickvid.info')` opens the app website, **not** the Play Store listing. Play Store guidelines prefer `market://` or `https://play.google.com/store/apps/details?id=com.quickvid.app`. | Medium — fix recommended in Phase 2 |
| **Copyright/IP** | Downloading copyrighted content from YouTube, Instagram, TikTok, and Facebook may violate their Terms of Service and potentially YouTube's API ToS. The app includes clear user responsibility disclaimers, non-affiliation statements, and a copyright info screen — these are mitigating factors. | High — policy risk exists but is not unique to this app; existing disclaimers help |
| **Downloader category** | Google Play has historically removed apps that facilitate YouTube downloading. The app's disclaimer and "user is responsible" framing helps but does not guarantee approval. | High — recommend legal review before submission |
| **Privacy Policy subtitle** | Current subtitle "Your data is safe with us" (SettingsScreen) — overly promotional language. Phase 4 changes this to "How we handle your data". | Low |

---

## 8. Rate Us — Specific Finding

`SettingsScreen.tsx` line 92: `openUrl('https://quickvid.info')`

This should be:
```ts
openUrl('https://play.google.com/store/apps/details?id=com.quickvid.app')
```
or use `expo-store-review` for the in-app review prompt. The current code navigates to the marketing site, which does not let users leave a review.
