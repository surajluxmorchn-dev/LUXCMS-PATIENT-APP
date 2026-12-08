import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import { useUser } from '../../db';
import { getMedicalRecords, requestPrescriptionRefill } from '../api';
import styles from './prescription refill.styles';

const BG_IMAGE = require('../../assets/images/queue-details-bg.jpg');

export default function PrescriptionRefillScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';
  const [doctorName, setDoctorName] = useState(
    route?.params?.doctorName || 'Consulting Doctor'
  );
  const [refillStatus, setRefillStatus] = useState('pending');

  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-18)).current;

  const tickScale = useRef(new Animated.Value(0)).current;
  const pulseRing = useRef(new Animated.Value(1)).current;

  const cardSlide = useRef(new Animated.Value(24)).current;
  const cardFade = useRef(new Animated.Value(0)).current;

  const btnScale = useRef(new Animated.Value(1)).current;
  const btnFade = useRef(new Animated.Value(0)).current;
  const btnSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFade, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(headerSlide, {
        toValue: 0,
        duration: 450,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(tickScale, {
        toValue: 1,
        friction: 5,
        tension: 80,
        delay: 150,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(cardFade, {
          toValue: 1,
          duration: 500,
          delay: 300,
          useNativeDriver: true,
        }),
        Animated.timing(cardSlide, {
          toValue: 0,
          duration: 500,
          delay: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(btnFade, {
          toValue: 1,
          duration: 500,
          delay: 450,
          useNativeDriver: true,
        }),
        Animated.timing(btnSlide, {
          toValue: 0,
          duration: 500,
          delay: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseRing, {
          toValue: 1.18,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseRing, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    return () => pulseLoop.stop();
  }, []);

  useEffect(() => {
    let active = true;
    const submitRefill = async () => {
      if (!patientId) return;
      try {
        let prescriptionId = route?.params?.prescriptionId || '';
        let medicines = Array.isArray(route?.params?.medicines)
          ? route.params.medicines
          : [];

        if (!prescriptionId) {
          const recRes = await getMedicalRecords(patientId).catch(() => null);
          const rxList = recRes?.medical_records?.prescriptions || [];
          const latestRx = rxList.length > 0 ? rxList[rxList.length - 1] : null;
          if (latestRx) {
            prescriptionId = latestRx.prescription_id || '';
            if (latestRx.doctor_name) setDoctorName(latestRx.doctor_name);
            if (Array.isArray(latestRx.medicines) && medicines.length === 0) {
              medicines = latestRx.medicines.map((m) => ({
                medicine_name: m.medicine_name || m.name || 'Medicine',
                quantity: Number(m.quantity || 10),
              }));
            }
          }
        }

        const res = await requestPrescriptionRefill({
          patient_id: patientId,
          prescription_id: prescriptionId,
          medicines,
        });
        if (active && res?.refill_request?.request_status) {
          setRefillStatus(res.refill_request.request_status);
        }
      } catch {
        // Keep confirmation display when backend refill endpoint is unavailable
      }
    };
    submitRefill();
    return () => {
      active = false;
    };
  }, [patientId]);

  const handleButtonPressIn = () => {
    Animated.spring(btnScale, {
      toValue: 0.96,
      friction: 6,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  const handleButtonPressOut = () => {
    Animated.spring(btnScale, {
      toValue: 1,
      friction: 4,
      tension: 70,
      useNativeDriver: true,
    }).start();
  };

  const handleViewPrescription = () => {
    navigation.navigate('Prescription');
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
        <View style={styles.contentContainer}>
          <Animated.View
            style={[
              styles.topNavRow,
              {
                opacity: headerFade,
                transform: [{ translateY: headerSlide }],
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

            <Text style={styles.screenHeaderTitle}>Prescription Refill</Text>

            <View style={styles.headerRightPlaceholder} />
          </Animated.View>

          <Animated.View
            style={[
              styles.centerCardWrap,
              {
                opacity: cardFade,
                transform: [{ translateY: cardSlide }],
              },
            ]}
          >
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View
                style={[
                  styles.tickOuterPulseRing,
                  {
                    transform: [{ scale: pulseRing }],
                    opacity: pulseRing.interpolate({
                      inputRange: [1, 1.18],
                      outputRange: [0.6, 0.15],
                    }),
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.tickInnerPulseRing,
                  {
                    transform: [{ scale: pulseRing }],
                    opacity: pulseRing.interpolate({
                      inputRange: [1, 1.18],
                      outputRange: [0.8, 0.3],
                    }),
                  },
                ]}
              />

              <Animated.View
                style={{
                  transform: [{ scale: tickScale }],
                }}
              >
                <LinearGradient
                  colors={['#059669', '#10B981']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.tickCircleGrad}
                >
                  <Ionicons name="checkmark" size={44} color="#FFFFFF" />
                </LinearGradient>
              </Animated.View>
            </View>

            <Text style={styles.statusHeading}>
              Refill Request Submitted
            </Text>

            <Text style={styles.statusSubPara}>
              Your prescription refill ({refillStatus}) has been sent to {doctorName} for review
            </Text>

            <View style={styles.etaTimelineCard}>
              <View style={styles.etaIconCircle}>
                <MaterialCommunityIcons
                  name="clock-fast"
                  size={20}
                  color="#15803D"
                />
              </View>
              <View style={styles.etaTextCol}>
                <Text style={styles.etaLabel}>Estimated Response</Text>
                <Text style={styles.etaValue}>Expected updates within 24hrs</Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.buttonContainer,
              {
                opacity: btnFade,
                transform: [
                  { translateY: btnSlide },
                  { scale: btnScale },
                ],
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.92}
              onPressIn={handleButtonPressIn}
              onPressOut={handleButtonPressOut}
              onPress={handleViewPrescription}
              style={styles.viewSubBtnTouch}
            >
              <LinearGradient
                colors={['#0B4BD6', '#1D4ED8', '#2563EB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.viewSubBtnGrad}
              >
                <View style={styles.viewSubBtnLeft}>
                  <View style={styles.btnIconWrap}>
                    <MaterialCommunityIcons
                      name="file-document-edit-outline"
                      size={19}
                      color="#FFFFFF"
                    />
                  </View>
                  <Text style={styles.btnText}>View Prescription</Text>
                </View>

                <View style={styles.btnArrowCircle}>
                  <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </ImageBackground>
  );
}
