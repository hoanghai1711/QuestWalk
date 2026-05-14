import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text, TouchableOpacity } from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import { colors } from '../styles/commonStyles';

const { width, height } = Dimensions.get('window');

// Utility functions for AR calculations
const calculateBearing = (lat1, lon1, lat2, lon2) => {
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const lat1Rad = lat1 * Math.PI / 180;
  const lat2Rad = lat2 * Math.PI / 180;

  const y = Math.sin(dLon) * Math.cos(lat2Rad);
  const x = Math.cos(lat1Rad) * Math.sin(lat2Rad) - Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);

  let bearing = Math.atan2(y, x) * 180 / Math.PI;
  return (bearing + 360) % 360;
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c * 1000; // Distance in meters
};

export default function ARQuestView({ quests, onQuestSelect }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [location, setLocation] = useState(null);
  const [heading, setHeading] = useState(0);
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    (async () => {
      // Request camera permission
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');

      // Request location permission
      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
      if (locationStatus === 'granted') {
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
      }

      // Start magnetometer for compass
      _subscribe();
    })();

    return () => {
      _unsubscribe();
    };
  }, []);

  const _subscribe = () => {
    setSubscription(
      Magnetometer.addListener((data) => {
        // Calculate heading from magnetometer data
        const angle = Math.atan2(data.y, data.x) * 180 / Math.PI;
        setHeading((angle + 360) % 360);
      })
    );
    Magnetometer.setUpdateInterval(100);
  };

  const _unsubscribe = () => {
    subscription && subscription.remove();
    setSubscription(null);
  };

  const calculateARPosition = (quest) => {
    if (!location) return null;

    const distance = calculateDistance(
      location.coords.latitude,
      location.coords.longitude,
      quest.latitude,
      quest.longitude
    );

    const bearing = calculateBearing(
      location.coords.latitude,
      location.coords.longitude,
      quest.latitude,
      quest.longitude
    );

    // Calculate relative angle from current heading
    const relativeAngle = (bearing - heading + 360) % 360;

    // Convert to screen position
    // Assuming camera has ~60 degree horizontal FOV
    const fov = 60;
    const screenX = (relativeAngle / fov) * width + width / 2;

    // Calculate vertical position based on distance
    // Closer = lower on screen, farther = higher on screen
    const maxDistance = 1000; // 1km
    const normalizedDistance = Math.min(distance / maxDistance, 1);
    const screenY = height * 0.7 - (normalizedDistance * height * 0.4);

    // Only show if within reasonable distance and angle
    const isVisible = distance < 2000 && Math.abs(relativeAngle - 180) < 90;

    return {
      x: screenX,
      y: screenY,
      distance: Math.round(distance),
      isVisible,
      bearing: relativeAngle
    };
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Đang yêu cầu quyền truy cập camera...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Không có quyền truy cập camera</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing="back">
        {/* AR Quest Markers */}
        {quests.map(quest => {
          const arPosition = calculateARPosition(quest);
          if (!arPosition || !arPosition.isVisible) return null;

          return (
            <TouchableOpacity
              key={quest.id}
              style={[
                styles.questMarker,
                {
                  left: arPosition.x - 40,
                  top: arPosition.y - 40,
                }
              ]}
              onPress={() => onQuestSelect && onQuestSelect(quest)}
            >
              <View style={styles.markerContainer}>
                <Text style={styles.markerIcon}>🎯</Text>
                <Text style={styles.markerTitle}>{quest.name}</Text>
                <Text style={styles.markerDistance}>{arPosition.distance}m</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Compass indicator */}
        <View style={styles.compassContainer}>
          <Text style={styles.compassText}>↑ {Math.round(heading)}°</Text>
        </View>

        {/* Info overlay */}
        <View style={styles.infoOverlay}>
          <Text style={styles.infoText}>
            📍 {quests.length} nhiệm vụ quanh bạn
          </Text>
          <Text style={styles.infoText}>
            🧭 Hướng: {Math.round(heading)}°
          </Text>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  text: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
  questMarker: {
    position: 'absolute',
    width: 80,
    height: 80,
  },
  markerContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    padding: 8,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  markerIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  markerTitle: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  markerDistance: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  compassContainer: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 8,
  },
  compassText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoOverlay: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 15,
    borderRadius: 12,
  },
  infoText: {
    color: 'white',
    fontSize: 14,
    marginBottom: 5,
  },
}); 