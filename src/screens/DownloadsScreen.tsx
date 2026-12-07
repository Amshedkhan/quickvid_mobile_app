import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useHistory } from '../hooks/useHistory';
import { COLORS } from '../constants/colors';
import { DownloadCard } from '../components/download/DownloadCard';
import { EmptyState } from '../components/common/EmptyState';

export function DownloadsScreen() {
  const { colors } = useTheme();
  const { items, loading, load, remove } = useHistory();
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const completed = useMemo(
    () => items.filter((i) => i.status === 'completed'),
    [items]
  );

  const filtered = useMemo(() => {
    let result = [...completed];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((i) => i.videoTitle.toLowerCase().includes(q));
    }
    if (sortOrder === 'oldest') result.reverse();
    return result;
  }, [completed, search, sortOrder]);

  const toggleSort = () => setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Downloads</Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            {filtered.length} completed {filtered.length === 1 ? 'file' : 'files'}
          </Text>
        </View>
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
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search completed downloads..."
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

      {filtered.length === 0 && !loading ? (
        <EmptyState
          icon={search ? 'search-outline' : 'cloud-download-outline'}
          title={search ? 'No results found' : 'No completed downloads'}
          description={
            search
              ? `No downloads match "${search}"`
              : 'Successfully downloaded files will appear here.'
          }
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 2 },
  iconBtn: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 10,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1, gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  list: { paddingHorizontal: 16, paddingBottom: 32, paddingTop: 4 },
});
