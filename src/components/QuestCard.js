import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

export default function QuestCard({ quest, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <Image source={{ uri: quest.imageUrl || 'https://via.placeholder.com/80' }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name}>{quest.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>{quest.description}</Text>
        <View style={styles.rewardRow}>
          <Text style={styles.reward}>🎁 {quest.rewardPoints} điểm</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fef7e0', // màu giấy cũ
    borderRadius: 16,
    marginBottom: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e0cda9',
  },
  image: { width: 80, height: 80, borderRadius: 12, marginRight: 12 },
  info: { flex: 1, justifyContent: 'center' },
  name: { fontSize: 18, fontWeight: 'bold', fontFamily: 'Courier New', color: '#3b2a1f' },
  desc: { fontSize: 14, color: '#5e4b3a', marginTop: 4 },
  rewardRow: { marginTop: 8 },
  reward: { fontSize: 14, color: '#d4af37', fontWeight: '600' },
});