import React, { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRoute, RouteProp } from '@react-navigation/native';
import { PlatformIcon } from '../components/common/PlatformIcon';
import { useTheme } from '../hooks/useTheme';
import { useHistory } from '../hooks/useHistory';
import { COLORS } from '../constants/colors';
import { DownloadCard } from '../components/download/DownloadCard';
import { EmptyState } from '../components/common/EmptyState';
import { HistoryPlatform } from '../services/historyService';
import { BottomTabParamList } from '../navigation/types';

type FilterId = 'all' | HistoryPlatform;

interface FilterChip {
  id: FilterId;
  label: string;
  color: string;
}

const FILTERS: FilterChip[] = [
  { id: 'all',       label: 'All',       color: COLORS.primary },
  { id: 'youtube',   label: 'YouTube',   color: '#FF0000' },
  { id: 'instagram', label: 'Instagram', color: '#E1306C' },
  { id: 'tiktok',    label: 'TikTok',    color: '#010101' },
  { id: 'facebook',  label: 'Facebook',  color: '#1877F2' },
];

export function DownloadsScreen() {
  const route = useRoute<RouteProp<BottomTabParamList, 'Downloads'>>();
  const { colors } = useTheme();
  const { items, loading, load, remove } = useHistory();
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');

  useEffect(() => {
    const fp = route.params?.filterPlatform;
    if (fp && FILTERS.some((f) => f.id === fp)) {
      startTransition(() => setActiveFilter(fp as FilterId));
    }
  }, [route.params?.filterPlatform]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const completed = useMemo(() => items.filter((i) => i.status === 'completed'), [items]);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return completed;
    return completed.filter((i) => i.platform === activeFilter);
  }, [completed, activeFilter]);

  const activeChip = FILTERS.find((f) => f.id === activeFilter)!;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Downloads</Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            {filtered.length} {activeFilter !== 'all' ? `${activeChip.label} · ` : ''}completed
          </Text>
        </View>
      </View>

      {/* Platform filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {FILTERS.map((f) => {
          const isActive = activeFilter === f.id;
          const count = f.id === 'all'
            ? completed.length
            : completed.filter((i) => i.platform === f.id).length;

          if (count === 0 && f.id !== 'all') return null;

          return (
            <TouchableOpacity
              key={f.id}
              onPress={() => setActiveFilter(f.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: isActive ? f.color : colors.card,
                  borderColor: isActive ? f.color : colors.border,
                },
              ]}
              activeOpacity={0.75}
            >
              {f.id === 'all' ? (
                <Ionicons
                  name="layers-outline"
                  size={13}
                  color={isActive ? '#fff' : colors.textSecondary}
                />
              ) : (
                <PlatformIcon
                  platform={f.id}
                  size={13}
                  color={isActive ? '#fff' : f.color}
                />
              )}
              <Text style={[styles.chipLabel, { color: isActive ? '#fff' : colors.text }]}>
                {f.label}
              </Text>
              <View style={[styles.chipCount, { backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : colors.inputBackground }]}>
                <Text style={[styles.chipCountText, { color: isActive ? '#fff' : colors.textMuted }]}>
                  {count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {filtered.length === 0 && !loading ? (
        <EmptyState
          icon="cloud-download-outline"
          title={activeFilter === 'all' ? 'No completed downloads' : `No ${activeChip.label} downloads`}
          description="Successfully downloaded videos will appear here."
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <DownloadCard item={item} onRemove={remove} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} tintColor={COLORS.primary} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 2 },
  filterScroll: { flexGrow: 0 },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipLabel: { fontSize: 12, fontWeight: '700' },
  chipCount: {
    minWidth: 18,
    paddingHorizontal: 4,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipCountText: { fontSize: 10, fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 32, paddingTop: 4 },
});
