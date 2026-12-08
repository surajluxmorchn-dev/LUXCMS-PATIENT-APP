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
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import { useUser } from '../../db';
import { getMedicalRecords } from '../api';
import styles from './clinical details.styles';

const BG_IMAGE = require('../../assets/images/clinical-details-bg.jpg');

const HEADACHE_IMG = require('../../assets/images/clinical-card-headache-clean.png');
const VIRUS_IMG = require('../../assets/images/clinical-card-virus-clean.png');
const ECG_IMG = require('../../assets/images/clinical-card-ecg-clean.png');
const PILLS_IMG = require('../../assets/images/clinical-card-pills-clean.png');
const CALENDAR_IMG = require('../../assets/images/clinical-card-calendar-clean.png');

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ClinicalDetailsScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';

  const [consultation, setConsultation] = useState(route?.params?.consultation || null);
  const [prescription, setPrescription] = useState(route?.params?.prescription || null);

  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const card3Anim = useRef(new Animated.Value(0)).current;
  const card4Anim = useRef(new Animated.Value(0)).current;
  const card5Anim = useRef(new Animated.Value(0)).current;

  const topNavAnim = useRef(new Animated.Value(0)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(topNavAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.stagger(280, [
      Animated.timing(card1Anim, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(card2Anim, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(card3Anim, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(card4Anim, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(card5Anim, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    let active = true;
    const loadClinical = async () => {
      if (!patientId) return;
      try {
        const res = await getMedicalRecords(patientId);
        if (!active) return;
        const consultations =
          res?.medical_records?.consultations ||
          res?.consultations ||
          [];
        const prescriptions =
          res?.medical_records?.prescriptions ||
          res?.prescriptions ||
          [];
        if (Array.isArray(consultations) && consultations.length > 0) {
          setConsultation(consultations[0]);
        }
        if (Array.isArray(prescriptions) && prescriptions.length > 0) {
          setPrescription(prescriptions[0]);
        }
      } catch {
        // Leave null if backend clinical endpoint is unavailable
      }
    };
    loadClinical();
    return () => {
      active = false;
    };
  }, [patientId]);

  const chiefComplaintText =
    consultation?.chief_complaint || 'No chief complaint recorded';
  const diagnosisText = consultation?.diagnosis || 'No diagnosis recorded';
  const vitals = consultation?.vitals || {};
  const vitalsText = `Temperature: ${vitals.temperature || '--'}\nBP: ${vitals.bp || '--'}  Pulse: ${vitals.pulse || '--'}`;
  const treatmentPlanText =
    consultation?.treatment_plan || 'No treatment plan recorded';
  const followUpText =
    consultation?.follow_up || 'No follow-up notes recorded';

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
              styles.topNavRow,
              {
                opacity: topNavAnim,
                transform: [
                  {
                    translateY: topNavAnim.interpolate({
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
            <Text style={styles.screenTitle}>Clinical Details</Text>
            <Text style={styles.screenSubtitle}>Patient Medical Information</Text>
          </Animated.View>

          <View style={styles.cardsContainer}>
            <Animated.View
              style={[
                styles.infoCard,
                {
                  opacity: card1Anim.interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, 0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: card1Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-SCREEN_WIDTH * 1.25, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.cardIconGlow}>
                <LinearGradient
                  colors={['#38BDF8', '#0066FF']}
                  style={styles.cardIconCircle}
                >
                  <MaterialCommunityIcons
                    name="clipboard-text-outline"
                    size={22}
                    color="#FFFFFF"
                  />
                </LinearGradient>
              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Chief Complaint</Text>
                <Text style={styles.cardSubtitle}>{chiefComplaintText}</Text>
              </View>

              <Image source={HEADACHE_IMG} style={styles.cardGraphic} />

              <View style={styles.chevronWrap}>
                <Ionicons name="chevron-forward" size={18} color="#0066FF" />
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.infoCard,
                {
                  opacity: card2Anim.interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, 0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: card2Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [SCREEN_WIDTH * 1.25, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.cardIconGlow}>
                <LinearGradient
                  colors={['#38BDF8', '#0066FF']}
                  style={styles.cardIconCircle}
                >
                  <MaterialCommunityIcons
                    name="stethoscope"
                    size={22}
                    color="#FFFFFF"
                  />
                </LinearGradient>
              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Diagnosis</Text>
                <Text style={styles.cardSubtitle}>{diagnosisText}</Text>
              </View>

              <Image source={VIRUS_IMG} style={styles.cardGraphic} />

              <View style={styles.chevronWrap}>
                <Ionicons name="chevron-forward" size={18} color="#0066FF" />
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.infoCard,
                {
                  opacity: card3Anim.interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, 0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: card3Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-SCREEN_WIDTH * 1.25, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.cardIconGlow}>
                <LinearGradient
                  colors={['#38BDF8', '#0066FF']}
                  style={styles.cardIconCircle}
                >
                  <MaterialCommunityIcons
                    name="file-document-outline"
                    size={22}
                    color="#FFFFFF"
                  />
                </LinearGradient>
              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Clinical Findings</Text>
                <Text style={styles.cardSubtitle}>{vitalsText}</Text>
              </View>

              <Image source={ECG_IMG} style={styles.cardGraphic} />

              <View style={styles.chevronWrap}>
                <Ionicons name="chevron-forward" size={18} color="#0066FF" />
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.infoCard,
                {
                  opacity: card4Anim.interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, 0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: card4Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [SCREEN_WIDTH * 1.25, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() =>
                  navigation.navigate('PrescribedMedicinesScreen', {
                    prescription,
                    consultation,
                  })
                }
                style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <View style={styles.cardIconGlow}>
                  <LinearGradient
                    colors={['#38BDF8', '#0066FF']}
                    style={styles.cardIconCircle}
                  >
                    <MaterialCommunityIcons
                      name="pill"
                      size={22}
                      color="#FFFFFF"
                    />
                  </LinearGradient>
                </View>

                <View style={styles.verticalDivider} />

                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>Treatment Plan</Text>
                  <Text style={styles.cardSubtitle}>{treatmentPlanText}</Text>
                </View>

                <Image source={PILLS_IMG} style={styles.cardGraphic} />

                <View style={styles.chevronWrap}>
                  <Ionicons name="chevron-forward" size={18} color="#0066FF" />
                </View>
              </TouchableOpacity>
            </Animated.View>

            <Animated.View
              style={[
                styles.infoCard,
                {
                  opacity: card5Anim.interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, 0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: card5Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-SCREEN_WIDTH * 1.25, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() =>
                  navigation.navigate('FollowUpScreen', {
                    consultation,
                    doctorId: consultation?.doctor_id || '',
                    followUpNote: followUpText,
                  })
                }
                style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}
              >
                <View style={styles.cardIconGlow}>
                  <LinearGradient
                    colors={['#38BDF8', '#0066FF']}
                    style={styles.cardIconCircle}
                  >
                    <Ionicons
                      name="calendar"
                      size={20}
                      color="#FFFFFF"
                    />
                  </LinearGradient>
                </View>

                <View style={styles.verticalDivider} />

                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>Follow-up</Text>
                  <Text style={styles.cardSubtitle}>{followUpText}</Text>
                </View>

                <Image source={CALENDAR_IMG} style={styles.cardGraphic} />

                <View style={styles.chevronWrap}>
                  <Ionicons name="chevron-forward" size={18} color="#0066FF" />
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}
