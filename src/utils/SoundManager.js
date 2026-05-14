// src/utils/SoundManager.js
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

let backgroundSound = null;
let successSound = null;

// Khởi tạo âm thanh (nên gọi khi app bắt đầu)
export const initSounds = async () => {
  try {
    // Tắt tiếng khi chạy mô phỏng (tuỳ chọn)
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
    });

    // Load nhạc nền (tùy chọn - có thể bỏ qua nếu không có file)
    try {
      const { sound: bgSound } = await Audio.Sound.createAsync(
        require('../../assets/music/background.mp3')
      );
      backgroundSound = bgSound;
      await backgroundSound.setIsLoopingAsync(true);
    } catch (e) {
      console.log('File nhạc nền không tìm thấy:', e.message);
      backgroundSound = null;
    }

    // Load âm thanh check-in thành công
    try {
      const { sound: success } = await Audio.Sound.createAsync(
        require('../../assets/sounds/success.mp3')
      );
      successSound = success;
    } catch (e) {
      console.log('File âm thanh success không tìm thấy:', e.message);
      successSound = null;
    }
  } catch (error) {
    console.log('Lỗi khởi tạo âm thanh:', error);
  }
};

// Phát nhạc nền
export const playBackgroundMusic = async () => {
  if (backgroundSound) {
    try {
      await backgroundSound.playAsync();
    } catch (e) {
      console.log('Lỗi phát nhạc nền:', e.message);
    }
  }
};

// Dừng nhạc nền
export const pauseBackgroundMusic = async () => {
  if (backgroundSound) {
    try {
      await backgroundSound.pauseAsync();
    } catch (e) {
      console.log('Lỗi dừng nhạc nền:', e.message);
    }
  }
};

// Phát âm thanh khi check-in thành công
export const playSuccessSound = async () => {
  try {
    if (successSound) {
      await successSound.replayAsync();
    } else {
      // Nếu không có file âm thanh, dùng haptic feedback (rung)
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  } catch (error) {
    console.log('Lỗi phát âm thanh:', error.message);
    // Fallback: rung thiết bị
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.log('Haptics không được hỗ trợ');
    }
  }
};

// Giải phóng bộ nhớ khi không dùng
export const unloadSounds = async () => {
  if (backgroundSound) {
    try {
      await backgroundSound.unloadAsync();
    } catch (e) {
      console.log('Lỗi unload nhạc nền:', e.message);
    }
  }
  if (successSound) {
    try {
      await successSound.unloadAsync();
    } catch (e) {
      console.log('Lỗi unload success sound:', e.message);
    }
  }
};