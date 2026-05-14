import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../services/firebase';
import { colors, commonStyles } from '../styles/commonStyles';

const badges = [
  { id: 'bronze', name: 'Người mới', minQuests: 1, icon: '🥉' },
  { id: 'silver', name: 'Nhà thám hiểm', minQuests: 5, icon: '🥈' },
  { id: 'gold', name: 'Đạo sĩ thành phố', minQuests: 10, icon: '🥇' },
];

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState({ points: 0, completedQuests: [] });
  const [earnedBadges, setEarnedBadges] = useState([]);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    const userRef = doc(db, 'users', auth.currentUser.uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      setUserData({ points: data.points || 0, completedQuests: data.completedQuests || [] });
      const completedCount = (data.completedQuests || []).length;
      const earned = badges.filter(b => completedCount >= b.minQuests);
      setEarnedBadges(earned);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // Navigation sẽ tự động chuyển về Login screen
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <SafeAreaView style={commonStyles.screen}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← Quay lại</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileHeader}>
          <Text style={styles.title}>Hồ sơ của tôi</Text>
          <Text style={styles.subtitle}>Theo dõi điểm và huy hiệu của bạn.</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{userData.points}</Text>
            <Text style={styles.statLabel}>Điểm</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{userData.completedQuests.length}</Text>
            <Text style={styles.statLabel}>Hoàn thành</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Huy hiệu</Text>
        <FlatList
          data={earnedBadges}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.badgeList}
          renderItem={({ item }) => (
            <View style={styles.badgeItem}>
              <Text style={styles.badgeIcon}>{item.icon}</Text>
              <Text style={styles.badgeText}>{item.name}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>Chưa có huy hiệu. Hãy hoàn thành nhiệm vụ!</Text>}
        />

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  profileHeader: { marginBottom: 20 },
  title: { ...commonStyles.heading, marginBottom: 6 },
  subtitle: { ...commonStyles.subtitle },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 20 },
  statCard: {
    ...commonStyles.card,
    flex: 0.48,
    alignItems: 'center',
    paddingVertical: 20,
  },
  statValue: { fontSize: 32, fontWeight: '800', color: colors.primary },
  statLabel: { color: colors.textSecondary, marginTop: 6 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 14 },
  topBar: { marginBottom: 16 },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(55, 81, 255, 0.12)',
  },
  backButtonText: { color: colors.primary, fontWeight: '700' },
  badgeList: { paddingBottom: 20 },
  badgeItem: {
    ...commonStyles.card,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginRight: 14,
    minWidth: 160,
  },
  badgeIcon: { fontSize: 30, marginRight: 14 },
  badgeText: { fontSize: 16, color: colors.textPrimary, fontWeight: '700' },
  emptyText: { color: colors.textSecondary, marginTop: 10 },
  logoutButton: {
    marginTop: 30,
    backgroundColor: '#ff4444',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 999,
    alignItems: 'center',
  },
  logoutButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});