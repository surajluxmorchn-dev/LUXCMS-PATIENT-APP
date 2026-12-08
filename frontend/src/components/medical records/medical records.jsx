import React, { useRef, useEffect, useState } from 'react';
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
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useUser } from '../../db';
import { getLaboratoryReports, getMedicalRecords, showAlert } from '../api';
import styles from './medical records.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const BG_IMAGE = require('../../assets/images/medical-records-bg.jpg');

const ICON_CALENDAR = require('../../assets/images/record-icon-calendar.png');
const ICON_PRESCRIPTION = require('../../assets/images/record-icon-prescription.png');
const ICON_LAB = require('../../assets/images/record-icon-lab.png');
const ICON_SUMMARY = require('../../assets/images/record-icon-summary.png');
const ICON_DOCS = require('../../assets/images/record-icon-docs.png');

const CATEGORIES = [
  {
    id: 'consultation',
    title: 'Consultation History',
    subtitle: 'View your past doctor visits',
    icon: ICON_CALENDAR,
    gradient: ['#EFF6FF', '#DBEAFE'],
    indicatorColor: '#3B82F6',
    arrowBg: '#2563EB',
    target: 'UpcomingAppointment',
  },
  {
    id: 'prescriptions',
    title: 'Prescriptions',
    subtitle: 'Your medicines and prescriptions',
    icon: ICON_PRESCRIPTION,
    gradient: ['#ECFDF5', '#D1FAE5'],
    indicatorColor: '#10B981',
    arrowBg: '#10B981',
    target: 'PrescribedMedicinesScreen',
  },
  {
    id: 'lab',
    title: 'Lab Reports',
    subtitle: 'Blood tests and diagnostic reports',
    icon: ICON_LAB,
    gradient: ['#FFF7ED', '#FFEDD5'],
    indicatorColor: '#F97316',
    arrowBg: '#F97316',
    target: 'LabReportsScreen',
  },
  {
    id: 'summaries',
    title: 'Clinic Summaries',
    subtitle: 'Your visit summaries and notes',
    icon: ICON_SUMMARY,
    gradient: ['#FAF5FF', '#F3E8FF'],
    indicatorColor: '#8B5CF6',
    arrowBg: '#8B5CF6',
    target: 'ClinicalDetailsScreen',
  },
  {
    id: 'documents',
    title: 'Documents',
    subtitle: 'All your medical documents',
    icon: ICON_DOCS,
    gradient: ['#FEFCE8', '#FEF08A'],
    indicatorColor: '#F59E0B',
    arrowBg: '#F59E0B',
    target: null,
  },
];

export default function MedicalRecordsScreen({ navigation, route }) {
  const { userData } = useUser();
  const userName = route?.params?.userName || userData?.fullName || 'Patient';
  const patientId = userData?.patientId || '';

  const [recordsSummary, setRecordsSummary] = useState({
    consultations: 0,
    prescriptions: 0,
    labReports: 0,
    documentsCount: 0,
  });

  const headerAnim = useRef(new Animated.Value(0)).current;
  const swooshAnim = useRef(new Animated.Value(0)).current;

  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const card3Anim = useRef(new Animated.Value(0)).current;
  const card4Anim = useRef(new Animated.Value(0)).current;
  const card5Anim = useRef(new Animated.Value(0)).current;

  const icon1Anim = useRef(new Animated.Value(0)).current;
  const icon2Anim = useRef(new Animated.Value(0)).current;
  const icon3Anim = useRef(new Animated.Value(0)).current;
  const icon4Anim = useRef(new Animated.Value(0)).current;
  const icon5Anim = useRef(new Animated.Value(0)).current;

  const press1Anim = useRef(new Animated.Value(1)).current;
  const press2Anim = useRef(new Animated.Value(1)).current;
  const press3Anim = useRef(new Animated.Value(1)).current;
  const press4Anim = useRef(new Animated.Value(1)).current;
  const press5Anim = useRef(new Animated.Value(1)).current;

  const arrow1Anim = useRef(new Animated.Value(0)).current;
  const arrow2Anim = useRef(new Animated.Value(0)).current;
  const arrow3Anim = useRef(new Animated.Value(0)).current;
  const arrow4Anim = useRef(new Animated.Value(0)).current;
  const arrow5Anim = useRef(new Animated.Value(0)).current;

  const cardAnims = [card1Anim, card2Anim, card3Anim, card4Anim, card5Anim];
  const iconAnims = [icon1Anim, icon2Anim, icon3Anim, icon4Anim, icon5Anim];
  const pressAnims = [press1Anim, press2Anim, press3Anim, press4Anim, press5Anim];
  const arrowAnims = [arrow1Anim, arrow2Anim, arrow3Anim, arrow4Anim, arrow5Anim];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(swooshAnim, {
        toValue: 1,
        duration: 650,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    cardAnims.forEach((anim, i) => {
      const delay = 180 + i * 220;

      Animated.timing(anim, {
        toValue: 1,
        duration: 700,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      Animated.spring(iconAnims[i], {
        toValue: 1,
        delay: delay + 250,
        friction: 4.5,
        tension: 55,
        useNativeDriver: true,
      }).start();
    });
  }, []);

  useEffect(() => {
    let active = true;
    const fetchSummary = async () => {
      if (!patientId) return;
      try {
        const [recRes, labRes] = await Promise.all([
          getMedicalRecords(patientId).catch(() => null),
          getLaboratoryReports(patientId).catch(() => null),
        ]);
        if (!active) return;
        const consultations =
          recRes?.medical_records?.consultations?.length ||
          recRes?.consultations?.length ||
          0;
        const prescriptions =
          recRes?.medical_records?.prescriptions?.length ||
          recRes?.prescriptions?.length ||
          0;
        const labs = Array.isArray(labRes)
          ? labRes.length
          : labRes?.laboratory_reports?.length || labRes?.reports?.length || 0;
        setRecordsSummary({
          consultations,
          prescriptions,
          labReports: labs,
          documentsCount: consultations + prescriptions + labs,
        });
      } catch {
        // Keep default summary if backend endpoints are unavailable
      }
    };
    fetchSummary();
    return () => {
      active = false;
    };
  }, [patientId]);

  const handlePressIn = (index) => {
    Animated.parallel([
      Animated.spring(pressAnims[index], {
        toValue: 0.94,
        friction: 7,
        tension: 110,
        useNativeDriver: true,
      }),
      Animated.spring(arrowAnims[index], {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = (index) => {
    Animated.parallel([
      Animated.spring(pressAnims[index], {
        toValue: 1,
        friction: 4,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.spring(arrowAnims[index], {
        toValue: 0,
        friction: 5,
        tension: 70,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleCardPress = (item, index) => {
    Animated.sequence([
      Animated.timing(pressAnims[index], {
        toValue: 0.92,
        duration: 80,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(pressAnims[index], {
        toValue: 1,
        friction: 4,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      if (item.target) {
        navigation.navigate(item.target, { userName, patientId });
      } else {
        showAlert(
          item.title,
          recordsSummary.documentsCount > 0
            ? `Synced Records:\n• Consultations: ${recordsSummary.consultations}\n• Prescriptions: ${recordsSummary.prescriptions}\n• Lab Reports: ${recordsSummary.labReports}`
            : `No new ${item.title.toLowerCase()} available right now. Your files are synced with the hospital cloud.`
        );
      }
    }, 150);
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
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Animated.View
            style={[
              styles.topBar,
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
              style={styles.circleBtn}
            >
              <Ionicons name="chevron-back" size={22} color="#0A2540" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => showAlert('Search Records', 'Search across all your doctor visits, lab reports, and prescriptions.')}
              style={styles.circleBtn}
            >
              <Ionicons name="search" size={20} color="#0A2540" />
            </TouchableOpacity>
          </Animated.View>

          <Animated.View
            style={[
              styles.heroSection,
              {
                opacity: headerAnim,
                transform: [
                  {
                    translateY: headerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-15, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.heroTitleDark}>Your Health,</Text>
            <Text style={styles.heroTitleBlue}>All in One Place.</Text>

            <Animated.View
              style={[
                styles.swooshWrap,
                {
                  opacity: swooshAnim,
                  transform: [
                    {
                      scaleX: swooshAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                      }),
                    },
                    {
                      translateX: swooshAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-80, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Svg width={175} height={10} viewBox="0 0 175 10">
                <Path
                  d="M 2 5 Q 85 9 173 3"
                  fill="none"
                  stroke="#2DD4BF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </Svg>
            </Animated.View>
          </Animated.View>

          <View style={styles.cardsList}>
            {CATEGORIES.map((item, index) => {
              const cardAnim = cardAnims[index];
              const iconAnim = iconAnims[index];
              const pressAnim = pressAnims[index];
              const arrowAnim = arrowAnims[index];
              const isEven = index % 2 === 0;
              const startX = isEven ? -SCREEN_WIDTH * 1.15 : SCREEN_WIDTH * 1.15;
              const startRotate = isEven ? '-7deg' : '7deg';

              return (
                <Animated.View
                  key={item.id}
                  style={[
                    styles.cardOuter,
                    {
                      opacity: cardAnim.interpolate({
                        inputRange: [0, 0.25, 1],
                        outputRange: [0, 0.85, 1],
                      }),
                      transform: [
                        {
                          translateX: cardAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [startX, 0],
                          }),
                        },
                        {
                          rotateZ: cardAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [startRotate, '0deg'],
                          }),
                        },
                        {
                          scale: pressAnim,
                        },
                      ],
                    },
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPressIn={() => handlePressIn(index)}
                    onPressOut={() => handlePressOut(index)}
                    onPress={() => handleCardPress(item, index)}
                  >
                    <LinearGradient
                      colors={item.gradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.cardGradient}
                    >
                      <View
                        style={[
                          styles.cardIndicator,
                          { backgroundColor: item.indicatorColor },
                        ]}
                      />

                      <Animated.View
                        style={[
                          styles.cardIconWrap,
                          {
                            transform: [
                              {
                                scale: iconAnim.interpolate({
                                  inputRange: [0, 0.8, 1],
                                  outputRange: [0.1, 1.22, 1],
                                }),
                              },
                            ],
                          },
                        ]}
                      >
                        <Image
                          source={item.icon}
                          style={styles.cardIconImg}
                        />
                      </Animated.View>

                      <View style={styles.cardTextCol}>
                        <Text style={styles.cardTitle}>{item.title}</Text>
                        <Text style={styles.cardSubtitle}>
                          {item.id === 'consultation'
                            ? `${recordsSummary.consultations} consultation(s) recorded`
                            : item.id === 'prescriptions'
                            ? `${recordsSummary.prescriptions} prescription(s) recorded`
                            : item.id === 'lab'
                            ? `${recordsSummary.labReports} lab report(s) available`
                            : item.id === 'summaries'
                            ? `${recordsSummary.consultations} clinic summar(ies)`
                            : `${recordsSummary.documentsCount} synced document(s)`}
                        </Text>
                      </View>

                      <Animated.View
                        style={[
                          styles.cardArrowCircle,
                          {
                            backgroundColor: item.arrowBg,
                            transform: [
                              {
                                scale: arrowAnim.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [1, 1.25],
                                }),
                              },
                              {
                                translateX: arrowAnim.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [0, 4],
                                }),
                              },
                            ],
                          },
                        ]}
                      >
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color="#FFFFFF"
                        />
                      </Animated.View>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}
