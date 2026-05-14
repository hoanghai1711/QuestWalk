import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { colors, commonStyles } from '../styles/commonStyles';

export default function CheckInHistoryScreen({ navigation }) {
  const [checkIns, setCheckIns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCheckInHistory();
  }, []);

  const fetchCheckInHistory = async () => {
    try {
      if (!auth.currentUser) {
        throw new Error('Chưa đăng nhập. Vui lòng đăng nhập lại.');
      }
      const q = query(
        collection(db, 'checkInHistory'),
        where('userId', '==', auth.currentUser.uid)
      );
      const querySnapshot = await getDocs(q);
      const history = querySnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate?.() || new Date(doc.data().timestamp),
        }))
        .sort((a, b) => b.timestamp - a.timestamp);
      setCheckIns(history);
    } catch (error) {
      console.error('Lỗi tải lịch sử check-in:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <SafeAreaView style={commonStyles.screen}>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Đang tải lịch sử...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.screen}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← Quay lại</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.header}>Lịch sử check-in</Text>
        <Text style={styles.subtitle}>
          {checkIns.length} lần khám phá
        </Text>

        <FlatList
          data={checkIns}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📍</Text>
              <Text style={styles.emptyText}>Chưa có lịch sử check-in. Bắt đầu khám phá ngay!</Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <View style={styles.historyItem}>
              <View style={styles.indexBadge}>
                <Text style={styles.indexText}>{index + 1}</Text>
              </View>

              <View style={styles.itemContent}>
                <Text style={styles.questName}>{item.questName}</Text>
                <Text style={styles.location}>{item.locationName || 'Địa điểm'}</Text>
                <View style={styles.timeRow}>
                  <Text style={styles.time}>🕐 {formatTime(item.timestamp)}</Text>
                  <Text style={styles.date}>{formatDate(item.timestamp)?.split(',')[0]}</Text>
                </View>
              </View>

              <View style={styles.badge}>
                <Text style={styles.badgeText}>+{item.points || 10}</Text>
              </View>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: colors.textSecondary, fontSize: 16 },
  topBar: { marginBottom: 16 },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(55, 81, 255, 0.12)',
  },
  backButtonText: { color: colors.primary, fontWeight: '700' },
  header: { ...commonStyles.heading, marginBottom: 4 },
  subtitle: { ...commonStyles.subtitle, marginBottom: 20 },
  listContent: { paddingBottom: 24 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { textAlign: 'center', color: colors.textSecondary, fontSize: 16 },
  historyItem: {
    ...commonStyles.card,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
  },
  indexBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  indexText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  itemContent: { flex: 1 },
  questName: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  location: { color: colors.textSecondary, fontSize: 13, marginBottom: 6 },
  timeRow: { flexDirection: 'row', alignItems: 'center' },
  time: { color: colors.accent, fontWeight: '600', fontSize: 12, marginRight: 8 },
  date: { color: colors.textSecondary, fontSize: 12 },
  badge: {
    backgroundColor: colors.secondary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});
