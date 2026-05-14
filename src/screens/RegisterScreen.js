import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { colors, commonStyles } from '../styles/commonStyles';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      // Tạo document cho user trong Firestore
      await setDoc(doc(db, 'users', user.uid), {
        email: email,
        points: 0,
        completedQuests: [],
        createdAt: new Date(),
      });
      // Đăng ký thành công, AppNavigator sẽ tự chuyển sang Home
    } catch (error) {
      Alert.alert('Đăng ký thất bại', error.message);
    }
  };

  return (
    <SafeAreaView style={commonStyles.screen}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.card}>
          <Text style={styles.title}>Khởi tạo tài khoản</Text>
          <Text style={styles.subtitle}>Đăng ký nhanh để bắt đầu hành trình QuestWalk của bạn.</Text>

          <TextInput
            style={commonStyles.input}
            placeholder="Email"
            placeholderTextColor="#8A9BB8"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            style={commonStyles.input}
            placeholder="Mật khẩu"
            placeholderTextColor="#8A9BB8"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <TextInput
            style={commonStyles.input}
            placeholder="Xác nhận mật khẩu"
            placeholderTextColor="#8A9BB8"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Đăng ký</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Đã có tài khoản? Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 24,
    elevation: 10,
  },
  title: { fontSize: 30, fontWeight: '800', color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 16, color: colors.textSecondary, marginBottom: 24, lineHeight: 24 },
  button: [commonStyles.button, { marginTop: 8 }],
  buttonText: commonStyles.buttonText,
  link: { color: colors.primary, textAlign: 'center', marginTop: 18, fontWeight: '600' },
});