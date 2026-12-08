import {
  FontAwesome5,
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Image,
  ImageBackground,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomNav from '../../navigation/BottomNav';
import { mapBackendPatientToUser, useUser } from '../../db';
import {
  clearAuthSession,
  extractApiErrorMessage,
  getPatientProfile,
  setAuthToken,
  showAlert,
} from '../api';
import styles from './profile.styles';

const formatDisplayDate = (dateValue) => {
  if (!dateValue) return '-';
  const match = String(dateValue).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(dateValue);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const monthIdx = Number(match[2]) - 1;
  return `${match[3]} ${months[monthIdx] || match[2]} ${match[1]}`;
};

export default function ProfileScreen({ navigation, embedded, onSwitchTab }) {
  const { userData, updateUserData, clearUserSession } = useUser();
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  const handleLogout = async () => {
    try {
      await clearAuthSession();
    } catch {
      // Ignore storage clear errors on logout
    }
    setAuthToken(null);
    clearUserSession();
    if (navigation?.reset) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } else {
      navigation?.navigate?.('Login');
    }
  };

  const headerAnim = useRef(new Animated.Value(0)).current;
  const avatarAnim = useRef(new Animated.Value(0)).current;
  const identityAnim = useRef(new Animated.Value(0)).current;
  const cardAnims = useRef(
    Array.from({ length: 6 }, () => new Animated.Value(0))
  ).current;
  const editBtnAnim = useRef(new Animated.Value(0)).current;

  const loadProfileFromApi = useCallback(async () => {
    const patientId = userData?.patientId;
    const email = userData?.email;
    if (!patientId && !email) return;

    setIsLoadingProfile(true);
    try {
      const res = await getPatientProfile({
        patient_id: patientId,
        email: !patientId ? email : undefined,
      });
      if (res?.success && res?.patient) {
        updateUserData(mapBackendPatientToUser(res.patient));
      }
    } catch (error) {
      if (!userData?.fullName) {
        showAlert(
          'Profile Error',
          extractApiErrorMessage(error, 'Unable to load patient profile.')
        );
      }
    } finally {
      setIsLoadingProfile(false);
    }
  }, [userData?.patientId, userData?.email]);

  useEffect(() => {
    loadProfileFromApi();
    if (navigation?.addListener) {
      const unsubscribe = navigation.addListener('focus', () => {
        loadProfileFromApi();
      });
      return unsubscribe;
    }
  }, [loadProfileFromApi, navigation]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(avatarAnim, {
        toValue: 1,
        friction: 6,
        tension: 70,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(identityAnim, {
        toValue: 1,
        duration: 400,
        delay: 120,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.stagger(
        60,
        cardAnims.map((anim) =>
          Animated.timing(anim, {
            toValue: 1,
            duration: 360,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: Platform.OS !== 'web',
          })
        )
      ),
      Animated.timing(editBtnAnim, {
        toValue: 1,
        duration: 400,
        delay: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, []);

  const formattedAddress = userData?.address
    ? userData.address.replace(/\n/g, ' ')
    : '-';

  const infoCards = [
    {
      key: 'dob',
      icon: <Ionicons name="calendar" size={22} color="#0066FF" />,
      label: 'Date of Birth',
      value: formatDisplayDate(userData?.dob),
    },
    {
      key: 'gender',
      icon: <Ionicons name="male" size={22} color="#0066FF" />,
      label: 'Gender',
      value: userData?.gender || '-',
    },
    {
      key: 'bloodGroup',
      icon: <Ionicons name="water" size={22} color="#0066FF" />,
      label: 'Blood Group',
      value: userData?.bloodGroup || '-',
    },
    {
      key: 'mobile',
      icon: <Ionicons name="call" size={20} color="#0066FF" />,
      label: 'Mobile Number',
      value: userData?.mobile || '-',
    },
    {
      key: 'email',
      icon: <Ionicons name="mail" size={20} color="#0066FF" />,
      label: 'Email Address',
      value: userData?.email || '-',
    },
    {
      key: 'address',
      icon: <Ionicons name="home" size={20} color="#0066FF" />,
      label: 'Address',
      value: formattedAddress,
    },
  ];

  return (
    <ImageBackground
      source={require('../../assets/images/profile-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Animated.View
            style={[
              styles.topHeaderRow,
              {
                opacity: headerAnim,
                transform: [
                  {
                    translateY: headerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-25, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.headerGlassBtn}
              onPress={() => navigation?.goBack?.()}
              activeOpacity={0.75}
            >
              <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerMainTitle}>Patient Profile</Text>
              <Text style={styles.headerSubtitle}>
                Your Personal Information
              </Text>
            </View>

            <View style={styles.headerGlassPlaceholder}>
              {isLoadingProfile && (
                <ActivityIndicator size="small" color="#FFFFFF" />
              )}
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.avatarSection,
              {
                opacity: avatarAnim,
                transform: [
                  {
                    scale: avatarAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.65, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.avatarRing}>
              <Image
                source={require('../../assets/images/avatar.jpg')}
                style={styles.avatarImg}
                resizeMode="cover"
              />
              <TouchableOpacity
                style={styles.cameraBadge}
                activeOpacity={0.8}
              >
                <Ionicons name="camera" size={15} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.identitySection,
              {
                opacity: identityAnim,
                transform: [
                  {
                    translateY: identityAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.patientName}>
              {userData?.fullName || 'Patient'}
            </Text>

            <View style={styles.patientIdPill}>
              <View style={styles.patientIdIconWrap}>
                <FontAwesome5
                  name="id-card"
                  size={13}
                  color="#0066FF"
                  style={styles.patientIdIcon}
                />
              </View>
              <Text style={styles.patientIdText}>
                Patient ID : {userData?.patientId || '-'}
              </Text>
            </View>
          </Animated.View>

          <View style={styles.cardsContainer}>
            {infoCards.map((card, index) => (
              <Animated.View
                key={card.key}
                style={[
                  styles.infoCard,
                  {
                    opacity: cardAnims[index],
                    transform: [
                      {
                        translateY: cardAnims[index].interpolate({
                          inputRange: [0, 1],
                          outputRange: [26, 0],
                        }),
                      },
                      {
                        scale: cardAnims[index].interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.95, 1],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.cardIconBadge}>{card.icon}</View>

                <View style={styles.cardDivider} />

                <View style={styles.cardTextCol}>
                  <Text style={styles.cardLabel}>{card.label}</Text>
                  <Text style={styles.cardValue}>{card.value}</Text>
                </View>
              </Animated.View>
            ))}
          </View>

          <Animated.View
            style={[
              styles.editBtnWrapper,
              {
                opacity: editBtnAnim,
                transform: [
                  {
                    translateY: editBtnAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [24, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              style={{ flex: 1 }}
              onPress={() => navigation?.navigate?.('edit patient details')}
            >
              <LinearGradient
                colors={['#0047AB', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.editBtnGradient}
              >
                <View style={styles.btnSpecular} />
                <View style={styles.editBtnLeftContent}>
                  <MaterialCommunityIcons
                    name="pencil"
                    size={19}
                    color="#FFFFFF"
                  />
                  <Text style={styles.editBtnText}>Edit Profile</Text>
                </View>
                <Ionicons name="chevron-forward" size={19} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View
            style={[
              styles.editBtnWrapper,
              {
                marginTop: 0,
                marginBottom: 24,
                opacity: editBtnAnim,
                transform: [
                  {
                    translateY: editBtnAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [24, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              style={{ flex: 1 }}
              onPress={handleLogout}
            >
              <LinearGradient
                colors={['#DC2626', '#EF4444']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.editBtnGradient}
              >
                <View style={styles.btnSpecular} />
                <View style={styles.editBtnLeftContent}>
                  <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.editBtnText}>Logout</Text>
                </View>
                <Ionicons name="chevron-forward" size={19} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScrollView>

      {!embedded && <BottomNav activeTab="Profile" navigation={navigation} />}
    </ImageBackground>
  );
}
