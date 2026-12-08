import { Feather, Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { extractApiErrorMessage, resetPassword, showAlert } from '../api';
import styles from './new password.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function useDelayedMaskPassword(initialValue = '', delay = 1200) {
  const [realValue, setRealValue] = useState(initialValue);
  const [displayValue, setDisplayValue] = useState(initialValue);
  const [showPassword, setShowPassword] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (showPassword) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setDisplayValue(realValue);
    } else {
      setDisplayValue(realValue ? '•'.repeat(realValue.length) : '');
    }
  }, [showPassword, realValue]);

  const handleChangeText = (newText) => {
    if (showPassword) {
      setRealValue(newText);
      setDisplayValue(newText);
      return;
    }

    let nextReal = '';
    const prevDisplay = displayValue;
    const prevReal = realValue;

    if (!newText) {
      nextReal = '';
    } else if (!prevDisplay) {
      nextReal = newText;
    } else if (newText.length > prevDisplay.length && newText.startsWith(prevDisplay)) {
      nextReal = prevReal + newText.slice(prevDisplay.length);
    } else if (newText.length < prevDisplay.length && prevDisplay.startsWith(newText)) {
      nextReal = prevReal.slice(0, newText.length);
    } else {
      let start = 0;
      while (
        start < prevDisplay.length &&
        start < newText.length &&
        prevDisplay[start] === newText[start]
      ) {
        start++;
      }
      let endPrev = prevDisplay.length - 1;
      let endNew = newText.length - 1;
      while (
        endPrev >= start &&
        endNew >= start &&
        prevDisplay[endPrev] === newText[endNew]
      ) {
        endPrev--;
        endNew--;
      }
      const inserted = newText.slice(start, endNew + 1);
      const deletedCount = endPrev - start + 1;
      nextReal =
        prevReal.slice(0, start) +
        inserted +
        prevReal.slice(start + deletedCount);
    }

    setRealValue(nextReal);

    if (timerRef.current) clearTimeout(timerRef.current);

    if (!nextReal) {
      setDisplayValue('');
      return;
    }

    const keepCount = 2;
    if (nextReal.length <= keepCount) {
      setDisplayValue(nextReal);
    } else {
      const maskLen = nextReal.length - keepCount;
      setDisplayValue('•'.repeat(maskLen) + nextReal.slice(maskLen));
    }

    timerRef.current = setTimeout(() => {
      setDisplayValue('•'.repeat(nextReal.length));
    }, delay);
  };

  const handleBlur = () => {
    if (!showPassword && realValue) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setDisplayValue('•'.repeat(realValue.length));
    }
  };

  return {
    realValue,
    displayValue,
    showPassword,
    setShowPassword,
    handleChangeText,
    handleBlur,
  };
}

export default function NewPasswordScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const targetIdentifier = (route?.params?.identifier || '').trim().toLowerCase();

  const newPasswordField = useDelayedMaskPassword('');
  const confirmPasswordField = useDelayedMaskPassword('');

  const newPassword = newPasswordField.realValue;
  const confirmPassword = confirmPasswordField.realValue;

  const fillAnim = useRef(new Animated.Value(0)).current;
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fillAnim.setValue(0);
      setIsAnimating(false);
      setIsSubmitting(false);
    });
    return unsubscribe;
  }, [navigation, fillAnim]);

  const hasLength = newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);
  const hasMixedCase = hasUpper && hasLower;

  const passedCount =
    (hasLength ? 1 : 0) +
    (hasMixedCase ? 1 : 0) +
    (hasNumber ? 1 : 0) +
    (hasSpecial ? 1 : 0);

  let strengthLabel = 'None';
  let strengthColor = '#94A3B8';
  let activeBars = 0;

  if (newPassword) {
    if (passedCount === 4) {
      strengthLabel = 'Strong';
      strengthColor = '#059669';
      activeBars = 4;
    } else {
      strengthLabel = 'Weak';
      strengthColor = '#DC2626';
      activeBars = Math.max(1, passedCount);
    }
  }

  const validateNewPassword = () => {
    if (!targetIdentifier) {
      showAlert(
        'Missing Email',
        'Please restart the password reset process from Forgot Password.'
      );
      return false;
    }
    if (!newPassword) {
      showAlert('Required', 'Please enter a new password.');
      return false;
    }
    if (!hasLength) {
      showAlert(
        'Weak Password',
        'Password must be at least 8 characters long.'
      );
      return false;
    }
    if (!hasUpper) {
      showAlert(
        'Weak Password',
        'Password must contain at least one uppercase letter.'
      );
      return false;
    }
    if (!hasLower) {
      showAlert(
        'Weak Password',
        'Password must contain at least one lowercase letter.'
      );
      return false;
    }
    if (!hasNumber) {
      showAlert(
        'Weak Password',
        'Password must contain at least one number.'
      );
      return false;
    }
    if (!hasSpecial) {
      showAlert(
        'Weak Password',
        'Password must contain at least one special character.'
      );
      return false;
    }
    if (newPassword !== confirmPassword) {
      showAlert('Mismatch', 'New password and confirm password do not match.');
      return false;
    }
    return true;
  };

  const handleReset = async () => {
    setIsSubmitting(true);
    try {
      const res = await resetPassword({
        email: targetIdentifier,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      if (res?.success) {
        navigation.navigate('password success');
      } else {
        showAlert(
          'Error',
          res?.message || 'Failed to update password.'
        );
      }
    } catch (error) {
      showAlert(
        'Error',
        extractApiErrorMessage(error, 'Failed to update password.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const onResetPress = () => {
    if (isAnimating || isSubmitting) return;
    if (!validateNewPassword()) return;

    setIsAnimating(true);

    Animated.timing(fillAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start(async () => {
      await handleReset();
      fillAnim.setValue(0);
      setIsAnimating(false);
    });
  };

  const fillTranslateX = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_WIDTH, 0],
  });

  const textColor = fillAnim.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: ['#FFFFFF', '#FFFFFF', '#0066FF'],
  });

  const iconRotate = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const iconScale = fillAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.15, 1],
  });

  return (
    <ImageBackground
      source={require('../../assets/images/new-password-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >

      <TouchableOpacity
        style={[
          styles.floatingBackButton,
          { top: Math.max(insets.top + 10, 44) },
        ]}
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <Ionicons name="arrow-back" size={22} color="#0F172A" />
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>

          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Create a new password{'\n'}for your account.
          </Text>

          <View style={styles.inputBox}>
            <View style={styles.inputIconWrapper}>
              <Feather name="lock" size={18} color="#0066FF" />
            </View>
            <TextInput
              style={styles.input}
              placeholder="New Password"
              placeholderTextColor="#94A3B8"
              value={newPasswordField.displayValue}
              onChangeText={newPasswordField.handleChangeText}
              onBlur={newPasswordField.handleBlur}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              onPress={() =>
                newPasswordField.setShowPassword(!newPasswordField.showPassword)
              }
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.eyeIconWrapper}
            >
              <Feather
                name={newPasswordField.showPassword ? 'eye' : 'eye-off'}
                size={18}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputBox}>
            <View style={styles.inputIconWrapper}>
              <Feather name="lock" size={18} color="#0066FF" />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              placeholderTextColor="#94A3B8"
              value={confirmPasswordField.displayValue}
              onChangeText={confirmPasswordField.handleChangeText}
              onBlur={confirmPasswordField.handleBlur}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              onPress={() =>
                confirmPasswordField.setShowPassword(
                  !confirmPasswordField.showPassword
                )
              }
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.eyeIconWrapper}
            >
              <Feather
                name={confirmPasswordField.showPassword ? 'eye' : 'eye-off'}
                size={18}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.strengthContainer}>
            <View style={styles.strengthRow}>
              <Text style={styles.strengthLabel}>Password Strength</Text>
              <Text style={[styles.strengthValue, { color: strengthColor }]}>
                {strengthLabel}
              </Text>
            </View>

            <View style={styles.barsRow}>
              {[0, 1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.bar,
                    i < activeBars && { backgroundColor: strengthColor },
                  ]}
                />
              ))}
            </View>

            <View style={styles.rulesGrid}>
              <View style={styles.ruleItem}>
                <Ionicons
                  name={hasLength ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={hasLength ? '#2E7D32' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.ruleText,
                    hasLength && styles.ruleTextActive,
                  ]}
                >
                  8+ characters
                </Text>
              </View>
              <View style={styles.ruleItem}>
                <Ionicons
                  name={hasMixedCase ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={hasMixedCase ? '#2E7D32' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.ruleText,
                    hasMixedCase && styles.ruleTextActive,
                  ]}
                >
                  Upper & lower (A-z)
                </Text>
              </View>
              <View style={styles.ruleItem}>
                <Ionicons
                  name={hasNumber ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={hasNumber ? '#2E7D32' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.ruleText,
                    hasNumber && styles.ruleTextActive,
                  ]}
                >
                  Number (0-9)
                </Text>
              </View>
              <View style={styles.ruleItem}>
                <Ionicons
                  name={hasSpecial ? 'checkmark-circle' : 'ellipse-outline'}
                  size={15}
                  color={hasSpecial ? '#2E7D32' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.ruleText,
                    hasSpecial && styles.ruleTextActive,
                  ]}
                >
                  Special symbol
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.framerButton}
            onPress={onResetPress}
            activeOpacity={0.9}
            disabled={isAnimating || isSubmitting}
          >
            <Animated.View
              style={[
                styles.animatedWhiteFill,
                { transform: [{ translateX: fillTranslateX }] },
              ]}
            />
            <Animated.Text
              style={[styles.framerButtonText, { color: textColor }]}
            >
              {isSubmitting ? 'Resetting...' : 'Reset Password'}
            </Animated.Text>
            <Animated.View
              style={[
                styles.framerArrowCircle,
                {
                  transform: [
                    { rotate: iconRotate },
                    { scale: iconScale },
                  ],
                },
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#0066FF" />
              ) : (
                <Feather name="arrow-right" size={18} color="#0066FF" />
              )}
            </Animated.View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backToLoginTouch}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.7}
          >
            <View style={styles.backArrowWrapper}>
              <Ionicons name="arrow-back" size={17} color="#0066FF" />
            </View>
            <Text style={styles.backToLoginText}>Back to Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}
