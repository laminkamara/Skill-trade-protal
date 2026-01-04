import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../../theme/colors';
import { Button, Input } from '../../components';
import { Header } from '../../components';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: email input, 2: code input, 3: new password

  const handleSendCode = () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    // Simulate sending reset code
    setTimeout(() => {
      setLoading(false);
      setStep(2);
      Alert.alert(
        'Code Sent',
        'A password reset code has been sent to your email address.',
        [{ text: 'OK' }]
      );
    }, 1500);
  };

  const handleVerifyCode = () => {
    setStep(3);
  };

  const handleResetPassword = () => {
    Alert.alert(
      'Password Reset',
      'Your password has been reset successfully. Please login with your new password.',
      [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Login'),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        title="Forgot Password"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="lock-reset" size={64} color={colors.primary} />
          </View>

          <Text style={styles.title}>
            {step === 1 && 'Reset Your Password'}
            {step === 2 && 'Enter Verification Code'}
            {step === 3 && 'Create New Password'}
          </Text>

          <Text style={styles.subtitle}>
            {step === 1 && 'Enter your email address and we\'ll send you a code to reset your password.'}
            {step === 2 && 'Enter the 6-digit code sent to your email address.'}
            {step === 3 && 'Enter your new password below.'}
          </Text>

          {step === 1 && (
            <>
              <Input
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                icon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />

              <Button
                title="Send Reset Code"
                onPress={handleSendCode}
                loading={loading}
                style={styles.button}
              />
            </>
          )}

          {step === 2 && (
            <>
              <Input
                label="Verification Code"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter 6-digit code"
                icon="key-outline"
                keyboardType="number-pad"
                maxLength={6}
                style={styles.input}
              />

              <Button
                title="Verify Code"
                onPress={handleVerifyCode}
                style={styles.button}
              />

              <TouchableOpacity
                style={styles.resendContainer}
                onPress={handleSendCode}
              >
                <Text style={styles.resendText}>Didn't receive code? Resend</Text>
              </TouchableOpacity>
            </>
          )}

          {step === 3 && (
            <>
              <Input
                label="New Password"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter new password"
                icon="lock-closed-outline"
                secureTextEntry
                style={styles.input}
              />

              <Input
                label="Confirm New Password"
                value={email}
                onChangeText={setEmail}
                placeholder="Confirm new password"
                icon="lock-closed-outline"
                secureTextEntry
                style={styles.input}
              />

              <Button
                title="Reset Password"
                onPress={handleResetPassword}
                style={styles.button}
              />
            </>
          )}

          <TouchableOpacity
            style={styles.backToLogin}
            onPress={() => navigation.navigate('Login')}
          >
            <Ionicons name="arrow-back" size={16} color={colors.primary} />
            <Text style={styles.backToLoginText}>Back to Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  input: {
    marginBottom: spacing.md,
  },
  button: {
    marginTop: spacing.md,
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  resendText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  backToLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    gap: spacing.xs,
  },
  backToLoginText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
});

export default ForgotPasswordScreen;

