// src/services/firebase.js
import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Thay bằng config của bạn lấy từ Firebase console (Add app > Web)
const firebaseConfig = {
  apiKey: "AIzaSyBB5EK5scHmocg7dB9v5FIk_Xp51xKe6W0",
  authDomain: "questwalk-c8779.firebaseapp.com",
  projectId: "questwalk-c8779",
  storageBucket: "questwalk-c8779.firebasestorage.app",
  messagingSenderId: "896930068503",
  appId: "1:896930068503:web:305a3585ac49c25557c452"
};

const app = initializeApp(firebaseConfig);

// Cấu hình auth với AsyncStorage persistence
const persistence = getReactNativePersistence(AsyncStorage);
export const auth = initializeAuth(app, { persistence });

export const db = getFirestore(app);
export const storage = getStorage(app);