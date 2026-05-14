import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { doc, getDoc, updateDoc, arrayUnion, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import * as Location from 'expo-location';
import { colors, commonStyles } from '../styles/commonStyles';
import { playSuccessSound } from '../utils/SoundManager';

const haversine = (lat1, lon1, lat2, lon2) => {
  const toRad = (x) => (x * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function QuestDetailScreen({ route, navigation }) {
  const { questId } = route.params;
  const [quest, setQuest] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    loadQuest();
    checkCompleted();
  }, []);

  const loadQuest = async () => {
    try {
      const docRef = doc(db, 'quests', questId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) setQuest({ id: docSnap.id, ...docSnap.data() });
      else Alert.alert('Lỗi', 'Không tìm thấy nhiệm vụ');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải nhiệm vụ');
    }
  };

  const checkCompleted = async () => {
    if (!auth.currentUser) return;
    const userRef = doc(db, 'users', auth.currentUser.uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists() && userSnap.data().completedQuests?.includes(questId)) {
      setCompleted(true);
    }
  };

  const handleCheckIn = async () => {
    if (checking || completed) return;
    setChecking(true);

    if (!quest || typeof quest.latitude !== 'number' || typeof quest.longitude !== 'number') {
      Alert.alert('Lỗi', 'Dữ liệu nhiệm vụ không hợp lệ.');
      setChecking(false);
      return;
    }

    // Kiểm tra quyền vị trí
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Lỗi', 'Cần cấp quyền truy cập vị trí để check-in');
      setChecking(false);
      return;
    }

    let current;
    try {
      current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lấy vị trí hiện tại. Vui lòng thử lại.');
      setChecking(false);
      return;
    }

    const distance = haversine(
      current.coords.latitude,
      current.coords.longitude,
      quest.latitude,
      quest.longitude
    );

    if (distance > 0.1) { // 100 mét
      Alert.alert('Thất bại', `Bạn cách xa điểm đến ${(distance * 1000).toFixed(0)}m. Cần trong vòng 100m.`);
      setChecking(false);
      return;
    }

    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const userSnap = await getDoc(userRef);
      const currentPoints = userSnap.data()?.points || 0;
      const reward = quest.rewardPoints || 10;
      const newPoints = currentPoints + reward;

      await updateDoc(userRef, {
        completedQuests: arrayUnion(questId),
        points: newPoints,
      });

      // Lưu lịch sử check-in
      await addDoc(collection(db, 'checkInHistory'), {
        userId: auth.currentUser.uid,
        questId: questId,
        questName: quest.name,
        locationName: quest.locationName || 'Điểm nhiệm vụ',
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
        points: reward,
        timestamp: serverTimestamp(),
      });

      // Phát âm thanh thành công
      await playSuccessSound();

      Alert.alert('Chúc mừng!', `Bạn đã hoàn thành nhiệm vụ và nhận ${reward} điểm.`);
      setCompleted(true);
    } catch (error) {
      console.error(error);
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi check-in. Vui lòng thử lại.');
    } finally {
      setChecking(false);
    }
  };

  if (!quest) {
    return (
      <SafeAreaView style={commonStyles.screen}>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Đang tải chi tiết nhiệm vụ...</Text>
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

        <View style={styles.headerCard}>
          <Text style={styles.title}>{quest.name}</Text>
          <View style={styles.rewardBadge}>
            <Text style={styles.rewardBadgeText}>+{quest.rewardPoints || 10} điểm</Text>
          </View>
        </View>

        <View style={styles.detailCard}>
          <Text style={styles.sectionTitle}>Mô tả</Text>
          <Text style={styles.description}>{quest.description}</Text>

          <Text style={styles.sectionTitle}>Địa điểm</Text>
          <Text style={styles.description}>{quest.locationName || 'Điểm nhiệm vụ của bạn'}</Text>
        </View>

        <TouchableOpacity
          style={[styles.actionButton, (completed || checking) && styles.disabledButton]}
          onPress={handleCheckIn}
          disabled={completed || checking}
        >
          <Text style={styles.actionText}>
            {completed ? 'Đã hoàn thành' : checking ? 'Đang xử lý...' : 'Check-in tại đây'}
          </Text>
        </TouchableOpacity>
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
  headerCard: {
    ...commonStyles.card,
    marginBottom: 18,
    paddingBottom: 18,
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 },
  rewardBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.secondary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  rewardBadgeText: { color: '#fff', fontWeight: '700' },
  detailCard: {
    ...commonStyles.card,
    padding: 18,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  description: { color: colors.textSecondary, lineHeight: 22 },
  actionButton: {
    ...commonStyles.button,
    marginTop: 24,
  },
  disabledButton: {
    backgroundColor: colors.border,
    opacity: 0.7,
  },
  actionText: commonStyles.buttonText,
});