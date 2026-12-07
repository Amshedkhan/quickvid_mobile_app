import { useState, useCallback, useEffect, startTransition } from 'react';
import {
  fetchAppConfig,
  fetchAppHealth,
  fetchAppVersion,
  AppConfig,
  AppHealth,
  AppVersion,
} from '../services/appConfigService';

export function useAppConfig() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAppConfig();
      setConfig(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load config');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { startTransition(() => { void load(); }); }, [load]);

  return { config, loading, error, reload: load };
}

export function useAppHealth() {
  const [health, setHealth] = useState<AppHealth | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAppHealth();
      setHealth(data);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Health check failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { health, loading, error, check };
}

export function useAppVersion() {
  const [version, setVersion] = useState<AppVersion | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAppVersion();
      setVersion(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load version');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { startTransition(() => { void load(); }); }, [load]);

  return { version, loading, error, reload: load };
}
