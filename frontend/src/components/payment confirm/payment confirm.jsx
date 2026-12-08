import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import styles from './payment confirm.styles';

export default function PaymentConfirmScreen({ navigation, route }) {
  const doctor = route?.params?.doctor || {};
  const doctorName = doctor?.name || 'Consulting Doctor';
  const doctorSpecialty =
    doctor?.specialty || route?.params?.department || 'Specialist';
  const doctorQualification =
    doctor?.qualification || doctor?.specialty || '';
  const rawDoctorImage = doctor?.image || doctor?.confirmImage;
  const doctorImage =
    typeof rawDoctorImage === 'string'
      ? { uri: rawDoctorImage }
      : rawDoctorImage || require('../../assets/images/doctor-confirm.jpg');

  const bookingId =
    route?.params?.bookingId ||
    route?.params?.appointment?.appointment_id ||
    '-';
  const appointmentDate = route?.params?.appointmentDate || '';
  const appointmentTime = route?.params?.appointmentTime || '';

  const hospitalName =
    route?.params?.hospitalName || doctor?.hospital || 'LUX Healthcare Hospital';
  const hospitalAddress =
    route?.params?.hospitalAddress ||
    '23, Lake View Road, Adyar, Chennai - 600020';

  const [isCopied, setIsCopied] = useState(false);

  const shieldScale = useSharedValue(0.2);
  const checkmarkScale = useSharedValue(0);
  const auraScale = useSharedValue(1);
  const auraOpacity = useSharedValue(0.4);
  const particleFloatY = useSharedValue(0);

  const titleY = useSharedValue(20);
  const titleOpacity = useSharedValue(0);
  const doctorCardY = useSharedValue(24);
  const doctorCardOpacity = useSharedValue(0);
  const scheduleCardY = useSharedValue(24);
  const scheduleCardOpacity = useSharedValue(0);
  const locationCardY = useSharedValue(24);
  const locationCardOpacity = useSharedValue(0);
  const btnScale = useSharedValue(0.88);
  const btnOpacity = useSharedValue(0);
  const btnPressScale = useSharedValue(1);

  useEffect(() => {
    shieldScale.value = withSpring(1, { damping: 11, stiffness: 130 });

    checkmarkScale.value = withDelay(
      220,
      withSpring(1, { damping: 12, stiffness: 160 })
    );

    auraScale.value = withRepeat(
      withSequence(
        withTiming(1.22, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(1.0, { duration: 1600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    auraOpacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.25, { duration: 1600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    particleFloatY.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    titleY.value = withDelay(140, withSpring(0, { damping: 14, stiffness: 120 }));
    titleOpacity.value = withDelay(140, withTiming(1, { duration: 320 }));

    doctorCardY.value = withDelay(240, withSpring(0, { damping: 14, stiffness: 120 }));
    doctorCardOpacity.value = withDelay(240, withTiming(1, { duration: 300 }));

    scheduleCardY.value = withDelay(340, withSpring(0, { damping: 14, stiffness: 120 }));
    scheduleCardOpacity.value = withDelay(340, withTiming(1, { duration: 300 }));

    locationCardY.value = withDelay(440, withSpring(0, { damping: 14, stiffness: 120 }));
    locationCardOpacity.value = withDelay(440, withTiming(1, { duration: 300 }));

    btnScale.value = withDelay(520, withSpring(1, { damping: 13, stiffness: 120 }));
    btnOpacity.value = withDelay(520, withTiming(1, { duration: 280 }));

    return () => {
      cancelAnimation(shieldScale);
      cancelAnimation(checkmarkScale);
      cancelAnimation(auraScale);
      cancelAnimation(auraOpacity);
      cancelAnimation(particleFloatY);
    };
  }, []);

  const animatedShieldStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shieldScale.value }],
  }));

  const animatedCheckmarkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkmarkScale.value }],
  }));

  const animatedAuraStyle = useAnimatedStyle(() => ({
    transform: [{ scale: auraScale.value }],
    opacity: auraOpacity.value,
  }));

  const animatedParticleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: particleFloatY.value }],
  }));

  const animatedTitleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: titleY.value }],
    opacity: titleOpacity.value,
  }));

  const animatedDoctorStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: doctorCardY.value }],
    opacity: doctorCardOpacity.value,
  }));

  const animatedScheduleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scheduleCardY.value }],
    opacity: scheduleCardOpacity.value,
  }));

  const animatedLocationStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: locationCardY.value }],
    opacity: locationCardOpacity.value,
  }));

  const animatedBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value * btnPressScale.value }],
    opacity: btnOpacity.value,
  }));

  const handleCopyBookingId = () => {
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1800);
  };

  const handleViewAppointmentPress = () => {
    navigation.navigate('UpcomingAppointment');
  };

  return (
    <ImageBackground
      source={require('../../assets/images/appointment-confirm-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainContent}>

          <View style={styles.topBadgeSection}>

            <Animated.View style={[styles.glowAura, animatedAuraStyle]} />


            <Animated.View style={[styles.particlesContainer, animatedParticleStyle]}>
              <View style={[styles.particleDot, styles.particle1]} />
              <View style={[styles.particleDot, styles.particle2]} />
              <View style={[styles.particleDot, styles.particle3]} />
              <View style={[styles.particleDot, styles.particle4]} />
              <View style={[styles.particleDot, styles.particle5]} />
              <View style={[styles.particleDot, styles.particle6]} />
            </Animated.View>


            <Animated.View style={animatedShieldStyle}>
              <LinearGradient
                colors={['#22C55E', '#16A34A', '#15803D']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.greenSuccessCircle}
              >

                <View style={styles.circleSpecular} />


                <Animated.View style={[styles.shieldIconContainer, animatedCheckmarkStyle]}>
                  <Ionicons name="shield-checkmark" size={54} color="#FFFFFF" />
                </Animated.View>
              </LinearGradient>
            </Animated.View>


            <Animated.View style={[styles.titleBlock, animatedTitleStyle]}>
              <Text style={styles.mainTitle}>Appointment Confirm</Text>
              <Text style={styles.subtitle}>Payment Successful</Text>
            </Animated.View>
          </View>


          <Animated.View style={[styles.doctorCard, animatedDoctorStyle]}>
            <View style={styles.doctorAvatarWrap}>
              <Image
                source={
                  typeof doctorImage === 'string'
                    ? { uri: doctorImage }
                    : doctorImage
                }
                style={styles.doctorAvatar}
                resizeMode="cover"
              />
            </View>

            <View style={styles.doctorInfoCol}>
              <Text style={styles.doctorName} numberOfLines={1}>
                {doctorName}
              </Text>

              <View style={styles.specialtyBadge}>
                <Text style={styles.specialtyBadgeText} numberOfLines={1}>
                  {doctorSpecialty}
                </Text>
              </View>

              <Text style={styles.qualificationText} numberOfLines={1}>
                {doctorQualification}
              </Text>
            </View>
          </Animated.View>


          <Animated.View style={[styles.sectionBlock, animatedScheduleStyle]}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="calendar-sharp" size={17} color="#0066FF" />
              </View>
              <Text style={styles.sectionHeaderTitle}>Appointment Schedule</Text>
            </View>

            <View style={styles.scheduleThreeCol}>
              <View style={styles.scheduleCol}>
                <Text style={styles.scheduleLabel}>Date</Text>
                <Text style={styles.scheduleValue}>{appointmentDate}</Text>
              </View>

              <View style={styles.scheduleColCenter}>
                <Text style={styles.scheduleLabel}>Time</Text>
                <Text style={styles.scheduleValue}>{appointmentTime}</Text>
              </View>

              <TouchableOpacity
                style={styles.scheduleColRight}
                onPress={handleCopyBookingId}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.scheduleLabel,
                    isCopied && { color: '#16A34A', fontWeight: '700' },
                  ]}
                >
                  {isCopied ? 'Copied ✓' : 'Booking ID'}
                </Text>
                <Text
                  style={[
                    styles.scheduleValueBooking,
                    isCopied && { color: '#16A34A' },
                  ]}
                  numberOfLines={1}
                >
                  {bookingId}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>


          <Animated.View style={[styles.sectionBlock, animatedLocationStyle]}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionIconWrap}>
                <Ionicons name="location-sharp" size={18} color="#0066FF" />
              </View>
              <Text style={styles.sectionHeaderTitle}>Service Location</Text>
            </View>

            <View style={styles.locationCard}>
              <View style={styles.hospitalNameRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.hospitalNameText}>{hospitalName}</Text>
              </View>
              <Text style={styles.hospitalAddressText}>
                {hospitalAddress}
              </Text>
            </View>
          </Animated.View>
        </View>


        <View style={styles.bottomSection}>
          <Animated.View style={animatedBtnStyle}>
            <Pressable
              onPressIn={() => {
                btnPressScale.value = withSpring(0.96, {
                  damping: 15,
                  stiffness: 220,
                });
              }}
              onPressOut={() => {
                btnPressScale.value = withSpring(1.0, {
                  damping: 15,
                  stiffness: 220,
                });
              }}
              onPress={handleViewAppointmentPress}
            >
              <LinearGradient
                colors={['#3B82F6', '#0066FF', '#0052CC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.viewAppointmentBtn}
              >
                <View style={styles.btnSpecular} />
                <Text style={styles.viewAppointmentBtnText}>
                  View Appointment
                </Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}
