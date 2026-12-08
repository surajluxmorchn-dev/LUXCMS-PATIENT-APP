import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../../db';
import { getMedicalHistory, showAlert } from '../api';
import { downloadMedicalRecordPdf } from '../../utils/pdfService';
import styles from './medical history.styles';

const BG_IMAGE = require('../../assets/images/medical-records-bg.jpg');

const HISTORY_CATEGORIES = [
  {
    id: 'consultation',
    title: 'Past Consultation',
    count: '0 Records',
    icon: 'chatbubbles-outline',
    color: '#0066FF',
    gradient: ['#38BDF8', '#0066FF'],
    badgeBg: '#EFF6FF',
    badgeBorder: '#BFDBFE',
    details: 'No past consultations found.',
  },
  {
    id: 'medication',
    title: 'Medication',
    count: '0 Records',
    icon: 'medkit-outline',
    color: '#10B981',
    gradient: ['#34D399', '#059669'],
    badgeBg: '#ECFDF5',
    badgeBorder: '#A7F3D0',
    details: 'No prescribed medications found.',
  },
  {
    id: 'allergies',
    title: 'Allergies',
    count: '0 Records',
    icon: 'shield-checkmark-outline',
    color: '#F59E0B',
    gradient: ['#FBBF24', '#D97706'],
    badgeBg: '#FFFBEB',
    badgeBorder: '#FDE68A',
    details: 'No allergies recorded.',
  },
  {
    id: 'chronic',
    title: 'Chronic Condition',
    count: '0 Records',
    icon: 'heart-outline',
    color: '#E11D48',
    gradient: ['#FB7185', '#E11D48'],
    badgeBg: '#FFF1F2',
    badgeBorder: '#FECDD3',
    details: 'No chronic conditions recorded.',
  },
  {
    id: 'refill',
    title: 'Prescription Refill',
    count: '0 Records',
    icon: 'repeat-outline',
    color: '#8B5CF6',
    gradient: ['#A78BFA', '#7C3AED'],
    badgeBg: '#F5F3FF',
    badgeBorder: '#DDD6FE',
    details: 'No prescription refill requests found.',
  },
];

const formatRecordCount = (n) => `${n} ${n === 1 ? 'Record' : 'Records'}`;

const mergeMedicalHistory = (payload) => {
  const root = payload?.medical_history || payload || {};
  const consultations = Array.isArray(root.consultations || root.past_consultations)
    ? root.consultations || root.past_consultations
    : [];
  const medications = Array.isArray(root.prescriptions || root.medications)
    ? root.prescriptions || root.medications
    : [];
  const allergies = Array.isArray(root.allergies) ? root.allergies : [];
  const chronic = Array.isArray(root.chronic_conditions) ? root.chronic_conditions : [];
  const refills = Array.isArray(root.refill_requests) ? root.refill_requests : [];

  return HISTORY_CATEGORIES.map((cat) => {
    if (cat.id === 'consultation') {
      const details = consultations
        .map((c, idx) => `Visit ${idx + 1}: ${c.diagnosis || c.chief_complaint || 'Consultation'}`)
        .join('\n') || 'No past consultations found.';
      return { ...cat, count: formatRecordCount(consultations.length), details };
    }
    if (cat.id === 'medication') {
      const meds = medications.flatMap((rx) => (Array.isArray(rx.medicines) ? rx.medicines : [rx]));
      const details = meds
        .map((m, idx) => `${idx + 1}. ${m.medicine_name || m.name || 'Medication'}`)
        .join('\n') || 'No prescribed medications found.';
      return { ...cat, count: formatRecordCount(meds.length), details };
    }
    if (cat.id === 'allergies') {
      const details = allergies
        .map((a) => `Allergen: ${a.allergen}\nSeverity: ${a.severity}\nPrecautions: ${a.precautions || '-'}`)
        .join('\n\n') || 'No allergies recorded.';
      return { ...cat, count: formatRecordCount(allergies.length), details };
    }
    if (cat.id === 'chronic') {
      const details = chronic
        .map((ch) => `Condition: ${ch.condition_name}\nVitals: ${ch.recorded_vitals || '-'}\nRecommendation: ${ch.recommendations || '-'}`)
        .join('\n\n') || 'No chronic conditions recorded.';
      return { ...cat, count: formatRecordCount(chronic.length), details };
    }
    if (cat.id === 'refill') {
      const details = refills
        .map((rf, idx) => `Refill ${idx + 1}: ${rf.prescription_id || rf.refill_request_id} (${rf.request_status || 'pending'})`)
        .join('\n') || 'No prescription refill requests found.';
      return { ...cat, count: formatRecordCount(refills.length), details };
    }
    return cat;
  });
};

export default function MedicalHistoryScreen({ navigation }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';
  const [categories, setCategories] = useState(HISTORY_CATEGORIES);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const underlineAnim = useRef(new Animated.Value(0)).current;
  const pulseDotAnim = useRef(new Animated.Value(1)).current;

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

  const badge1Anim = useRef(new Animated.Value(0)).current;
  const badge2Anim = useRef(new Animated.Value(0)).current;
  const badge3Anim = useRef(new Animated.Value(0)).current;
  const badge4Anim = useRef(new Animated.Value(0)).current;
  const badge5Anim = useRef(new Animated.Value(0)).current;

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
  const badgeAnims = [badge1Anim, badge2Anim, badge3Anim, badge4Anim, badge5Anim];
  const pressAnims = [press1Anim, press2Anim, press3Anim, press4Anim, press5Anim];
  const arrowAnims = [arrow1Anim, arrow2Anim, arrow3Anim, arrow4Anim, arrow5Anim];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(underlineAnim, {
        toValue: 1,
        duration: 600,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    cardAnims.forEach((anim, i) => {
      const delay = 160 + i * 140;

      Animated.timing(anim, {
        toValue: 1,
        duration: 650,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      Animated.spring(iconAnims[i], {
        toValue: 1,
        delay: delay + 180,
        friction: 4,
        tension: 65,
        useNativeDriver: true,
      }).start();

      Animated.timing(badgeAnims[i], {
        toValue: 1,
        duration: 450,
        delay: delay + 220,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    });

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseDotAnim, {
          toValue: 1.35,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseDotAnim, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      if (!patientId) return;
      try {
        const res = await getMedicalHistory(patientId);
        if (active && res) {
          setCategories(mergeMedicalHistory(res));
        }
      } catch {
        // Keep fallback categories if medical-history backend endpoint is unavailable
      }
    };
    loadHistory();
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
      if (item.id === 'refill') {
        navigation.navigate('PrescriptionRefillScreen');
        return;
      }
      showAlert(
        item.title,
        `${item.count}\n\n${item.details}`,
        [
          { text: 'Close', style: 'cancel' },
          {
            text: 'Download Summary',
            onPress: async () => {
              try {
                await downloadMedicalRecordPdf({
                  patientName: userData?.fullName || 'Patient',
                  patientId: patientId || '-',
                  title: item.title,
                  count: item.count,
                  details: item.details,
                });
              } catch {
                showAlert('Download Failed', 'Unable to generate Medical Record PDF.');
              }
            },
          },
        ]
      );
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
        <View style={styles.contentWrap}>
          <View>
            <Animated.View
              style={[
                styles.topNavRow,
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
            </Animated.View>

            <Animated.View
              style={[
                styles.titleSection,
                {
                  opacity: headerAnim,
                  transform: [
                    {
                      translateY: headerAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-16, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.screenTitleDark}>Medical{'\n'}History</Text>
              <Text style={styles.screenSubtitle}>
                Patient Clinical & Health Timeline
              </Text>
              <Animated.View
                style={[
                  styles.titleUnderline,
                  {
                    transform: [
                      {
                        scaleX: underlineAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 1],
                        }),
                      },
                    ],
                  },
                ]}
              />
            </Animated.View>
          </View>

          <View style={styles.cardsContainer}>
            {categories.map((item, index) => {
              const cardAnim = cardAnims[index];
              const iconAnim = iconAnims[index];
              const badgeAnim = badgeAnims[index];
              const pressAnim = pressAnims[index];
              const arrowAnim = arrowAnims[index];

              return (
                <Animated.View
                  key={item.id}
                  style={[
                    styles.historyCard,
                    {
                      opacity: cardAnim.interpolate({
                        inputRange: [0, 0.25, 1],
                        outputRange: [0, 0.8, 1],
                      }),
                      transform: [
                        {
                          scaleX: cardAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.75, 1],
                          }),
                        },
                        {
                          scaleY: cardAnim.interpolate({
                            inputRange: [0, 0.7, 1],
                            outputRange: [0.15, 1.05, 1],
                          }),
                        },
                        {
                          translateY: cardAnim.interpolate({
                            inputRange: [0, 0.7, 1],
                            outputRange: [45, -5, 0],
                          }),
                        },
                        {
                          scale: pressAnim,
                        },
                      ],
                    },
                  ]}
                >
                  <Animated.View
                    style={[
                      styles.cardIndicator,
                      {
                        backgroundColor: item.color,
                        transform: [
                          {
                            scaleY: cardAnim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, 1],
                            }),
                          },
                        ],
                      },
                    ]}
                  />

                  <Animated.View
                    style={{
                      transform: [
                        {
                          scale: iconAnim.interpolate({
                            inputRange: [0, 0.8, 1],
                            outputRange: [0.2, 1.3, 1],
                          }),
                        },
                        {
                          rotate: iconAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['-45deg', '0deg'],
                          }),
                        },
                      ],
                    }}
                  >
                    <LinearGradient
                      colors={item.gradient}
                      style={styles.iconGlowWrap}
                    >
                      <Ionicons name={item.icon} size={22} color="#FFFFFF" />
                    </LinearGradient>
                  </Animated.View>

                  <View style={styles.verticalDivider} />

                  <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Animated.View
                      style={[
                        styles.recordBadgeRow,
                        {
                          opacity: badgeAnim,
                          transform: [
                            {
                              translateX: badgeAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [-18, 0],
                              }),
                            },
                          ],
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.recordPill,
                          {
                            backgroundColor: item.badgeBg,
                            borderColor: item.badgeBorder,
                          },
                        ]}
                      >
                        <Animated.View
                          style={[
                            styles.recordPillDot,
                            {
                              backgroundColor: item.color,
                              transform: [{ scale: pulseDotAnim }],
                            },
                          ]}
                        />
                        <Text
                          style={[
                            styles.recordPillText,
                            { color: item.color },
                          ]}
                        >
                          {item.count}
                        </Text>
                      </View>
                    </Animated.View>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPressIn={() => handlePressIn(index)}
                    onPressOut={() => handlePressOut(index)}
                    onPress={() => handleCardPress(item, index)}
                  >
                    <Animated.View
                      style={[
                        styles.arrowCircle,
                        {
                          backgroundColor: item.color,
                          transform: [
                            {
                              scale: arrowAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [1, 1.25],
                              }),
                            },
                            {
                              rotate: arrowAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: ['0deg', '45deg'],
                              }),
                            },
                          ],
                        },
                      ]}
                    >
                      <Ionicons
                        name="chevron-forward"
                        size={17}
                        color="#FFFFFF"
                      />
                    </Animated.View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}
