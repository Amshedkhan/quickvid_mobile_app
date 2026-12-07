import React, { startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  TextInput,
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
import { Toast } from '../components/common/Toast';
import { HistoryPlatform } from '../services/historyService';
import { BottomTabParamList } from '../navigation/types';

type FilterId = 'all' | HistoryPlatform;
type SortOrder = 'newest' | 'oldest';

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

export function HistoryScreen() {
  const route = useRoute<RouteProp<BottomTabParamList, 'History'>>();
  const { colors } = useTheme();
  const { items, loading, load, remove, clear } = useHistory();

  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  // Apply pre-selected filter from navigation params
  useEffect(() => {
    const fp = route.params?.filterPlatform;
    if (fp && FILTERS.some((f) => f.id === fp)) {
      startTransition(() => setActiveFilter(fp as FilterId));
    }
  }, [route.params?.filterPlatform]);
  const [toast, setToast] = useState<{
    visible: boolean; message: string; type: 'success' | 'info' | 'error' | 'warning';
  }>({ visible: false, message: '', type: 'info' });

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const showToast = (message: string, type: typeof toast.type = 'info') => {
    setToast({ visible: true, message, type });
  };

  const filteredItems = useMemo(() => {
    let result = [...items];

    if (activeFilter !== 'all') {
      result = result.filter((item) => item.platform === activeFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((item) =>
        item.videoTitle.toLowerCase().includes(q)
      );
    }

    if (sortOrder === 'oldest') {
      result.reverse();
    }

    return result;
  }, [items, activeFilter, search, sortOrder]);

  const handleClear = () => {
    Alert.alert(
      'Clear History',
      activeFilter === 'all'
        ? 'Delete all download history?'
        : `Delete all ${FILTERS.find((f) => f.id === activeFilter)?.label} history?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clear();
            showToast('History cleared', 'success');
          },
        },
      ]
    );
  };

  const handleRemove = async (id: string) => {
    await remove(id);
    showToast('Removed from history', 'info');
  };

  const toggleSort = () => {
    setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'));
  };

  const activeChip = FILTERS.find((f) => f.id === activeFilter)!;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>History</Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
            {activeFilter !== 'all' ? ` · ${activeChip.label}` : ''}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={toggleSort}
            style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            hitSlop={4}
          >
            <Ionicons
              name={sortOrder === 'newest' ? 'arrow-down-outline' : 'arrow-up-outline'}
              size={18}
              color={colors.text}
            />
          </TouchableOpacity>
          {items.length > 0 ? (
            <TouchableOpacity
              onPress={handleClear}
              style={[styles.iconBtn, { backgroundColor: `${COLORS.error}15`, borderColor: `${COLORS.error}30` }]}
              hitSlop={4}
            >
              <Ionicons name="trash-outline" size={18} color={COLORS.error} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Search bar */}
      <View style={[styles.searchWrap, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search downloads..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {search.length > 0 ? (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
            <Ionicons name="close-circle" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        ) : null}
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
            ? items.length
            : items.filter((i) => i.platform === f.id).length;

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
              {count > 0 ? (
                <View style={[styles.chipCount, { backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : colors.inputBackground }]}>
                  <Text style={[styles.chipCountText, { color: isActive ? '#fff' : colors.textMuted }]}>
                    {count}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* List */}
      {filteredItems.length === 0 && !loading ? (
        <EmptyState
          icon={search ? 'search-outline' : 'time-outline'}
          title={search ? 'No results found' : activeFilter === 'all' ? 'No download history' : `No ${activeChip.label} downloads`}
          description={
            search
              ? `No downloads match "${search}"`
              : 'Your downloaded videos will appear here.'
          }
        />
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <DownloadCard item={item} onRemove={handleRemove} />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={load}
              tintColor={COLORS.primary}
            />
          }
        />
      )}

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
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
