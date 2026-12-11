import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useHistory } from '../hooks/useHistory';
import { COLORS } from '../constants/colors';
import { DownloadCard } from '../components/download/DownloadCard';
import { EmptyState } from '../components/common/EmptyState';
import { Toast } from '../components/common/Toast';

export function DownloadsScreen() {
  const { colors } = useTheme();
  const { items, loading, load, remove } = useHistory();
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'info' | 'error' | 'warning' }>({ visible: false, message: '', type: 'info' });

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const activeDownloads = useMemo(
    () => items.filter((i) => i.status === 'downloading' || i.status === 'paused'),
    [items]
  );

  const completed = useMemo(() => {
    let result = items.filter((i) => i.status === 'completed');
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((i) => i.videoTitle.toLowerCase().includes(q));
    }
    if (sortOrder === 'oldest') result = [...result].reverse();
    return result;
  }, [items, search, sortOrder]);

  const toggleSort = () => setSortOrder((s) => (s === 'newest' ? 'oldest' : 'newest'));

  const handleRemove = async (id: string) => {
    await remove(id);
    setToast({ visible: true, message: 'Removed from downloads', type: 'info' });
  };

  const isEmpty = activeDownloads.length === 0 && completed.length === 0 && !loading;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleAccent} />
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Downloads</Text>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
              {completed.length} completed {completed.length === 1 ? 'file' : 'files'}
              {activeDownloads.length > 0 ? ` · ${activeDownloads.length} active` : ''}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={toggleSort}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          hitSlop={4}
          accessibilityLabel="Sort downloads"
        >
          <Ionicons
            name="arrow-down"
            size={18}
            color={colors.text}
            style={sortOrder === 'oldest' ? { transform: [{ scaleY: -1 }] } : undefined}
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

      {isEmpty ? (
        <EmptyState
          icon={search ? 'search-outline' : 'cloud-download-outline'}
          title={search ? 'No results found' : 'No downloads yet'}
          description={search ? `No downloads match "${search}"` : 'Successfully downloaded files will appear here.'}
        />
      ) : (
        <FlatList
          data={[]}
          keyExtractor={() => ''}
          renderItem={() => null}
          ListHeaderComponent={
            <>
              {/* Active section */}
              {activeDownloads.length > 0 ? (
                <View style={styles.section}>
                  <Text style={[styles.sectionLabel, { color: COLORS.primary }]}>Active Downloads</Text>
                  {activeDownloads.map((item) => (
                    <DownloadCard key={item.id} item={item} onRemove={handleRemove} />
                  ))}
                </View>
              ) : null}

              {/* Completed section */}
              {completed.length > 0 ? (
                <View style={styles.section}>
                  {activeDownloads.length > 0 ? (
                    <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Completed</Text>
                  ) : null}
                  {completed.map((item) => (
                    <DownloadCard key={item.id} item={item} onRemove={handleRemove} />
                  ))}
                </View>
              ) : search ? (
                <EmptyState icon="search-outline" title="No results found" description={`No downloads match "${search}"`} />
              ) : null}
            </>
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={COLORS.primary} />}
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
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleAccent: { width: 4, height: 36, borderRadius: 2, backgroundColor: '#E30613' },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 2 },
  iconBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 10,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1, gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, padding: 0 },
  list: { paddingHorizontal: 16, paddingBottom: 100, paddingTop: 4 },
  section: { marginBottom: 8 },
  sectionLabel: { fontSize: 13, fontWeight: '700', marginBottom: 8, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
});
