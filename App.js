import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import React, { useEffect } from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import { initSounds, playBackgroundMusic, pauseBackgroundMusic } from './src/utils/SoundManager';

export default function App() {
  useEffect(() => {
    initSounds().then(() => {
      playBackgroundMusic();
    });
    return () => {
      // Dừng nhạc khi thoát app (tùy chọn)
      // pauseBackgroundMusic();
    };
  }, []);

  return <AppNavigator />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
