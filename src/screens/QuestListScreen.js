import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { colors, commonStyles } from '../styles/commonStyles';

export default function QuestListScreen({ navigation }) {
  const [quests, setQuests] = useState([]);

  useEffect(() => {
    fetchQuests();
  }, []);

  const fetchQuests = async () => {
    const querySnapshot = await getDocs(collection(db, 'quests'));
    const questsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setQuests(questsData);
  };

  return (
    <SafeAreaView style={commonStyles.screen}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← Quay lại</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.header}>Danh sách nhiệm vụ</Text>
        <Text style={styles.subtitle}>{quests.length || 0} nhiệm vụ đang chờ bạn</Text>

        <FlatList
          data={quests}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>Không có nhiệm vụ nào để hiển thị.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.itemCard}
              onPress={() => navigation.navigate('QuestDetail', { questId: item.id })}
            >
              <Text style={styles.itemTitle}>{item.name}</Text>
              <Text style={styles.itemDescription}>{item.description}</Text>
              <View style={styles.itemFooter}>
                <Text style={styles.rewardText}>+{item.rewardPoints || 10} điểm</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { ...commonStyles.heading, marginBottom: 4 },
  subtitle: { ...commonStyles.subtitle, marginBottom: 18 },
  listContent: { paddingBottom: 24 },
  itemCard: {
    ...commonStyles.card,
    padding: 18,
    borderRadius: 18,
  },
  itemTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  itemDescription: { color: colors.textSecondary, lineHeight: 22 },
  topBar: { marginBottom: 16 },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(55, 81, 255, 0.12)',
  },
  backButtonText: { color: colors.primary, fontWeight: '700' },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  rewardText: { color: colors.secondary, fontWeight: '700' },
  emptyText: { textAlign: 'center', color: colors.textSecondary, marginTop: 30 },
});