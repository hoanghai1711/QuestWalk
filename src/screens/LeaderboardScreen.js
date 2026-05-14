import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../services/firebase';
import { colors, commonStyles } from '../styles/commonStyles';

export default function LeaderboardScreen({ navigation }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const q = query(collection(db, 'users'), orderBy('points', 'desc'), limit(20));
      const querySnapshot = await getDocs(q);
      const usersData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usersData);
    };
    fetchLeaderboard();
  }, []);

  return (
    <SafeAreaView style={commonStyles.screen}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← Quay lại</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Bảng xếp hạng</Text>
        <FlatList
          data={users}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>Chưa có dữ liệu bảng xếp hạng.</Text>}
          renderItem={({ item, index }) => (
            <View style={[styles.item, index < 3 && styles.topItem]}>
              <Text style={[styles.rank, index < 3 && styles.topRank]}>{index + 1}</Text>
              <Text style={styles.name}>{item.email || item.id}</Text>
              <Text style={styles.points}>{item.points || 0} điểm</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  topBar: { marginBottom: 16 },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(55, 81, 255, 0.12)',
  },
  backButtonText: { color: colors.primary, fontWeight: '700' },
  title: { ...commonStyles.heading, marginBottom: 16 },
  listContent: { paddingBottom: 24 },
  item: {
    ...commonStyles.card,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    marginBottom: 12,
    borderRadius: 18,
  },
  topItem: {
    backgroundColor: '#E8F3FF',
  },
  rank: { width: 40, fontWeight: '800', color: colors.textPrimary },
  topRank: { color: colors.primary },
  name: { flex: 1, color: colors.textPrimary },
  points: { fontWeight: '700', color: colors.secondary },
  emptyText: { textAlign: 'center', color: colors.textSecondary, marginTop: 20 },
});