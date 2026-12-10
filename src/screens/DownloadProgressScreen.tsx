import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library/legacy';
import { HomeStackParamList } from '../navigation/types';
import { useTheme } from '../hooks/useTheme';
import { COLORS } from '../constants/colors';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/download/ProgressBar';
import { Toast } from '../components/common/Toast';
import { fetchDownloadStatus, DownloadStatus } from '../services/downloadService';
import { addHistoryItem, updateHistoryItem } from '../services/historyService';
import { useActiveDownload } from '../context/ActiveDownloadContext';
import { formatFileSize, truncate } from '../utils/formatters';
import { POLL_INTERVAL_MS } from '../constants/api';

type Props = NativeStackScreenProps<HomeStackParamList, 'DownloadProgress'>;

const STATUS_LABEL: Record<DownloadStatus, string> = {
  pending: 'Waiting in queue...',
  processing: 'Processing video...',
  completed: 'Download ready!',
  failed: 'Download failed',
};

const STATUS_COLOR: Record<DownloadStatus, string> = {
  pending: COLORS.warning,
  processing: COLORS.secondary,
  completed: COLORS.success,
  failed: COLORS.error,
};

type SocialPhase = 'downloading' | 'paused' | 'done' | 'failed';

interface SaveProgress {
  bytesWritten: number;
  totalBytes: number;
  speedBps: number;
}

function formatSpeed(bps: number): string {
  if (bps >= 1024 * 1024) return `${(bps / (1024 * 1024)).toFixed(1)} MB/s`;
  if (bps >= 1024) return `${(bps / 1024).toFixed(0)} KB/s`;
  return `${bps.toFixed(0)} B/s`;
}

function formatEta(bytesRemaining: number, speedBps: number): string {
  if (speedBps <= 0) return '--';
  const seconds = bytesRemaining / speedBps;
  if (seconds < 60) return `${Math.ceil(seconds)}s left`;
  return `${Math.ceil(seconds / 60)}m left`;
}

export function DownloadProgressScreen({ navigation, route }: Props) {
  const { jobId, videoTitle, thumbnail, platform, sourceUrl, socialStreamUrl, socialFileName } =
    route.params;
  const isSocial = !!socialStreamUrl;
  const { colors } = useTheme();
  const { register, unregister, updateProgress, updatePhase } = useActiveDownload();

  // Stable ID for this social download's history record — generated once at mount.
  // isSocial is derived from route params and never changes after mount.
  const historyId = useMemo(
    // eslint-disable-next-line react-hooks/purity
    () => (isSocial ? `social_${Date.now()}_${Math.random().toString(36).slice(2, 8)}` : ''),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const historyIdRef = useRef(historyId);

  // Becomes true when download reaches a terminal state (done/failed/cancelled)
  const terminalRef = useRef(false);

  // ── YouTube state ──────────────────────────────────────────────
  const [status, setStatus] = useState<DownloadStatus>('pending');
  const [progress, setProgress] = useState(0);
  const [title, setTitle] = useState(videoTitle);
  const [thumb, setThumb] = useState(thumbnail);
  const [fileName, setFileName] = useState<string | undefined>();
  const [fileSize, setFileSize] = useState<number | undefined>();
  const [fileUrl, setFileUrl] = useState<string | undefined>();
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [savePaused, setSavePaused] = useState(false);
  const [saved, setSaved] = useState(false);
  const [historyAdded, setHistoryAdded] = useState(false);

  // ── Social state ───────────────────────────────────────────────
  const [socialPhase, setSocialPhase] = useState<SocialPhase>('downloading');
  const [socialError, setSocialError] = useState('');

  // ── Shared progress state ──────────────────────────────────────
  const [saveProgress, setSaveProgress] = useState<SaveProgress | null>(null);

  // ── Refs ───────────────────────────────────────────────────────
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastBytesRef = useRef(0);
  const lastTimeRef = useRef(0);
  const [progressAnim] = useState(() => new Animated.Value(0));
  const downloadResumableRef = useRef<FileSystem.DownloadResumable | null>(null);
  const socialPauseStateRef = useRef<any>(null);
  // Set BEFORE pauseAsync() so downloadAsync() can't slip past the guard
  const socialPausedRef = useRef(false);
  const savePauseStateRef = useRef<any>(null);
  const savePausedRef = useRef(false);
  // YouTube history entry ID — only set once user clicks "Save to Device"
  const youtubeHistoryIdRef = useRef<string | null>(null);
  // True once YouTube save reaches a terminal state (completed/failed/cancelled)
  const youtubeTerminalRef = useRef(false);

  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: 'error' | 'info' | 'success' | 'warning';
  }>({ visible: false, message: '', type: 'info' });

  const showToast = (message: string, type: 'error' | 'info' | 'success' | 'warning' = 'info') =>
    setToast({ visible: true, message, type });

  // ── Progress bar animation ─────────────────────────────────────
  useEffect(() => {
    if (saveProgress && saveProgress.totalBytes > 0) {
      const pct = saveProgress.bytesWritten / saveProgress.totalBytes;
      Animated.timing(progressAnim, {
        toValue: pct,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [saveProgress]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Progress callback factory ──────────────────────────────────
  const makeProgressCb = () =>
    ({
      totalBytesWritten,
      totalBytesExpectedToWrite,
    }: {
      totalBytesWritten: number;
      totalBytesExpectedToWrite: number;
    }) => {
      const now = Date.now();
      const timeDelta = (now - lastTimeRef.current) / 1000;
      const delta = totalBytesWritten - lastBytesRef.current;
      const speed = timeDelta > 0 ? delta / timeDelta : 0;
      lastBytesRef.current = totalBytesWritten;
      lastTimeRef.current = now;
      const prog = {
        bytesWritten: totalBytesWritten,
        totalBytes: totalBytesExpectedToWrite,
        speedBps: speed,
      };
      setSaveProgress(prog);
      if (isSocial) updateProgress(historyIdRef.current, prog);
      else if (youtubeHistoryIdRef.current) updateProgress(youtubeHistoryIdRef.current, prog);
    };

  // ── Social: history helpers ────────────────────────────────────
  const writeSocialHistoryStart = async () => {
    const hid = historyIdRef.current;
    await addHistoryItem({
      id: hid,
      jobId: hid,
      videoTitle,
      thumbnail,
      url: sourceUrl ?? socialStreamUrl ?? '',
      sourceUrl,
      format: socialFileName?.split('.').pop() ?? 'mp4',
      status: 'downloading',
      downloadedAt: new Date().toISOString(),
      platform: (platform as any) ?? 'unknown',
    }).catch(() => {});
  };

  const updateSocialHistory = (patch: Parameters<typeof updateHistoryItem>[1]) =>
    updateHistoryItem(historyIdRef.current, patch).catch(() => {});

  // YouTube history helper — no-ops silently if no entry has been written yet
  const updateYoutubeHistory = (patch: Parameters<typeof updateHistoryItem>[1]) => {
    if (!youtubeHistoryIdRef.current) return Promise.resolve();
    return updateHistoryItem(youtubeHistoryIdRef.current, patch).catch(() => {});
  };

  // ── Social: shared completion after any download segment ───────
  const finalizeSocialDownload = async (resultUri: string) => {
    const hid = historyIdRef.current;
    terminalRef.current = true;
    const finalBytes = lastBytesRef.current || undefined;
    setSaveProgress(null);
    updateProgress(hid, null);

    let assetId: string | undefined;
    try {
      const asset = await MediaLibrary.createAssetAsync(resultUri);
      assetId = asset.id;
    } catch {}
    await FileSystem.deleteAsync(resultUri, { idempotent: true });

    await updateSocialHistory({
      status: 'completed',
      fileSize: finalBytes,
      downloadedBytes: finalBytes,
      completedAt: new Date().toISOString(),
      assetId,
    });

    unregister(hid);
    setSocialPhase('done');
  };

  // ── Social: pause ──────────────────────────────────────────────
  const handlePauseSocial = async () => {
    if (!downloadResumableRef.current) return;
    // Set flag BEFORE the await — pauseAsync() internally cancels the native
    // download task, which causes downloadAsync() to resolve concurrently.
    // If we set the flag after, downloadAsync() may resolve first (with the
    // partial file URI) while the flag is still false → false completion.
    socialPausedRef.current = true;
    try {
      const state = await downloadResumableRef.current.pauseAsync();
      socialPauseStateRef.current = state;
      downloadResumableRef.current = null;
      await updateSocialHistory({
        status: 'paused',
        downloadedBytes: lastBytesRef.current || undefined,
        totalBytes: saveProgress?.totalBytes || undefined,
      });
      updatePhase(historyIdRef.current, 'paused');
      setSocialPhase('paused');
    } catch {
      socialPausedRef.current = false;
      showToast('Could not pause download', 'warning');
    }
  };

  // ── Social: resume (creates new DR from saved pause state) ─────
  const handleResumeSocial = async () => {
    const state = socialPauseStateRef.current;
    if (!state) return;

    socialPauseStateRef.current = null;
    socialPausedRef.current = false;
    await updateSocialHistory({ status: 'downloading' });
    updatePhase(historyIdRef.current, 'downloading');
    setSocialPhase('downloading');
    lastBytesRef.current = saveProgress?.bytesWritten ?? 0;
    lastTimeRef.current = Date.now();

    const dr = FileSystem.createDownloadResumable(
      state.url,
      state.fileUri,
      state.options ?? {},
      makeProgressCb(),
      state.resumeData
    );
    downloadResumableRef.current = dr;

    try {
      const result = await dr.downloadAsync();
      downloadResumableRef.current = null;

      if (socialPausedRef.current) return;

      if (!result?.uri) {
        await updateSocialHistory({ status: 'failed' });
        terminalRef.current = true;
        unregister(historyIdRef.current);
        setSocialError('Download failed on resume');
        setSocialPhase('failed');
        return;
      }

      await finalizeSocialDownload(result.uri);
    } catch (err) {
      downloadResumableRef.current = null;
      if (socialPausedRef.current) return;
      await updateSocialHistory({ status: 'failed' });
      terminalRef.current = true;
      unregister(historyIdRef.current);
      setSocialError(err instanceof Error ? err.message : 'Download failed');
      setSocialPhase('failed');
    }
  };

  // ── Social: cancel ─────────────────────────────────────────────
  const confirmCancelSocial = async () => {
    terminalRef.current = true;
    socialPausedRef.current = true;
    if (downloadResumableRef.current) {
      try { await downloadResumableRef.current.cancelAsync(); } catch {}
      downloadResumableRef.current = null;
    }
    await updateSocialHistory({ status: 'cancelled' });
    unregister(historyIdRef.current);
    const fileUri =
      socialPauseStateRef.current?.fileUri ??
      (socialFileName ? `${FileSystem.cacheDirectory ?? ''}${socialFileName}` : null);
    if (fileUri) FileSystem.deleteAsync(fileUri, { idempotent: true }).catch(() => {});
    navigation.goBack();
  };

  const handleCancelSocial = () => {
    const hasProgress = !!(saveProgress && saveProgress.bytesWritten > 0);
    if (hasProgress || socialPhase === 'paused') {
      Alert.alert(
        'Cancel Download',
        'Your download progress will be lost. Cancel anyway?',
        [
          { text: 'Keep Downloading', style: 'cancel' },
          { text: 'Cancel Download', style: 'destructive', onPress: confirmCancelSocial },
        ]
      );
    } else {
      confirmCancelSocial();
    }
  };

  // ── Social: main download entry point ─────────────────────────
  const runSocialDownload = async () => {
    try {
      const { status: permStatus } = await MediaLibrary.requestPermissionsAsync();
      if (permStatus !== 'granted') {
        setSocialError('Storage permission is required to save videos');
        setSocialPhase('failed');
        terminalRef.current = true;
        return;
      }

      await writeSocialHistoryStart();

      const hid = historyIdRef.current;
      register({
        historyId: hid,
        jobId: hid,
        platform: platform ?? 'unknown',
        videoTitle,
        thumbnail,
        phase: 'downloading',
        onPause: handlePauseSocial,
        onResume: handleResumeSocial,
        onCancel: handleCancelSocial,
      });

      const localUri = `${FileSystem.cacheDirectory ?? ''}${socialFileName}`;
      lastBytesRef.current = 0;
      lastTimeRef.current = Date.now();
      socialPausedRef.current = false;

      const dr = FileSystem.createDownloadResumable(
        socialStreamUrl!,
        localUri,
        {},
        makeProgressCb()
      );
      downloadResumableRef.current = dr;

      const result = await dr.downloadAsync();
      downloadResumableRef.current = null;

      if (socialPausedRef.current) return;

      if (!result?.uri) {
        await updateSocialHistory({ status: 'failed' });
        terminalRef.current = true;
        unregister(hid);
        setSocialError('Download failed or was cancelled');
        setSocialPhase('failed');
        return;
      }

      await finalizeSocialDownload(result.uri);
    } catch (err) {
      downloadResumableRef.current = null;
      if (socialPausedRef.current) return;
      const errMsg = err instanceof Error ? err.message : 'Download failed';
      await updateSocialHistory({ status: 'failed' });
      terminalRef.current = true;
      unregister(historyIdRef.current);
      setSocialError(errMsg);
      setSocialPhase('failed');
    }
  };

  // ── Social: mount effect — runs after all functions are defined ─
  useEffect(() => {
    if (!isSocial) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    runSocialDownload();
    // Capture ref value at effect time to satisfy react-hooks/exhaustive-deps
    const capturedHistoryId = historyIdRef.current;
    return () => {
      // If screen unmounts while still active (e.g. Android back swipe without
      // using the Cancel button), mark as cancelled and clean up context.
      socialPausedRef.current = true;
      downloadResumableRef.current?.cancelAsync().catch(() => {});
      if (!terminalRef.current) {
        updateHistoryItem(capturedHistoryId, { status: 'cancelled' }).catch(() => {});
        unregister(capturedHistoryId);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── YouTube: polling ───────────────────────────────────────────
  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };

  useEffect(() => {
    if (isSocial || !jobId) return;

    const poll = async () => {
      try {
        const data = await fetchDownloadStatus(jobId);
        setStatus(data.status);
        setProgress(data.progress ?? 0);
        if (data.video_title) setTitle(data.video_title);
        if (data.thumbnail) setThumb(data.thumbnail);
        if (data.file_name) setFileName(data.file_name);
        if (data.file_size) setFileSize(data.file_size);
        if (data.file_url) setFileUrl(data.file_url);
        if (data.error_message) setErrorMessage(data.error_message);
        if (data.status === 'completed' || data.status === 'failed') stopPolling();
      } catch {}
    };

    poll();
    pollRef.current = setInterval(poll, POLL_INTERVAL_MS);
    return stopPolling;
  }, [jobId, isSocial]);

  // YouTube cleanup: if screen unmounts while a save is in progress (or paused),
  // cancel the download and mark history as cancelled so History never shows a
  // stale 'downloading' or 'paused' entry.
  useEffect(() => {
    if (isSocial) return;
    return () => {
      stopPolling();
      if (youtubeHistoryIdRef.current && !youtubeTerminalRef.current) {
        downloadResumableRef.current?.cancelAsync().catch(() => {});
        updateHistoryItem(youtubeHistoryIdRef.current, { status: 'cancelled' }).catch(() => {});
        unregister(youtubeHistoryIdRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── YouTube: save-to-device ────────────────────────────────────
  const handleSaveToDevice = async () => {
    if (!fileUrl) return;
    setSaving(true);
    setSavePaused(false);
    setSaveProgress(null);
    savePausedRef.current = false;
    lastBytesRef.current = 0;
    lastTimeRef.current = Date.now();

    const { status: permStatus } = await MediaLibrary.requestPermissionsAsync();
    if (permStatus !== 'granted') {
      showToast('Storage permission is required to save files', 'error');
      setSaving(false);
      return;
    }

    const localFileName = fileName ?? `quickvid_${jobId}.mp4`;
    const localUri = `${FileSystem.cacheDirectory ?? ''}${localFileName}`;

    // Write history entry NOW (file download is about to start).
    // Status starts as 'downloading' and will be updated on every outcome.
    // This is the only place we set historyAdded — prevents the
    // cancel-during-processing path from creating a duplicate entry.
    const histItemId = `${jobId}_${Date.now()}`;
    youtubeHistoryIdRef.current = histItemId;
    youtubeTerminalRef.current = false;
    setHistoryAdded(true);
    await addHistoryItem({
      id: histItemId,
      jobId: jobId ?? '',
      videoTitle: title,
      thumbnail: thumb,
      url: sourceUrl ?? '',
      sourceUrl,
      format: fileName ?? 'video',
      fileSize,
      fileName,
      status: 'downloading',
      downloadedAt: new Date().toISOString(),
      platform: (platform as any) ?? 'youtube',
    }).catch(() => {});

    // Register so DownloadCard in History/Downloads shows live Pause/Resume/Cancel
    register({
      historyId: histItemId,
      jobId: jobId ?? '',
      platform: platform ?? 'youtube',
      videoTitle: title,
      thumbnail: thumb,
      phase: 'downloading',
      onPause: handlePauseSaving,
      onResume: handleResumeSaving,
      onCancel: handleCancelSaving,
    });

    const dr = (downloadResumableRef.current = FileSystem.createDownloadResumable(
      fileUrl,
      localUri,
      {},
      makeProgressCb()
    ));

    try {
      const result = await dr.downloadAsync();
      downloadResumableRef.current = null;

      if (savePausedRef.current) return;

      if (result?.uri) {
        let assetId: string | undefined;
        try {
          const asset = await MediaLibrary.createAssetAsync(result.uri);
          assetId = asset.id;
        } catch {}
        // Delete temp file from cache after saving to media library
        FileSystem.deleteAsync(result.uri, { idempotent: true }).catch(() => {});

        youtubeTerminalRef.current = true;
        await updateYoutubeHistory({
          status: 'completed',
          completedAt: new Date().toISOString(),
          fileSize: lastBytesRef.current || fileSize,
          downloadedBytes: lastBytesRef.current || undefined,
          assetId,
        });
        unregister(histItemId);

        setSaved(true);
        setSaveProgress(null);
        showToast('Saved to your device!', 'success');
      } else {
        youtubeTerminalRef.current = true;
        await updateYoutubeHistory({ status: 'failed' });
        unregister(histItemId);
        showToast('Failed to download file', 'error');
      }
    } catch (err) {
      downloadResumableRef.current = null;
      if (savePausedRef.current) return;
      youtubeTerminalRef.current = true;
      await updateYoutubeHistory({ status: 'failed' });
      unregister(youtubeHistoryIdRef.current ?? '');
      showToast(err instanceof Error ? err.message : 'Failed to save file', 'error');
      setSaveProgress(null);
    } finally {
      if (!savePausedRef.current) setSaving(false);
    }
  };

  // ── YouTube: pause save-to-device ──────────────────────────────
  const handlePauseSaving = async () => {
    if (!downloadResumableRef.current) return;
    // Set flag BEFORE pauseAsync() — same race-condition fix as social.
    // pauseAsync() cancels the native task, which causes downloadAsync() to
    // resolve concurrently; the guard prevents false completion.
    savePausedRef.current = true;
    try {
      const state = await downloadResumableRef.current.pauseAsync();
      savePauseStateRef.current = state;
      downloadResumableRef.current = null;
      await updateYoutubeHistory({
        status: 'paused',
        downloadedBytes: lastBytesRef.current || undefined,
        totalBytes: saveProgress?.totalBytes || undefined,
      });
      updatePhase(youtubeHistoryIdRef.current ?? '', 'paused');
      setSavePaused(true);
    } catch {
      savePausedRef.current = false;
      showToast('Could not pause', 'warning');
    }
  };

  // ── YouTube: resume save-to-device ─────────────────────────────
  const handleResumeSaving = async () => {
    const state = savePauseStateRef.current;
    if (!state) return;

    savePauseStateRef.current = null;
    savePausedRef.current = false;
    setSavePaused(false);
    lastBytesRef.current = saveProgress?.bytesWritten ?? 0;
    lastTimeRef.current = Date.now();

    await updateYoutubeHistory({ status: 'downloading' });
    updatePhase(youtubeHistoryIdRef.current ?? '', 'downloading');

    const dr = FileSystem.createDownloadResumable(
      state.url,
      state.fileUri,
      state.options ?? {},
      makeProgressCb(),
      state.resumeData
    );
    downloadResumableRef.current = dr;

    try {
      const result = await dr.downloadAsync();
      downloadResumableRef.current = null;

      if (savePausedRef.current) return;

      if (result?.uri) {
        let assetId: string | undefined;
        try {
          const asset = await MediaLibrary.createAssetAsync(result.uri);
          assetId = asset.id;
        } catch {}
        FileSystem.deleteAsync(result.uri, { idempotent: true }).catch(() => {});

        youtubeTerminalRef.current = true;
        await updateYoutubeHistory({
          status: 'completed',
          completedAt: new Date().toISOString(),
          fileSize: lastBytesRef.current || undefined,
          downloadedBytes: lastBytesRef.current || undefined,
          assetId,
        });
        unregister(youtubeHistoryIdRef.current ?? '');

        setSaved(true);
        setSaveProgress(null);
        showToast('Saved to your device!', 'success');
      } else {
        youtubeTerminalRef.current = true;
        await updateYoutubeHistory({ status: 'failed' });
        unregister(youtubeHistoryIdRef.current ?? '');
        showToast('Failed to download file', 'error');
      }
    } catch (err) {
      downloadResumableRef.current = null;
      if (savePausedRef.current) return;
      youtubeTerminalRef.current = true;
      await updateYoutubeHistory({ status: 'failed' });
      unregister(youtubeHistoryIdRef.current ?? '');
      showToast(err instanceof Error ? err.message : 'Failed to save file', 'error');
      setSaveProgress(null);
    } finally {
      if (!savePausedRef.current) setSaving(false);
    }
  };

  // ── YouTube: cancel save-to-device ─────────────────────────────
  const handleCancelSaving = async () => {
    // Set guard BEFORE cancelAsync so the downloadAsync() callback in
    // handleSaveToDevice / handleResumeSaving sees the flag and returns early,
    // preventing any false 'completed' status update.
    savePausedRef.current = true;
    if (downloadResumableRef.current) {
      try { await downloadResumableRef.current.cancelAsync(); } catch {}
      downloadResumableRef.current = null;
    }

    youtubeTerminalRef.current = true;
    await updateYoutubeHistory({ status: 'cancelled' });
    unregister(youtubeHistoryIdRef.current ?? '');

    // Clean up partial file from cache
    const paused = savePauseStateRef.current;
    const localFileName = fileName ?? `quickvid_${jobId}.mp4`;
    const fileUri = paused?.fileUri ?? `${FileSystem.cacheDirectory ?? ''}${localFileName}`;
    FileSystem.deleteAsync(fileUri, { idempotent: true }).catch(() => {});

    savePauseStateRef.current = null;
    setSaving(false);
    setSavePaused(false);
    setSaveProgress(null);
    showToast('Download cancelled', 'info');
  };

  const savePercent =
    saveProgress && saveProgress.totalBytes > 0
      ? Math.round((saveProgress.bytesWritten / saveProgress.totalBytes) * 100)
      : 0;

  const currentColor = STATUS_COLOR[status];

  // ── Social render ──────────────────────────────────────────────
  if (isSocial) {
    const isActive = socialPhase === 'downloading';
    const isPaused = socialPhase === 'paused';
    const isDone = socialPhase === 'done';
    const isFailed = socialPhase === 'failed';
    const phaseColor = isDone
      ? COLORS.success
      : isFailed
      ? COLORS.error
      : isPaused
      ? COLORS.warning
      : COLORS.secondary;
    const phaseLabel = isDone
      ? 'Saved to gallery!'
      : isFailed
      ? 'Download failed'
      : isPaused
      ? 'Paused'
      : 'Downloading...';

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {thumb ? (
            <Image source={{ uri: thumb }} style={styles.thumbnail} resizeMode="cover" />
          ) : (
            <View style={[styles.thumbnailPlaceholder, { backgroundColor: colors.inputBackground }]}>
              <Ionicons name="videocam-outline" size={48} color={colors.textMuted} />
            </View>
          )}

          <Text style={[styles.title, { color: colors.text }]} numberOfLines={3}>
            {truncate(videoTitle, 100)}
          </Text>

          <Card style={styles.statusCard}>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: phaseColor }]} />
              <Text style={[styles.statusLabel, { color: phaseColor }]}>{phaseLabel}</Text>
            </View>

            {(isActive || isPaused) ? (
              <>
                {saveProgress && saveProgress.totalBytes > 0 ? (
                  <View style={[styles.progressBarTrack, { backgroundColor: colors.inputBackground }]}>
                    <Animated.View
                      style={[
                        styles.progressBarFill,
                        {
                          backgroundColor: isPaused ? COLORS.warning : COLORS.secondary,
                          width: progressAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', '100%'],
                          }),
                        },
                      ]}
                    />
                  </View>
                ) : isActive ? (
                  <ProgressBar progress={0} color={COLORS.secondary} animated height={10} />
                ) : null}

                {saveProgress ? (
                  <View style={styles.progressRow}>
                    <Ionicons
                      name="download-outline"
                      size={15}
                      color={isPaused ? COLORS.warning : COLORS.secondary}
                    />
                    <Text style={[styles.progressBytes, { color: colors.textSecondary }]}>
                      {formatFileSize(saveProgress.bytesWritten)}
                      {saveProgress.totalBytes > 0
                        ? ` / ${formatFileSize(saveProgress.totalBytes)}`
                        : ''}
                    </Text>
                    <Text style={[styles.progressPct, { color: isPaused ? COLORS.warning : COLORS.secondary }]}>
                      {savePercent}%
                    </Text>
                  </View>
                ) : null}

                {isActive && saveProgress ? (
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <Ionicons name="speedometer-outline" size={13} color={colors.textMuted} />
                      <Text style={[styles.statLabel, { color: colors.textMuted }]}>Speed</Text>
                      <Text style={[styles.statValue, { color: colors.text }]}>
                        {formatSpeed(saveProgress.speedBps)}
                      </Text>
                    </View>
                    <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.statItem}>
                      <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                      <Text style={[styles.statLabel, { color: colors.textMuted }]}>Remaining</Text>
                      <Text style={[styles.statValue, { color: colors.text }]}>
                        {formatEta(
                          saveProgress.totalBytes - saveProgress.bytesWritten,
                          saveProgress.speedBps
                        )}
                      </Text>
                    </View>
                  </View>
                ) : null}

                <View style={styles.actionRow}>
                  {isActive ? (
                    <Button
                      title="Pause"
                      onPress={handlePauseSocial}
                      variant="outline"
                      size="sm"
                      style={styles.actionBtn}
                    />
                  ) : (
                    <Button
                      title="Resume"
                      onPress={handleResumeSocial}
                      size="sm"
                      style={styles.actionBtn}
                    />
                  )}
                  <Button
                    title="Cancel"
                    onPress={handleCancelSocial}
                    variant="danger"
                    size="sm"
                    style={styles.actionBtn}
                  />
                </View>
              </>
            ) : null}

            {isFailed ? (
              <Text style={[styles.errorText, { color: COLORS.error }]}>{socialError}</Text>
            ) : null}
          </Card>

          {isDone ? (
            <View style={styles.actions}>
              <View style={styles.savedRow}>
                <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
                <Text style={[styles.savedText, { color: COLORS.success }]}>Saved to gallery</Text>
              </View>
              <Button
                title="Download Another"
                onPress={() => navigation.popToTop()}
                variant="outline"
                fullWidth
              />
            </View>
          ) : null}

          {isFailed ? (
            <Button
              title="Go Back"
              onPress={() => navigation.goBack()}
              variant="outline"
              fullWidth
              style={styles.backBtn}
            />
          ) : null}
        </ScrollView>

        <Toast
          visible={toast.visible}
          message={toast.message}
          type={toast.type}
          onHide={() => setToast((p) => ({ ...p, visible: false }))}
        />
      </SafeAreaView>
    );
  }

  // ── YouTube render ─────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {thumb ? (
          <Image source={{ uri: thumb }} style={styles.thumbnail} resizeMode="cover" />
        ) : (
          <View style={[styles.thumbnailPlaceholder, { backgroundColor: colors.inputBackground }]}>
            <Ionicons name="videocam-outline" size={48} color={colors.textMuted} />
          </View>
        )}

        <Text style={[styles.title, { color: colors.text }]} numberOfLines={3}>
          {truncate(title, 100)}
        </Text>

        <Card style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: currentColor }]} />
            <Text style={[styles.statusLabel, { color: currentColor }]}>
              {STATUS_LABEL[status]}
            </Text>
          </View>

          {(status === 'pending' || status === 'processing') ? (
            <>
              <ProgressBar
                progress={status === 'pending' ? 0 : progress}
                color={currentColor}
                animated
                height={10}
              />
              <Button
                title="Cancel"
                onPress={async () => {
                  stopPolling();
                  if (jobId && !historyAdded) {
                    await addHistoryItem({
                      id: `${jobId}_cancelled_${Date.now()}`,
                      jobId: jobId ?? '',
                      videoTitle: title,
                      thumbnail: thumb,
                      url: sourceUrl ?? '',
                      sourceUrl,
                      format: fileName ?? 'video',
                      status: 'cancelled',
                      downloadedAt: new Date().toISOString(),
                      platform: (platform as any) ?? 'youtube',
                    }).catch(() => {});
                  }
                  navigation.goBack();
                }}
                variant="outline"
                fullWidth
                size="sm"
                style={styles.cancelBtn}
              />
            </>
          ) : null}

          {status === 'failed' && errorMessage ? (
            <Text style={[styles.errorText, { color: COLORS.error }]}>{errorMessage}</Text>
          ) : null}

          {status === 'completed' ? (
            <View style={styles.completedInfo}>
              {fileSize ? (
                <View style={styles.infoRow}>
                  <Ionicons name="document-outline" size={15} color={colors.textSecondary} />
                  <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                    {formatFileSize(fileSize)}
                  </Text>
                </View>
              ) : null}
              {fileName ? (
                <View style={styles.infoRow}>
                  <Ionicons name="folder-outline" size={15} color={colors.textSecondary} />
                  <Text
                    style={[styles.infoText, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {fileName}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </Card>

        {saving ? (
          <Card style={styles.saveCard}>
            <View style={styles.progressRow}>
              <Ionicons
                name="download-outline"
                size={18}
                color={savePaused ? COLORS.warning : COLORS.secondary}
              />
              <Text style={[styles.progressBytes, { color: colors.text, flex: 1 }]}>
                {savePaused ? 'Paused' : 'Saving to device...'}
              </Text>
              <Text style={[styles.progressPct, { color: savePaused ? COLORS.warning : COLORS.secondary }]}>
                {savePercent}%
              </Text>
            </View>

            {saveProgress ? (
              <View style={[styles.progressBarTrack, { backgroundColor: colors.inputBackground }]}>
                <Animated.View
                  style={[
                    styles.progressBarFill,
                    {
                      backgroundColor: savePaused ? COLORS.warning : COLORS.secondary,
                      width: progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]}
                />
              </View>
            ) : null}

            <View style={styles.actionRow}>
              {!savePaused ? (
                <Button
                  title="Pause"
                  onPress={handlePauseSaving}
                  variant="outline"
                  size="sm"
                  style={styles.actionBtn}
                />
              ) : (
                <Button
                  title="Resume"
                  onPress={handleResumeSaving}
                  size="sm"
                  style={styles.actionBtn}
                />
              )}
              <Button
                title="Cancel"
                onPress={handleCancelSaving}
                variant="danger"
                size="sm"
                style={styles.actionBtn}
              />
            </View>

            {!savePaused && saveProgress ? (
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Ionicons name="cloud-download-outline" size={13} color={colors.textMuted} />
                  <Text style={[styles.statLabel, { color: colors.textMuted }]}>Downloaded</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {formatFileSize(saveProgress.bytesWritten)}
                    {saveProgress.totalBytes > 0
                      ? ` / ${formatFileSize(saveProgress.totalBytes)}`
                      : ''}
                  </Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                  <Ionicons name="speedometer-outline" size={13} color={colors.textMuted} />
                  <Text style={[styles.statLabel, { color: colors.textMuted }]}>Speed</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {formatSpeed(saveProgress.speedBps)}
                  </Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                  <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                  <Text style={[styles.statLabel, { color: colors.textMuted }]}>Remaining</Text>
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {formatEta(
                      saveProgress.totalBytes - saveProgress.bytesWritten,
                      saveProgress.speedBps
                    )}
                  </Text>
                </View>
              </View>
            ) : null}
          </Card>
        ) : null}

        {status === 'completed' && fileUrl ? (
          <View style={styles.actions}>
            {saved ? (
              <View style={styles.savedRow}>
                <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
                <Text style={[styles.savedText, { color: COLORS.success }]}>Saved to device</Text>
              </View>
            ) : !saving ? (
              <Button
                title="Save to Device"
                onPress={handleSaveToDevice}
                fullWidth
                size="lg"
              />
            ) : null}
            <Button
              title="Download Another"
              onPress={() => navigation.popToTop()}
              variant="outline"
              fullWidth
            />
          </View>
        ) : null}

        {status === 'failed' ? (
          <Button
            title="Go Back"
            onPress={() => navigation.goBack()}
            variant="outline"
            fullWidth
            style={styles.backBtn}
          />
        ) : null}
      </ScrollView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, gap: 16, paddingBottom: 32 },
  thumbnail: { width: '100%', height: 210, borderRadius: 16 },
  thumbnailPlaceholder: {
    width: '100%',
    height: 210,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 17, fontWeight: '700', lineHeight: 24 },

  statusCard: { gap: 14 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { fontSize: 15, fontWeight: '700' },
  errorText: { fontSize: 13, lineHeight: 18 },
  completedInfo: { gap: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { fontSize: 13, flex: 1 },

  progressBarTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressBytes: { flex: 1, fontSize: 13 },
  progressPct: { fontSize: 14, fontWeight: '700' },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statLabel: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  statValue: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  statDivider: { width: 1, height: 36 },

  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1 },

  saveCard: { gap: 12 },
  cancelBtn: { marginTop: 4 },

  actions: { gap: 12 },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
  },
  savedText: { fontSize: 16, fontWeight: '700' },
  backBtn: { marginTop: 8 },
});
