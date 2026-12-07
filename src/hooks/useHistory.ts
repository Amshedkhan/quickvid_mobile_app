import { useState, useCallback, useEffect, startTransition } from 'react';
import {
  getHistory,
  addHistoryItem,
  updateHistoryItem,
  clearHistory,
  removeHistoryItem,
  HistoryItem,
} from '../services/historyService';

export function useHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { startTransition(() => { void load(); }); }, [load]);

  const add = useCallback(
    async (item: HistoryItem) => {
      await addHistoryItem(item);
      await load();
    },
    [load]
  );

  const remove = useCallback(
    async (id: string) => {
      await removeHistoryItem(id);
      setItems((prev) => prev.filter((h) => h.id !== id));
    },
    []
  );

  const update = useCallback(async (id: string, patch: Partial<HistoryItem>) => {
    await updateHistoryItem(id, patch);
    setItems((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }, []);

  const clear = useCallback(async () => {
    await clearHistory();
    setItems([]);
  }, []);

  return { items, loading, load, add, update, remove, clear };
}
