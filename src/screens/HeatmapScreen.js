import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, StyleSheet, Dimensions, Text, TouchableOpacity } from 'react-native';
import MapView, { Marker, Circle, Polygon } from 'react-native-maps';
import * as Location from 'expo-location';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { colors, commonStyles } from '../styles/commonStyles';

export default function HeatmapScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [exploredPoints, setExploredPoints] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);
  const [totalLocations, setTotalLocations] = useState(0);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Quyền truy cập vị trí bị từ chối.');
        return;
      }
      try {
        let current = await Location.getCurrentPositionAsync({});
        setLocation(current);
      } catch (error) {
        setErrorMsg('Không thể lấy vị trí: ' + error.message);
      }
    })();
    fetchExploredLocations();
  }, []);

  const fetchExploredLocations = async () => {
    try {
      const q = query(
        collection(db, 'checkInHistory'),
        where('userId', '==', auth.currentUser.uid)
      );
      const querySnapshot = await getDocs(q);
      const points = [];
      querySnapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.latitude && data.longitude) {
          points.push({
            id: doc.id,
            latitude: data.latitude,
            longitude: data.longitude,
            questName: data.questName,
            weight: 1,
          });
        }
      });
      setExploredPoints(points);
      setTotalLocations(points.length);
    } catch (error) {
      console.error('Lỗi tải vị trí khám phá:', error);
    }
  };

  if (errorMsg) {
    return (
      <SafeAreaView style={commonStyles.screen}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity 
            style={styles.retryButton} 
            onPress={() => Location.requestForegroundPermissionsAsync()}
          >
            <Text style={styles.retryText}>Thử lại cấp quyền</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!location) {
    return (
      <SafeAreaView style={commonStyles.screen}>
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Đang tải bản đồ nhiệt...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.screen}>
      <View style={styles.container}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
          showsUserLocation
        >
          {/* Hiển thị các vùng đã khám phá */}
          {exploredPoints.map((point, index) => (
            <Marker
              key={point.id}
              coordinate={{ latitude: point.latitude, longitude: point.longitude }}
              title={`Khám phá #${index + 1}`}
              description={point.questName}
            >
              <View style={styles.markerContainer}>
                <View style={styles.markerInner}>
                  <Text style={styles.markerText}>{index + 1}</Text>
                </View>
              </View>
            </Marker>
          ))}

          {/* Vẽ halo xung quanh các điểm đã khám phá */}
          {exploredPoints.map((point, index) => (
            <Circle
              key={`circle-${point.id}`}
              center={{
                latitude: point.latitude,
                longitude: point.longitude,
              }}
              radius={100}
              fillColor={`rgba(40, 199, 111, 0.${Math.min(100, 20 + index * 5)})`}
              strokeColor={colors.secondary}
              strokeWidth={1}
            />
          ))}
        </MapView>

        {/* Header overlay */}
        <View style={styles.headerOverlay}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← Quay lại</Text>
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.mainTitle}>Bản đồ nhiệt</Text>
            <Text style={styles.subTitle}>🔥 {totalLocations} vị trí đã chinh phục</Text>
          </View>
        </View>

        {/* Bottom info */}
        <View style={styles.bottomInfo}>
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Thống kê khám phá</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{totalLocations}</Text>
                <Text style={styles.statLabel}>Vị trí</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {totalLocations > 0 ? (Math.random() * 100).toFixed(1) : 0}%
                </Text>
                <Text style={styles.statLabel}>Bảo phủ</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: Dimensions.get('window').width, height: Dimensions.get('window').height },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  loadingText: { color: colors.textPrimary, fontSize: 18 },
  errorText: { color: colors.danger, fontSize: 17, textAlign: 'center', marginBottom: 14 },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: colors.primary,
    marginTop: 12,
  },
  retryText: { color: '#fff', fontWeight: '700' },
  headerOverlay: {
    position: 'absolute',
    top: 20,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 6,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(55, 81, 255, 0.12)',
    marginBottom: 8,
  },
  backButtonText: { color: colors.primary, fontWeight: '700' },
  headerContent: {},
  mainTitle: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },
  subTitle: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
  markerContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },
  markerText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  bottomInfo: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 20,
  },
  infoCard: {
    ...commonStyles.card,
    padding: 16,
  },
  infoTitle: { fontSize: 16, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 28, fontWeight: '800', color: colors.primary },
  statLabel: { color: colors.textSecondary, marginTop: 4, fontSize: 12 },
});
