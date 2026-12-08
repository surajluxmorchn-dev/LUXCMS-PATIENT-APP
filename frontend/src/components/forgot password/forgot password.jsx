import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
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
import { extractApiErrorMessage, forgotPassword, showAlert } from '../api';
import styles from './forgot password.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ForgotPasswordScreen({ navigation }) {
  const [identifier, setIdentifier] = useState('');
  const insets = useSafeAreaInsets();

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

  const onSendOtpPress = () => {
    if (isAnimating || isSubmitting) return;

    const trimmed = identifier.trim().toLowerCase();
    if (!trimmed) {
      showAlert(
        'Required Field',
        'Please enter your registered email address to receive an OTP.'
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      showAlert(
        'Invalid Email',
        'Please enter a valid email address (e.g. name@example.com).'
      );
      return;
    }

    setIsAnimating(true);

    Animated.timing(fillAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start(async () => {
      setIsSubmitting(true);
      try {
        const res = await forgotPassword({ email: trimmed });
        if (!res?.success) {
          showAlert(
            'Request Failed',
            res?.message || 'Unable to send OTP. Please try again.'
          );
          return;
        }

        navigation.navigate('otp screen', {
          identifier: trimmed,
        });
      } catch (error) {
        showAlert(
          'Invalid Email Address',
          extractApiErrorMessage(error, 'Invalid email address.')
        );
      } finally {
        fillAnim.setValue(0);
        setIsAnimating(false);
        setIsSubmitting(false);
      }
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
      source={require('../../assets/images/forgot-password-bg.jpg')}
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
          <Text style={styles.title}>Forgot Password?</Text>
          <Text style={styles.subtitle}>
            No worries! We'll send you an OTP{'\n'}to reset your password.
          </Text>

          <View style={styles.inputBox}>
            <View style={styles.inputIconWrapper}>
              <MaterialCommunityIcons
                name="email-outline"
                size={20}
                color="#0066FF"
              />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Enter your email address"
              placeholderTextColor="#94A3B8"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <TouchableOpacity
            style={styles.framerButton}
            onPress={onSendOtpPress}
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
              {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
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
                <Feather name="arrow-up-right" size={17} color="#0066FF" />
              )}
            </Animated.View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backToLoginTouch}
            onPress={() => navigation.goBack()}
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
