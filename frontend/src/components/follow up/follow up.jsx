import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useUser } from '../../db';
import {
  formatDateObjToIso,
  getDoctors,
  getFollowUpAppointments,
  getMedicalRecords,
} from '../api';
import styles from './follow up.styles';

const BG_IMAGE = require('../../assets/images/clinical-details-bg.jpg');
const DOCTOR_AVATAR = require('../../assets/images/doctors/doc_priya_thumb.png');

const getNext5Dates = () => {
  const dates = [];
  const base = new Date();
  for (let i = 1; i <= 5; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const fullDayName = d.toLocaleDateString('en-US', { weekday: 'long' });
    const dayNum = d.getDate();
    const dayNumStr = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
    const monthName = d.toLocaleDateString('en-US', { month: 'short' });
    const year = d.getFullYear();
    dates.push({
      id: `d-${i}`,
      dayName: dayName.toUpperCase(),
      dayNum: dayNumStr,
      monthName,
      isoDate: formatDateObjToIso(d),
      formattedDate: `${dayNumStr} ${monthName} ${year}`,
      fullDateStr: `${dayNumStr} ${monthName} ${year}, ${fullDayName}`,
    });
  }
  return dates;
};

const DATES_DATA = getNext5Dates();

export default function FollowUpScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';
  const userName = route?.params?.userName || userData?.fullName || 'Patient';

  const [selectedDateIndex, setSelectedDateIndex] = useState(0);
  const [doctorInfo, setDoctorInfo] = useState({
    doctor_id: route?.params?.doctorId || '',
    name: route?.params?.doctorName || 'Consulting Doctor',
    specialty: route?.params?.department || 'Specialist',
    department_id: route?.params?.departmentId || '',
    consultation_id: route?.params?.consultation?.consultation_id || '',
    recommendation: route?.params?.followUpNote || 'No follow-up note recorded',
  });

  const headerAnim = useRef(new Animated.Value(0)).current;
  const doctorCardAnim = useRef(new Animated.Value(0)).current;
  const datesSectionAnim = useRef(new Animated.Value(0)).current;
  const bottomBarAnim = useRef(new Animated.Value(0)).current;

  const dateScaleAnims = useRef(DATES_DATA.map(() => new Animated.Value(1))).current;

  useEffect(() => {
    Animated.stagger(100, [
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(doctorCardAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(datesSectionAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(bottomBarAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    let active = true;
    const loadFollowUpContext = async () => {
      if (!patientId) return;
      try {
        const [fuaRes, recRes, docsRes] = await Promise.all([
          getFollowUpAppointments(patientId).catch(() => null),
          getMedicalRecords(patientId).catch(() => null),
          getDoctors().catch(() => []),
        ]);
        if (!active) return;

        const fuaList = Array.isArray(fuaRes)
          ? fuaRes
          : fuaRes?.follow_up_appointments || fuaRes?.appointments || [];
        const latestFua = fuaList.length > 0 ? fuaList[0] : null;
        const consultations = recRes?.medical_records?.consultations || [];
        const latestCons =
          consultations.length > 0 ? consultations[0] : null;

        const docId =
          latestFua?.doctor_id || latestCons?.doctor_id || doctorInfo.doctor_id;
        const matchedDoc = Array.isArray(docsRes)
          ? docsRes.find((d) => d.doctor_id === docId)
          : null;

        setDoctorInfo((prev) => ({
          ...prev,
          doctor_id: docId || prev.doctor_id,
          name:
            latestFua?.doctor_name ||
            matchedDoc?.full_name ||
            prev.name,
          specialty:
            latestFua?.doctor_designation ||
            matchedDoc?.specialization ||
            prev.specialty,
          department_id: matchedDoc?.department_id || prev.department_id,
          consultation_id:
            latestFua?.consultation_id ||
            latestCons?.consultation_id ||
            prev.consultation_id,
          recommendation:
            latestCons?.follow_up
              ? `Doctor Recommended: ${latestCons.follow_up}`
              : prev.recommendation,
        }));
      } catch {
        // Keep fallback doctor details when endpoints are unavailable
      }
    };
    loadFollowUpContext();
    return () => {
      active = false;
    };
  }, [patientId]);

  const handleSelectDate = (index) => {
    setSelectedDateIndex(index);
    Animated.sequence([
      Animated.spring(dateScaleAnims[index], {
        toValue: 1.15,
        friction: 3,
        tension: 140,
        useNativeDriver: true,
      }),
      Animated.spring(dateScaleAnims[index], {
        toValue: 1,
        friction: 4,
        tension: 90,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const selectedDateObj = DATES_DATA[selectedDateIndex];

  const handleChooseTimeSlot = () => {
    navigation.navigate('time slot', {
      isFollowUp: true,
      userName,
      consultationId: doctorInfo.consultation_id,
      doctor: {
        id: doctorInfo.doctor_id,
        doctor_id: doctorInfo.doctor_id,
        department_id: doctorInfo.department_id,
        name: doctorInfo.name,
        specialty: doctorInfo.specialty,
        image: DOCTOR_AVATAR,
      },
      department: doctorInfo.specialty,
      departmentId: doctorInfo.department_id,
      isoDate: selectedDateObj.isoDate,
      date: selectedDateObj.formattedDate,
      fullDateStr: selectedDateObj.fullDateStr,
    });
  };

  return (
    <ImageBackground
      source={BG_IMAGE}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />

      <View style={styles.safeArea}>
        <Animated.View
          style={[
            styles.topHeaderBar,
            {
              opacity: headerAnim,
              transform: [
                {
                  translateY: headerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-18, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigation.goBack()}
            style={styles.backCircleBtn}
          >
            <Ionicons name="chevron-back" size={22} color="#0A2540" />
          </TouchableOpacity>

          <View style={styles.topHeaderTextCol}>
            <Text style={styles.screenHeaderTitle}>Follow-Up Visit</Text>
            <Text style={styles.screenHeaderSubtitle}>Schedule next review</Text>
          </View>

          <View style={styles.topHeaderPlaceholder} />
        </Animated.View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Animated.View
            style={[
              styles.doctorCardWrap,
              {
                opacity: doctorCardAnim,
                transform: [
                  {
                    translateY: doctorCardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={['#FFFFFF', '#F0F7FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.doctorCardGradient}
            >
              <View style={styles.doctorTopRow}>
                <View style={styles.doctorAvatarBox}>
                  <Image
                    source={DOCTOR_AVATAR}
                    style={styles.doctorAvatarImage}
                    resizeMode="cover"
                  />
                  <View style={styles.verifiedCheckBadge}>
                    <Ionicons name="checkmark-sharp" size={12} color="#FFFFFF" />
                  </View>
                </View>

                <View style={styles.doctorInfoCol}>
                  <Text style={styles.doctorNameText}>{doctorInfo.name}</Text>
                  <Text style={styles.doctorSpecialtySubtitle}>{doctorInfo.specialty}</Text>
                </View>
              </View>

              <View style={styles.recommendationBanner}>
                <Ionicons name="medical" size={15} color="#0066FF" />
                <Text style={styles.recommendationBannerText}>
                  {doctorInfo.recommendation}
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          <Animated.View
            style={[
              styles.sectionWrap,
              {
                opacity: datesSectionAnim,
                transform: [
                  {
                    translateY: datesSectionAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionIconGlow}>
                <Ionicons name="calendar-outline" size={17} color="#0066FF" />
              </View>
              <Text style={styles.sectionTitle}>Select Follow-up Date</Text>
              <View style={styles.badgeCountPill}>
                <Text style={styles.badgeCountText}>Next 5 Days</Text>
              </View>
            </View>

            <View style={styles.datesRowGrid}>
              {DATES_DATA.map((item, idx) => {
                const isSelected = selectedDateIndex === idx;

                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.8}
                    onPress={() => handleSelectDate(idx)}
                    style={styles.dateCardTouchable}
                  >
                    <Animated.View
                      style={[
                        styles.dateCardOuter,
                        isSelected && styles.dateCardOuterSelected,
                        {
                          transform: [{ scale: dateScaleAnims[idx] }],
                        },
                      ]}
                    >
                      {isSelected ? (
                        <LinearGradient
                          colors={['#0047AB', '#0066FF', '#38BDF8']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 0, y: 1 }}
                          style={styles.dateCardInnerGrad}
                        >
                          <Text style={styles.dateCardDayTextSelected}>
                            {item.dayName}
                          </Text>
                          <Text style={styles.dateCardNumTextSelected}>
                            {item.dayNum}
                          </Text>
                          <Text style={styles.dateCardMonthTextSelected}>
                            {item.monthName}
                          </Text>
                          <View style={styles.dateActiveDot} />
                        </LinearGradient>
                      ) : (
                        <View style={styles.dateCardInnerNormal}>
                          <Text style={styles.dateCardDayTextNormal}>
                            {item.dayName}
                          </Text>
                          <Text style={styles.dateCardNumTextNormal}>
                            {item.dayNum}
                          </Text>
                          <Text style={styles.dateCardMonthTextNormal}>
                            {item.monthName}
                          </Text>
                        </View>
                      )}
                    </Animated.View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        </ScrollView>

        <Animated.View
          style={[
            styles.bottomStickyBar,
            {
              opacity: bottomBarAnim,
              transform: [
                {
                  translateY: bottomBarAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [40, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={handleChooseTimeSlot}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={['#0066FF', '#004ECC']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaButtonText}>Choose Time Slot</Text>
              <View style={styles.ctaArrowCircle}>
                <Feather name="arrow-right" size={16} color="#0066FF" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </ImageBackground>
  );
}
