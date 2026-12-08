import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomNav from '../../navigation/BottomNav';
import { useUser } from '../../db';
import styles from './dashboard.styles';
import {
  BookAppointmentIcon,
  MyAppointmentsIcon,
  PrescriptionsIcon,
  PaymentsIcon,
  LabResultsIcon,
  MedicalRecordsIcon,
} from './DashboardSvgIcons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SERVICES_DATA = [
  {
    key: 'book',
    title: 'Book\nAppointment',
    subtitle: 'Schedule your\nconsultation',
    target: 'HospitalDetail',
    primaryColor: '#0066FF',
    bgTint: '#EFF6FF',
    borderTint: '#DBEAFE',
    IconComponent: BookAppointmentIcon,
  },
  {
    key: 'my-app',
    title: 'View Queue\nStatus',
    subtitle: 'Check live queue\n& token status',
    target: 'QueueStatus',
    primaryColor: '#0891B2',
    bgTint: '#ECFEFF',
    borderTint: '#CFFAFE',
    IconComponent: MyAppointmentsIcon,
  },
  {
    key: 'prescriptions',
    title: 'Prescriptions',
    subtitle: 'View active\nprescriptions',
    target: 'Prescription',
    primaryColor: '#7C3AED',
    bgTint: '#F5F3FF',
    borderTint: '#EDE9FE',
    IconComponent: PrescriptionsIcon,
  },
  {
    key: 'clinic-details',
    title: 'View Clinic\nDetails',
    subtitle: 'Diagnosis, vitals\n& visit notes',
    target: 'ClinicalDetails',
    primaryColor: '#059669',
    bgTint: '#ECFDF5',
    borderTint: '#D1FAE5',
    IconComponent: MedicalRecordsIcon,
  },
  {
    key: 'lab',
    title: 'Lab &\nTest Results',
    subtitle: 'View reports &\ntest results',
    target: 'LabReports',
    primaryColor: '#D97706',
    bgTint: '#FFFBEB',
    borderTint: '#FEF3C7',
    IconComponent: LabResultsIcon,
  },
  {
    key: 'records',
    title: 'Medical\nRecords',
    subtitle: 'Access your health\nhistory records',
    target: 'MedicalRecords',
    primaryColor: '#E11D48',
    bgTint: '#FFF1F2',
    borderTint: '#FFE4E6',
    IconComponent: MedicalRecordsIcon,
  },
];

export default function DashboardScreen({ navigation, embedded, onSwitchTab, onAnimationComplete }) {
  const { userData } = useUser();
  const userName = userData.fullName || 'Patient';

  const iconEntranceAnim = useRef(new Animated.Value(0)).current;
  const cardAnims = useRef(
    SERVICES_DATA.map(() => new Animated.Value(0))
  ).current;

  const ballY = useRef(new Animated.Value(SCREEN_HEIGHT * 0.44)).current;
  const ballScale = useRef(new Animated.Value(0.5)).current;
  const ballOpacity = useRef(new Animated.Value(1)).current;
  const corePulse = useRef(new Animated.Value(1)).current;

  const dashboardOpacity = useRef(new Animated.Value(0)).current;
  const dashboardScale = useRef(new Animated.Value(0.12)).current;

  const [animationComplete, setAnimationComplete] = useState(false);
  const hasAnimatedRef = useRef(false);

  const playCardsAnimation = () => {
    cardAnims.forEach((anim) => anim.setValue(0));
    iconEntranceAnim.setValue(-8);

    Animated.parallel([
      Animated.stagger(
        60,
        cardAnims.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            friction: 7,
            tension: 48,
            useNativeDriver: Platform.OS !== 'web',
          })
        )
      ),
      Animated.spring(iconEntranceAnim, {
        toValue: 0,
        friction: 5,
        tension: 45,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  };

  const playDiveInSequence = () => {
    ballY.setValue(SCREEN_HEIGHT * 0.44);
    ballScale.setValue(0.5);
    ballOpacity.setValue(1);
    corePulse.setValue(1);
    dashboardOpacity.setValue(0);
    dashboardScale.setValue(0.12);
    setAnimationComplete(false);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(ballY, {
          toValue: 0,
          duration: 460,
          easing: Easing.bezier(0.18, 0.89, 0.32, 1),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(ballScale, {
          toValue: 1.0,
          duration: 460,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),

      Animated.sequence([
        Animated.timing(corePulse, {
          toValue: 1.3,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(corePulse, {
          toValue: 1.0,
          duration: 180,
          easing: Easing.in(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),

      Animated.parallel([
        Animated.timing(ballScale, {
          toValue: 42,
          duration: 560,
          easing: Easing.bezier(0.42, 0, 0.12, 1),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(ballOpacity, {
          toValue: 0,
          duration: 380,
          delay: 160,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(dashboardOpacity, {
          toValue: 1,
          duration: 380,
          delay: 80,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(dashboardScale, {
          toValue: 1,
          friction: 8,
          tension: 42,
          delay: 80,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    ]).start(() => {
      setAnimationComplete(true);
      playCardsAnimation();
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    });
  };

  useEffect(() => {
    if (!hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      playDiveInSequence();
    } else {
      dashboardOpacity.setValue(1);
      dashboardScale.setValue(1);
      setAnimationComplete(true);
      playCardsAnimation();
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    }
  }, []);

  return (
    <ImageBackground
      source={require('../../assets/images/dashboard-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <Animated.View
        style={[
          styles.scrollArea,
          {
            opacity: dashboardOpacity,
            transform: [{ scale: dashboardScale }],
          },
        ]}
      >
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.headerProfileArea}
              activeOpacity={0.85}
              onPress={() => {
                if (embedded && onSwitchTab) {
                  onSwitchTab('Profile');
                } else {
                  navigation.navigate('Profile', { userName });
                }
              }}
            >
              <View style={styles.avatarWrapper}>
                <Image
                  source={require('../../assets/images/avatar.jpg')}
                  style={styles.avatar}
                />
                <View style={styles.onlineDot} />
              </View>

              <View style={styles.userTextContainer}>
                <View style={styles.greetingRow}>
                  <Text style={styles.greetingHello}>Hello, </Text>
                  <Text style={styles.greetingName}>{userName}</Text>
                  <Text style={styles.greetingWave}> 👋</Text>
                </View>
                <Text style={styles.subGreeting}>
                  Welcome to your Patient Portal
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.grid}>
            {SERVICES_DATA.map((item, index) => {
              const cardSpring = cardAnims[index];
              const cardTranslateY = cardSpring.interpolate({
                inputRange: [0, 1],
                outputRange: [28, 0],
              });
              const cardOpacity = cardSpring.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 1],
              });

              return (
                <Animated.View
                  key={item.key}
                  style={[
                    styles.cardWrapper,
                    {
                      transform: [{ translateY: cardTranslateY }],
                      opacity: cardOpacity,
                    },
                  ]}
                >
                  <TouchableOpacity
                    style={styles.card}
                    onPress={() => {
                      if (item.target) {
                        if (embedded && onSwitchTab) {
                          if (item.target === 'MyAppointments') {
                            onSwitchTab('Appointments');
                            return;
                          }
                          if (item.target === 'PaymentDetails') {
                            onSwitchTab('Payments');
                            return;
                          }
                        }
                        const targetScreen =
                          item.target === 'HospitalDetail'
                            ? 'BookAppointmentHome'
                            : item.target === 'MyAppointments'
                              ? 'UpcomingAppointment'
                              : item.target;
                        navigation.navigate(targetScreen, { userName });
                      }
                    }}
                    activeOpacity={0.85}
                  >
                    <Animated.View
                      style={[
                        styles.cardIconBox,
                        {
                          backgroundColor: item.bgTint,
                          borderColor: item.borderTint,
                          transform: [{ translateY: iconEntranceAnim }],
                        },
                      ]}
                    >
                      <item.IconComponent size={40} />
                    </Animated.View>

                    <View style={styles.cardContentWrapper}>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                    </View>

                    <View
                      style={[
                        styles.cardArrowBtn,
                        {
                          backgroundColor: item.bgTint,
                          borderColor: item.borderTint,
                        },
                      ]}
                    >
                      <Feather
                        name="arrow-right"
                        size={13}
                        color={item.primaryColor}
                      />
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        </ScrollView>
      </Animated.View>

      {!animationComplete && (
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
          <View style={styles.centerRevealContainer}>
            <Animated.View
              style={[
                styles.ballContainer,
                {
                  transform: [
                    { translateY: ballY },
                    { scale: ballScale },
                  ],
                  opacity: ballOpacity,
                },
              ]}
            >
              <View style={styles.ballGlowRing} />
              <LinearGradient
                colors={['#60A5FA', '#2563EB', '#1D4ED8', '#0F172A']}
                start={{ x: 0.2, y: 0.1 }}
                end={{ x: 0.9, y: 0.9 }}
                style={styles.ballSphere}
              >
                <View style={styles.specularReflection} />
                <Animated.View
                  style={[
                    styles.portalCore,
                    { transform: [{ scale: corePulse }] },
                  ]}
                />
              </LinearGradient>
            </Animated.View>
          </View>
        </View>
      )}

      {!embedded && (
        <BottomNav
          activeTab="Home"
          navigation={navigation}
          userName={userName}
        />
      )}
    </ImageBackground>
  );
}
