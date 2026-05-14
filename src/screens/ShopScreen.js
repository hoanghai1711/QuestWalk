import React from 'react';
import { SafeAreaView, ScrollView, View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

const items = [
  { id: '1', name: 'Huy hiệu Kim cương', price: 0.99, type: 'badge', description: 'Hiện thị huy hiệu đặc biệt trên hồ sơ của bạn.' },
  { id: '2', name: 'Bản đồ cổ', price: 1.99, type: 'theme', description: 'Thay đổi giao diện bản đồ với phong cách cổ điển.' },
  { id: '3', name: 'Nhân đôi điểm 1h', price: 0.49, type: 'boost', description: 'Nhân đôi điểm nhận được trong 1 tiếng.' },
];

export default function ShopScreen({ navigation }) {
  const handlePurchase = (item) => {
    Alert.alert('Thanh toán', `Bạn muốn mua ${item.name} với giá $${item.price}?`, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Mua', onPress: () => Alert.alert('Demo', 'Đây là tính năng mô phỏng. Ứng dụng thực sẽ tích hợp thanh toán.') },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Cửa hàng</Text>
        <Text style={styles.subtitle}>Mua vật phẩm hỗ trợ hành trình và nâng cấp trải nghiệm.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Ưu đãi hôm nay</Text>
          <Text style={styles.bannerText}>Khám phá các vật phẩm độc đáo để tăng tốc hành trình QuestWalk của bạn.</Text>
        </View>

        {items.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.tagContainer}>
                <Text style={styles.tagText}>{item.type === 'badge' ? 'Huy hiệu' : item.type === 'theme' ? 'Giao diện' : 'Boost'}</Text>
              </View>
              <Text style={styles.price}>${item.price.toFixed(2)}</Text>
            </View>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.description}>{item.description}</Text>
            <TouchableOpacity style={styles.buyButton} onPress={() => handlePurchase(item)}>
              <Text style={styles.buyButtonText}>Mua ngay</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f8ff' },
  topBar: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  backButton: { alignSelf: 'flex-start', marginBottom: 12, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#e8eefb' },
  backButtonText: { color: '#3854ff', fontWeight: '700' },
  title: { fontSize: 28, fontWeight: '800', color: '#111827' },
  subtitle: { marginTop: 8, color: '#6b7280', lineHeight: 22 },
  content: { paddingHorizontal: 20, paddingBottom: 30 },
  banner: { backgroundColor: '#3854ff', borderRadius: 20, padding: 20, marginBottom: 20 },
  bannerTitle: { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 8 },
  bannerText: { color: '#e0e7ff', lineHeight: 22 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 18, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 8 }, shadowRadius: 20, elevation: 4 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  tagContainer: { alignSelf: 'flex-start', backgroundColor: '#eef2ff', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 },
  tagText: { color: '#4338ca', fontWeight: '700', fontSize: 12 },
  name: { fontSize: 20, fontWeight: '800', color: '#111827', marginBottom: 8 },
  description: { color: '#6b7280', marginBottom: 16, lineHeight: 22 },
  price: { fontSize: 16, fontWeight: '800', color: '#10b981' },
  buyButton: { backgroundColor: '#3854ff', borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  buyButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});