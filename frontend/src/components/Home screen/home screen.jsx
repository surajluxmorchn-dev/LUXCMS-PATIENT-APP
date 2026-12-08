import { Feather, FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ImageBackground,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import { loadAuthSession, setAuthToken } from '../api';
import styles from './home screen.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const modernFeatures = [
  {
    key: 'doctors',
    label: 'Expert\nDoctors',
    iconName: 'doctor',
    iconSize: 24,
    color: '#0066FF',
    gradient: ['#EFF6FF', '#DBEAFE'],
    borderColor: 'rgba(0, 102, 255, 0.28)',
    shadowColor: '#0066FF',
  },
  {
    key: 'treatment',
    label: 'Advanced\nTreatment',
    iconName: 'heart-pulse',
    iconSize: 25,
    color: '#E11D48',
    gradient: ['#FFF1F2', '#FFE4E6'],
    borderColor: 'rgba(225, 29, 72, 0.32)',
    shadowColor: '#E11D48',
  },
  {
    key: 'support',
    label: '24/7\nSupport',
    iconName: 'clock-check-outline',
    iconSize: 24,
    color: '#059669',
    gradient: ['#ECFDF5', '#D1FAE5'],
    borderColor: 'rgba(16, 185, 129, 0.32)',
    shadowColor: '#059669',
    showActiveDot: true,
  },
];

export default function HomeScreen({ navigation }) {
  const { setUserSession } = useUser();
  const fillAnim = useRef(new Animated.Value(0)).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  const doctorFloat = useRef(new Animated.Value(0)).current;
  const supportPulse = useRef(new Animated.Value(1)).current;
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    let isMounted = true;
    loadAuthSession().then((session) => {
      if (!isMounted) return;
      if (session?.tokens?.access) {
        setAuthToken(session.tokens.access);
      }
      if (session?.patient || session?.tokens) {
        setUserSession({
          patient: session.patient,
          tokens: session.tokens,
        });
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const playEntranceAnimations = () => {
    doctorFloat.setValue(0);
    heartScale.setValue(1);
    supportPulse.setValue(1);

    Animated.parallel([
      Animated.sequence([
        Animated.timing(doctorFloat, {
          toValue: -5,
          duration: 350,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(doctorFloat, {
          toValue: 0,
          friction: 4,
          tension: 40,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
      Animated.sequence([
        Animated.timing(heartScale, {
          toValue: 1.3,
          duration: 180,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(heartScale, {
          toValue: 0.95,
          duration: 140,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(heartScale, {
          toValue: 1.2,
          duration: 150,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(heartScale, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
      Animated.sequence([
        Animated.timing(supportPulse, {
          toValue: 1.22,
          duration: 250,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(supportPulse, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ]).start();
  };

  useEffect(() => {
    playEntranceAnimations();

    const unsubscribe = navigation.addListener('focus', () => {
      fillAnim.setValue(0);
      setIsAnimating(false);
      playEntranceAnimations();
    });
    return unsubscribe;
  }, [navigation, fillAnim]);

  const handlePress = () => {
    if (isAnimating) return;
    setIsAnimating(true);

    Animated.timing(fillAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start(() => {
      navigation.navigate('Login');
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
      source={require('../../assets/images/home-bg.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.bgOverlay} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.cardContainer}>
          <View style={styles.featureCard}>
            {modernFeatures.map((item, index) => (
              <View key={item.key} style={styles.featureItemWrapper}>
                {index > 0 && <View style={styles.featureDivider} />}
                <View style={styles.featureItem}>
                  <LinearGradient
                    colors={item.gradient}
                    style={[
                      styles.featureIconBadge,
                      {
                        borderColor: item.borderColor,
                        shadowColor: item.shadowColor,
                      },
                    ]}
                  >
                    {item.key === 'doctors' && (
                      <Animated.View style={{ transform: [{ translateY: doctorFloat }] }}>
                        <MaterialCommunityIcons
                          name={item.iconName}
                          size={item.iconSize}
                          color={item.color}
                        />
                      </Animated.View>
                    )}
                    {item.key === 'treatment' && (
                      <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                        <MaterialCommunityIcons
                          name={item.iconName}
                          size={item.iconSize}
                          color={item.color}
                        />
                      </Animated.View>
                    )}
                    {item.key === 'support' && (
                      <Animated.View style={{ transform: [{ scale: supportPulse }] }}>
                        <MaterialCommunityIcons
                          name={item.iconName}
                          size={item.iconSize}
                          color={item.color}
                        />
                      </Animated.View>
                    )}
                    {item.showActiveDot && <View style={styles.activeDotIndicator} />}
                  </LinearGradient>
                  <Text style={styles.featureLabel}>{item.label}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.mainTitle} numberOfLines={1} adjustsFontSizeToFit>
              Book appointments, consult top doctors
            </Text>
            <Text style={styles.subText}>
              Access your medical records, prescriptions{'\n'}and more — all in one place
            </Text>
          </View>
          <TouchableOpacity
            style={styles.framerButton}
            activeOpacity={0.9}
            onPress={handlePress}
          >
            <Animated.View
              style={[
                styles.animatedWhiteFill,
                {
                  transform: [{ translateX: fillTranslateX }],
                },
              ]}
            />
            <Animated.Text style={[styles.framerButtonText, { color: textColor }]}>
              Get Started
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
              <Feather name="arrow-up-right" size={17} color="#0066FF" />
            </Animated.View>
          </TouchableOpacity>
          <View style={styles.accountRow}>
            <Ionicons name="person-circle-outline" size={26} color="#0066FF" />
            <Text style={styles.accountText}>Already have an account?</Text>
          </View>
          <TouchableOpacity
            style={styles.loginButton}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginText}>LOGIN</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}
