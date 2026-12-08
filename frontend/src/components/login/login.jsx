import {
  Feather,
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import {
  extractApiErrorMessage,
  getPatientProfile,
  loginPatient,
  saveAuthSession,
  setAuthToken,
  showAlert,
} from '../api';
import styles from './login.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const { setUserSession } = useUser();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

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

  const onLoginPress = () => {
    if (isAnimating || isSubmitting) return;

    const trimmedEmail = identifier.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      showAlert(
        'Required Fields',
        'Please enter both your registered Email Address and Password.'
      );
      return;
    }

    setIsAnimating(true);

    Animated.timing(fillAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start(async () => {
      await handleLogin(trimmedEmail, password);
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

  const handleLogin = async (email, rawPassword) => {
    setIsSubmitting(true);
    try {
      const response = await loginPatient({
        email,
        password: rawPassword,
      });

      if (!response?.success || !response?.tokens?.access) {
        showAlert(
          'Login Failed',
          response?.message || 'Unable to log in. Please try again.'
        );
        return;
      }

      setAuthToken(response.tokens.access);

      let patientData = response.patient || { email };
      try {
        const profileRes = await getPatientProfile({
          patient_id: response.patient?.patient_id,
          email: response.patient?.email || email,
        });
        if (profileRes?.success && profileRes?.patient) {
          patientData = profileRes.patient;
        }
      } catch {
        // Proceed with login patient summary if profile enrichment fails
      }

      setUserSession({
        patient: patientData,
        tokens: response.tokens,
      });

      await saveAuthSession({
        tokens: response.tokens,
        patient: patientData,
        rememberMe,
      });

      navigation.navigate('dashboard');
    } catch (error) {
      showAlert(
        'Login Failed',
        extractApiErrorMessage(error, 'Invalid email or password.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    showAlert(
      'Google Sign-In Unavailable',
      'Google Sign-In is not available yet. Please sign in with your registered email and password.'
    );
  };

  return (
    <ImageBackground
      source={require('../../assets/images/login-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Text style={styles.title}>Patient Login</Text>
          <Text style={styles.subtitle}>
            Access your appointments, prescriptions{'\n'}and health records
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
              placeholder="Email Address"
              placeholderTextColor="#94A3B8"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputBox}>
            <View style={styles.inputIconWrapper}>
              <Feather name="lock" size={18} color="#0066FF" />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={styles.eyeIconWrapper}
            >
              <Feather
                name={showPassword ? 'eye' : 'eye-off'}
                size={18}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.rowBetween}>
            <TouchableOpacity
              style={styles.rememberTouch}
              onPress={() => setRememberMe(!rememberMe)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Ionicons name="checkmark" size={11} color="#FFFFFF" />}
              </View>
              <Text style={styles.rememberText}>Remember me</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('forgot password')}
              activeOpacity={0.7}
              style={styles.forgotTouch}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onLoginPress}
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
              style={[styles.primaryButtonText, { color: textColor }]}
            >
              {isSubmitting ? 'Logging in...' : 'Login'}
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

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleLogin}
            activeOpacity={0.8}
          >
            <Image
              source={require('../../assets/icons/google-icon.png')}
              style={styles.googleIcon}
              resizeMode="contain"
            />
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </TouchableOpacity>

          <View style={styles.registerSection}>
            <Text style={styles.registerPromptText}>
              New to LUX Health Care Hospital?
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('registration')}
              activeOpacity={0.7}
              style={styles.registerLinkWrapper}
            >
              <Text style={styles.registerLink}>Register as Patient</Text>
              <View style={styles.registerArrowWrapper}>
                <Feather name="arrow-up-right" size={15} color="#0066FF" />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}
