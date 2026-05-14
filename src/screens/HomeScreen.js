// src/screens/HomeScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, View, StyleSheet, Dimensions, Text, TouchableOpacity, Image } from 'react-native';
import * as Location from 'expo-location';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { colors, commonStyles } from '../styles/commonStyles';
import * as Haptics from 'expo-haptics';
import ARQuestView from './ARQuestView';

// Conditional import for maps - fallback to react-native-maps if expo-maps fails
let MapView, Marker;
try {
  const expoMaps = require('expo-maps');
  MapView = expoMaps.MapView;
  Marker = expoMaps.Marker;
} catch (error) {
  console.warn('expo-maps not available, falling back to react-native-maps');
  const rnMaps = require('react-native-maps');
  MapView = rnMaps.default;
  Marker = rnMaps.Marker;
}

export default function HomeScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [quests, setQuests] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'ar' hoặc 'map'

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
    fetchQuests();
  }, []);

  const fetchQuests = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'quests'));
      const questsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setQuests(questsData);
    } catch (error) {
      console.error('Lỗi lấy quests:', error);
    }
  };

  const handleQuestSelect = (quest) => {
    navigation.navigate('QuestDetail', { questId: quest.id });
  };

  if (errorMsg) {
    return (
      <SafeAreaView style={commonStyles.screen}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => Location.requestForegroundPermissionsAsync()}>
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
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={commonStyles.screen}>
      {viewMode === 'ar' ? (
      
        <View style={styles.container}>
          <ARQuestView quests={quests} onQuestSelect={handleQuestSelect} />

          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => {
              setViewMode('map');
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Text style={styles.toggleButtonText}>📍 Bản đồ</Text>
          </TouchableOpacity>

          {/* Nút menu */}
          <View style={styles.menuButtons}>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Text style={styles.menuButtonText}>👤</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => navigation.navigate('CheckInHistory')}
            >
              <Text style={styles.menuButtonText}>📜</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => navigation.navigate('Shop')}
            >
              <Text style={styles.menuButtonText}>🛍️</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        // Chế độ Bản đồ 3D (Expo Maps)
        <View style={styles.container}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            showsUserLocation={true}
            pitchEnabled={true}
            rotateEnabled={true}
            zoomEnabled={true}
            scrollEnabled={true}
            mapType="standard"
          >
            {/* Quest Markers */}
            {quests.map(quest => (
              <Marker
                key={quest.id}
                coordinate={{
                  latitude: quest.latitude,
                  longitude: quest.longitude,
                }}
                title={quest.name}
                description={quest.description}
                onPress={() => navigation.navigate('QuestDetail', { questId: quest.id })}
              />
            ))}
          </MapView>

          <View style={styles.headerOverlay}>
            <Text style={styles.mainTitle}>QuestWalk</Text>
            <Text style={styles.subTitle}>{quests.length} nhiệm vụ quanh bạn</Text>
          </View>

          <View style={styles.bottomPanel}>
            <View style={styles.panelCard}>
              <Text style={styles.panelTitle}>Chọn hành trình</Text>
              <Text style={styles.panelSubtitle}>Khám phá điểm mới, hoàn thành nhiệm vụ và tích điểm.</Text>
              <TouchableOpacity style={styles.listButton} onPress={() => navigation.navigate('QuestList')}>
                <Text style={styles.buttonText}>Danh sách nhiệm vụ</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.bottomButtonsContainer}>
              <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Profile')}>
                <Text style={styles.navButtonText}>Hồ sơ</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Leaderboard')}>
                <Text style={styles.navButtonText}>BXH</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.bottomButtonsContainer2}>
              <TouchableOpacity style={styles.navButtonSmall} onPress={() => navigation.navigate('CheckInHistory')}>
                <Text style={styles.navButtonSmallText}>📜 Lịch sử</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navButtonSmall} onPress={() => navigation.navigate('Heatmap')}>
                <Text style={styles.navButtonSmallText}>🗺️ Bản đồ</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.navButtonSmall} onPress={() => navigation.navigate('Shop')}>
                <Text style={styles.navButtonSmallText}>🛍️ Cửa hàng</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Nút toggle về chế độ AR */}
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => {
              setViewMode('ar');
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Text style={styles.toggleButtonText}>📷 AR Camera</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  compassContainer: { flex: 1, position: 'relative' },
  map: { width: Dimensions.get('window').width, height: Dimensions.get('window').height },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  loadingText: { color: colors.textPrimary, fontSize: 18 },
  errorText: { color: colors.danger, fontSize: 17, textAlign: 'center', marginBottom: 14 },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  retryText: { color: '#fff', fontWeight: '700' },
  headerOverlay: {
    position: 'absolute',
    top: 20,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 6,
  },
  mainTitle: { fontSize: 24, fontWeight: '800', color: colors.textPrimary },
  subTitle: { fontSize: 14, color: colors.textSecondary, marginTop: 6 },
  bottomPanel: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
  },
  panelCard: {
    ...commonStyles.card,
    padding: 16,
    marginBottom: 12,
    borderRadius: 20,
  },
  panelTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
  panelSubtitle: { color: colors.textSecondary, marginBottom: 16, lineHeight: 22 },
  listButton: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  navButton: {
    flex: 0.48,
    backgroundColor: colors.secondary,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
  },
  navButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  bottomButtonsContainer2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  navButtonSmall: {
    flex: 0.31,
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  navButtonSmallText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  toggleButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  toggleButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  menuButtons: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    flexDirection: 'column',
  },
  menuButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  menuButtonText: { fontSize: 24 },
});
