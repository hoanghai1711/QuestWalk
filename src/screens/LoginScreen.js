import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { colors, commonStyles } from '../styles/commonStyles';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập email và mật khẩu');
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Sau khi đăng nhập thành công, AppNavigator sẽ tự chuyển sang màn hình chính
    } catch (error) {
      Alert.alert('Đăng nhập thất bại', error.message);
    }
  };

  return (
    <SafeAreaView style={commonStyles.screen}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.card}>
          <Text style={styles.title}>QuestWalk</Text>
          <Text style={styles.subtitle}>Khám phá nhiệm vụ, tích điểm và chinh phục thử thách quanh bạn.</Text>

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

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Đăng nhập</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.link}>Chưa có tài khoản? Đăng ký ngay</Text>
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
  title: { fontSize: 34, fontWeight: '900', color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 16, color: colors.textSecondary, marginBottom: 24, lineHeight: 24 },
  button: [commonStyles.button, { marginTop: 4 }],
  buttonText: commonStyles.buttonText,
  link: { color: colors.primary, textAlign: 'center', marginTop: 18, fontWeight: '600' },
});