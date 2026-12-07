import { useState, useCallback } from 'react';
import * as Clipboard from 'expo-clipboard';

export function useClipboard() {
  const [copied, setCopied] = useState(false);

  const getFromClipboard = useCallback(async (): Promise<string> => {
    try {
      const text = await Clipboard.getStringAsync();
      return text ?? '';
    } catch {
      return '';
    }
  }, []);

  const copyToClipboard = useCallback(async (text: string): Promise<void> => {
    try {
      await Clipboard.setStringAsync(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }, []);

  return { getFromClipboard, copyToClipboard, copied };
}
