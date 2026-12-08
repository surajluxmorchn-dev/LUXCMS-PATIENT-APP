import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Platform,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getDoctorProfile, mapBackendDoctor } from '../api';
import soundService from '../../utils/soundService';
import styles from './doctor profile.styles';

export default function DoctorProfileScreen({ navigation, route }) {
  const doctorParam = route?.params?.doctor || {};
  const [doctor, setDoctor] = useState(doctorParam);

  useEffect(() => {
    const docId = doctorParam?.doctor_id || doctorParam?.id;
    if (!docId) return;

    let isMounted = true;
    getDoctorProfile(docId)
      .then((res) => {
        if (!isMounted || !res?.success || !res?.doctor) return;
        const mapped = mapBackendDoctor(
          res.doctor,
          route?.params?.department || doctorParam?.department,
          0
        );
        setDoctor((prev) => ({
          ...mapped,
          image: res.doctor.profile_image ? mapped.image : prev.image || mapped.image,
          profileImage: res.doctor.profile_image
            ? mapped.profileImage
            : prev.profileImage || mapped.profileImage,
        }));
      })
      .catch(() => {
        // Keep passed doctor param if refresh fails
      });

    return () => {
      isMounted = false;
    };
  }, [doctorParam?.doctor_id, doctorParam?.id]);

  const doctorName = doctor?.name || 'Doctor';
  const specialty = doctor?.specialty || 'Specialist';
  const department =
    doctor?.department ||
    route?.params?.department?.name ||
    route?.params?.department ||
    'General Medicine';
  const hospital = doctor?.hospital || 'LUX Healthcare Hospital';

  const extractExp = (qual) => {
    if (doctor?.experience) return doctor.experience;
    if (!qual) return '5+ Years';
    const match = qual.match(/(\d+\+?\s*years?|\d+\+?\s*yrs)/i);
    return match ? match[0] : '5+ Years';
  };

  const experience = extractExp(doctor?.qualification);
  const qualification = doctor?.qualification || 'MBBS, MD';

  const doctorImageSource =
    doctor?.profileImage ||
    require('../../assets/images/doctors/doctor_ramesh_cutout.png');

  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-16)).current;
  const imageScale = useRef(new Animated.Value(0.92)).current;
  const imageFade = useRef(new Animated.Value(0)).current;

  const cardAnim1 = useRef(new Animated.Value(0)).current;
  const cardAnim2 = useRef(new Animated.Value(0)).current;
  const cardAnim3 = useRef(new Animated.Value(0)).current;
  const cardAnim4 = useRef(new Animated.Value(0)).current;

  const buttonFade = useRef(new Animated.Value(0)).current;
  const buttonSlide = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFade, {
        toValue: 1,
        duration: 380,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(headerSlide, {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(imageFade, {
        toValue: 1,
        duration: 450,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(imageScale, {
        toValue: 1,
        friction: 7,
        tension: 50,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.sequence([
        Animated.delay(120),
        Animated.stagger(65, [
          Animated.spring(cardAnim1, {
            toValue: 1,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(cardAnim2, {
            toValue: 1,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(cardAnim3, {
            toValue: 1,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(cardAnim4, {
            toValue: 1,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(380),
        Animated.parallel([
          Animated.timing(buttonFade, {
            toValue: 1,
            duration: 350,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(buttonSlide, {
            toValue: 0,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ]),
    ]).start();
  }, []);

  const handleBookAppointment = () => {
    try {
      soundService.playChime();
    } catch (e) { }

    navigation.navigate('AppointmentDate', {
      userName: route?.params?.userName,
      doctor,
      department: route?.params?.department || department,
      departmentId: doctor?.department_id || route?.params?.departmentId,
      healthIssue: route?.params?.healthIssue,
      healthIssueId: route?.params?.healthIssueId,
    });
  };

  const createCardAnimStyle = (anim) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.96, 1],
        }),
      },
    ],
  });

  return (
    <ImageBackground
      source={require('../../assets/images/doctor-profile-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />

      <View style={styles.safeAreaWrap}>
        <View style={styles.topNavRow}>
          <TouchableOpacity
            style={styles.topCircleBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
          >
            <Feather name="chevron-left" size={22} color="#0A2540" />
          </TouchableOpacity>
        </View>

        <View style={styles.fixedContent}>
          <View style={styles.headerArea}>
            <Animated.View
              style={[
                styles.headerTextCol,
                {
                  opacity: headerFade,
                  transform: [{ translateY: headerSlide }],
                },
              ]}
            >
              <View style={styles.ourDoctorRow}>
                <Text style={styles.ourDoctorText}>OUR DOCTOR</Text>
                <View style={styles.ourDoctorLine} />
              </View>

              <Text style={styles.doctorNameText} numberOfLines={2}>
                {doctorName}
              </Text>

              <Text style={styles.specialtyText} numberOfLines={2}>
                {specialty}
              </Text>

              <View style={styles.accentBar} />
            </Animated.View>

            <Animated.View
              style={[
                styles.doctorImageAnchor,
                {
                  opacity: imageFade,
                  transform: [{ scale: imageScale }],
                },
              ]}
              pointerEvents="none"
            >
              <Image
                source={doctorImageSource}
                style={styles.doctorCutout}
                resizeMode="contain"
              />
            </Animated.View>
          </View>

          <View style={styles.cardsSection}>
            <View style={styles.connectorLine} />

            <Animated.View style={[styles.cardRowWrap, createCardAnimStyle(cardAnim1)]}>
              <View style={styles.connectorNode}>
                <View style={styles.connectorDot} />
                <View style={styles.connectorBranch} />
              </View>

              <View style={styles.infoCard}>
                <LinearGradient
                  colors={['#0066FF', '#004ECC', '#003BB3']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.badge3D}
                >
                  <Ionicons name="briefcase" size={22} color="#FFFFFF" />
                </LinearGradient>

                <View style={styles.cardTextCol}>
                  <Text style={styles.cardLabel}>Experience</Text>
                  <Text style={styles.cardValue}>{experience}</Text>
                </View>

                <View style={styles.cardRightIndicator}>
                  <MaterialCommunityIcons
                    name="chevron-double-right"
                    size={20}
                    color="#93C5FD"
                  />
                </View>
              </View>
            </Animated.View>

            <Animated.View style={[styles.cardRowWrap, createCardAnimStyle(cardAnim2)]}>
              <View style={styles.connectorNode}>
                <View style={styles.connectorDot} />
                <View style={styles.connectorBranch} />
              </View>

              <View style={styles.infoCard}>
                <LinearGradient
                  colors={['#0066FF', '#004ECC', '#003BB3']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.badge3D}
                >
                  <MaterialCommunityIcons
                    name="school"
                    size={23}
                    color="#FFFFFF"
                  />
                </LinearGradient>

                <View style={styles.cardTextCol}>
                  <Text style={styles.cardLabel}>Qualification</Text>
                  <Text style={styles.cardValue}>{qualification}</Text>
                </View>

                <View style={styles.cardRightIndicator}>
                  <Feather
                    name="chevron-right"
                    size={18}
                    color="#BFDBFE"
                  />
                </View>
              </View>
            </Animated.View>

            <Animated.View style={[styles.cardRowWrap, createCardAnimStyle(cardAnim3)]}>
              <View style={styles.connectorNode}>
                <View style={styles.connectorDot} />
                <View style={styles.connectorBranch} />
              </View>

              <View style={styles.infoCard}>
                <LinearGradient
                  colors={['#0066FF', '#004ECC', '#003BB3']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.badge3D}
                >
                  <MaterialCommunityIcons
                    name="stethoscope"
                    size={22}
                    color="#FFFFFF"
                  />
                </LinearGradient>

                <View style={styles.cardTextCol}>
                  <Text style={styles.cardLabel}>Department</Text>
                  <Text style={styles.cardValue}>{department}</Text>
                </View>
              </View>
            </Animated.View>

            <Animated.View style={[styles.cardRowWrap, createCardAnimStyle(cardAnim4)]}>
              <View style={styles.connectorNode}>
                <View style={styles.connectorDot} />
                <View style={styles.connectorBranch} />
              </View>

              <View style={styles.infoCard}>
                <LinearGradient
                  colors={['#0066FF', '#004ECC', '#003BB3']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.badge3D}
                >
                  <MaterialCommunityIcons
                    name="hospital-building"
                    size={22}
                    color="#FFFFFF"
                  />
                </LinearGradient>

                <View style={styles.cardTextCol}>
                  <Text style={styles.cardLabel}>Hospital</Text>
                  <Text style={styles.cardValue} numberOfLines={2}>
                    {hospital}
                  </Text>
                </View>
              </View>
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.bottomButtonWrap,
              {
                opacity: buttonFade,
                transform: [{ translateY: buttonSlide }],
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleBookAppointment}
              activeOpacity={0.88}
            >
              <LinearGradient
                colors={['#0047AB', '#0052CC', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.bottomButtonGradient}
              >
                <View style={styles.bottomBtnLeftGroup}>
                  <View style={styles.bottomBtnIconWrap}>
                    <MaterialCommunityIcons
                      name="calendar-check"
                      size={20}
                      color="#FFFFFF"
                    />
                  </View>
                  <Text style={styles.bottomBtnText}>
                    Book Appointment
                  </Text>
                </View>
                <View style={styles.bottomBtnArrowBadge}>
                  <Feather
                    name="chevron-right"
                    size={19}
                    color="#FFFFFF"
                  />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </ImageBackground>
  );
}