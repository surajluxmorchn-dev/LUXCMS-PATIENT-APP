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
import { extractApiErrorMessage, resendPasswordOtp, showAlert, verifyOtp } from '../api';
import styles from './otp screen.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function OtpScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const targetContact = (route?.params?.identifier || '').trim().toLowerCase();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [seconds, setSeconds] = useState(45);
  const inputs = useRef([]);

  const fillAnim = useRef(new Animated.Value(0)).current;
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fillAnim.setValue(0);
      setIsAnimating(false);
      setIsSubmitting(false);
    });
    return unsubscribe;
  }, [navigation, fillAnim]);

  useEffect(() => {
    if (seconds <= 0) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [seconds]);

  const handleChange = (text, index) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length > 1) {
      const newOtp = [...otp];
      for (let i = 0; i < 6 - index && i < cleaned.length; i++) {
        newOtp[index + i] = cleaned[i];
      }
      setOtp(newOtp);
      const nextIndex = Math.min(index + cleaned.length, 5);
      inputs.current[nextIndex]?.focus();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = cleaned;
    setOtp(newOtp);

    if (cleaned && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (seconds > 0 || isResending) return;
    if (!targetContact) {
      showAlert('Missing Email', 'Please go back and enter your email address.');
      return;
    }

    setIsResending(true);
    try {
      const res = await resendPasswordOtp({ email: targetContact });
      if (!res?.success) {
        showAlert(
          'Resend Failed',
          res?.message || 'Unable to resend OTP. Please try again.'
        );
        return;
      }
      setOtp(['', '', '', '', '', '']);
      setSeconds(45);
      inputs.current[0]?.focus();
      showAlert(
        'OTP Sent',
        'A new 6-digit OTP has been sent to your registered email address.'
      );
    } catch (error) {
      showAlert(
        'Resend Failed',
        extractApiErrorMessage(error, 'Unable to resend OTP. Please try again later.')
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleVerify = () => {
    if (isAnimating || isSubmitting) return;

    if (!targetContact) {
      showAlert('Missing Email', 'Please go back and enter your email address.');
      return;
    }

    const otpCode = otp.join('');
    if (!/^\d{6}$/.test(otpCode)) {
      showAlert(
        'Invalid OTP',
        'Please enter the complete 6-digit OTP sent to your email.'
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
        const res = await verifyOtp({
          email: targetContact,
          otp: otpCode,
        });
        if (!res?.success) {
          showAlert(
            'Verification Failed',
            res?.message || 'Invalid or expired OTP.'
          );
          return;
        }
        navigation.navigate('new password', {
          identifier: targetContact,
        });
      } catch (error) {
        showAlert(
          'Verification Failed',
          extractApiErrorMessage(error, 'Invalid or expired OTP.')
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

  const timerText = `00:${seconds < 10 ? '0' : ''}${seconds}`;

  return (
    <ImageBackground
      source={require('../../assets/images/otp-bg.jpg')}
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

          <Text style={styles.title}>OTP Verification</Text>
          <Text style={styles.subtitle}>
            We've sent a 6-digit OTP to your{'\n'}registered email address
          </Text>


          <View style={styles.contactRow}>
            <View style={styles.emailIconCircle}>
              <Ionicons name="mail" size={13} color="#FFFFFF" />
            </View>
            <Text style={styles.contactText}>
              {targetContact || 'Registered Email'}
            </Text>
            <TouchableOpacity
              style={styles.editTouch}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={styles.editText}>Edit</Text>
              <MaterialCommunityIcons
                name="pencil"
                size={13}
                color="#0066FF"
              />
            </TouchableOpacity>
          </View>


          <View style={styles.otpRow}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputs.current[index] = ref)}
                style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
                value={digit}
                onChangeText={(text) => handleChange(text, index)}
                onKeyPress={(e) => handleBackspace(e, index)}
                keyboardType="number-pad"
                maxLength={6}
                selectTextOnFocus
              />
            ))}
          </View>


          <View style={styles.resendRow}>
            <Ionicons name="time-outline" size={18} color="#0066FF" />
            <Text style={styles.resendLabel}>Resend OTP in </Text>
            <TouchableOpacity
              disabled={seconds > 0 || isResending}
              onPress={handleResend}
              activeOpacity={0.7}
            >
              <Text style={[styles.resendTimer, seconds <= 0 && styles.resendTimerActive]}>
                {isResending ? 'Sending...' : seconds > 0 ? timerText : 'Resend'}
              </Text>
            </TouchableOpacity>
          </View>


          <TouchableOpacity
            style={styles.framerButton}
            onPress={handleVerify}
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
              {isSubmitting ? 'Verifying...' : 'Verify OTP'}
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
            onPress={() => navigation.navigate('login')}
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
