import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  Animated,
  Easing,
  StatusBar,
  Alert,
  Vibration,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Ionicons,
  Feather,
  MaterialCommunityIcons,
  FontAwesome5,
} from '@expo/vector-icons';
import { useUser } from '../../db';
import { checkInQueue, getMyAppointments, getQueueStatus } from '../api';
import styles from './queue status.styles';
import { moderateScale } from '../../utils/responsive';

const BG_IMAGE = require('../../assets/images/queue-bg.jpg');
const DOCTOR_AVATAR = require('../../assets/images/queue-doctor-avatar.png');

export default function QueueStatusScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientName = route?.params?.userName || userData?.fullName || 'Patient';
  const patientId = userData?.patientId || '';

  const [queueItem, setQueueItem] = useState(null);
  const [doctorName, setDoctorName] = useState('Consulting Doctor');
  const [doctorRole, setDoctorRole] = useState('Specialist');
  const [tokenNumber, setTokenNumber] = useState('--');
  const [nowServing, setNowServing] = useState('--');
  const [patientsWaiting, setPatientsWaiting] = useState(0);
  const [estimatedWait, setEstimatedWait] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const screenFadeAnim = useRef(new Animated.Value(0)).current;
  const topNavAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const ecgPulseAnim = useRef(new Animated.Value(1)).current;
  const doctorCardAnim = useRef(new Animated.Value(0)).current;
  const tokenCardAnim = useRef(new Animated.Value(0)).current;
  const statLeftAnim = useRef(new Animated.Value(0)).current;
  const statRightAnim = useRef(new Animated.Value(0)).current;
  const waitTimeAnim = useRef(new Animated.Value(0)).current;
  const buttonsAnim = useRef(new Animated.Value(0)).current;

  const btnPressScale = useRef(new Animated.Value(1)).current;
  const refreshSpin = useRef(new Animated.Value(0)).current;
  const toastSlideAnim = useRef(new Animated.Value(-120)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(ecgPulseAnim, {
          toValue: 1.25,
          duration: 160,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ecgPulseAnim, {
          toValue: 1,
          duration: 140,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ecgPulseAnim, {
          toValue: 1.15,
          duration: 160,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ecgPulseAnim, {
          toValue: 1,
          duration: 200,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(700),
      ])
    ).start();

    Animated.timing(screenFadeAnim, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();

    Animated.stagger(80, [
      Animated.spring(topNavAnim, {
        toValue: 1,
        friction: 7,
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.spring(titleAnim, {
        toValue: 1,
        friction: 7,
        tension: 48,
        useNativeDriver: true,
      }),
      Animated.spring(doctorCardAnim, {
        toValue: 1,
        friction: 6,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.spring(tokenCardAnim, {
        toValue: 1,
        friction: 5,
        tension: 42,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(statLeftAnim, {
          toValue: 1,
          friction: 6,
          tension: 48,
          useNativeDriver: true,
        }),
        Animated.spring(statRightAnim, {
          toValue: 1,
          friction: 6,
          tension: 48,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(waitTimeAnim, {
        toValue: 1,
        friction: 7,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.spring(buttonsAnim, {
        toValue: 1,
        friction: 6,
        tension: 45,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const applyQueueData = (data) => {
    const q =
      data?.queue ||
      (Array.isArray(data?.queues) ? data.queues[0] : null) ||
      (Array.isArray(data) ? data[0] : data);
    if (!q || typeof q !== 'object') return;
    setQueueItem(q);
    if (q.doctor_name) setDoctorName(q.doctor_name);
    if (q.doctor_designation || q.designation || q.department_name) {
      setDoctorRole(q.doctor_designation || q.designation || q.department_name);
    }
    if (q.token_number) setTokenNumber(String(q.token_number));
    if (q.now_serving || data?.now_serving) {
      setNowServing(String(q.now_serving || data.now_serving));
    }
    const waitingCount =
      q.patients_waiting ?? data?.patients_waiting ?? q.patients_ahead ?? data?.patients_ahead;
    if (waitingCount !== undefined) {
      setPatientsWaiting(Number(waitingCount));
    }
    const waitMins =
      q.estimated_wait_minutes ?? data?.estimated_wait_minutes ?? (waitingCount !== undefined ? Number(waitingCount) * 5 : undefined);
    if (waitMins !== undefined) {
      setEstimatedWait(Number(waitMins));
    }
  };

  const fetchLiveQueue = async () => {
    if (!patientId) return;
    try {
      const res = await getQueueStatus({
        patient_id: patientId,
        queue_id: route?.params?.queueId,
        doctor_id: route?.params?.doctorId,
      });
      applyQueueData(res);
    } catch {
      try {
        let targetDoctorId = route?.params?.doctorId || '';
        let targetAppointmentId = route?.params?.appointmentId || '';
        if (!targetDoctorId) {
          const aptsRes = await getMyAppointments(patientId).catch(() => []);
          const aptList = Array.isArray(aptsRes)
            ? aptsRes
            : aptsRes?.appointments || aptsRes?.data || [];
          const activeApt = aptList.find(
            (a) =>
              String(a.status || '').toUpperCase() !== 'CANCELLED' &&
              String(a.status || '').toUpperCase() !== 'COMPLETED'
          );
          if (activeApt) {
            targetDoctorId = activeApt.doctor_id || '';
            targetAppointmentId = activeApt.appointment_id || '';
          }
        }
        if (targetDoctorId) {
          const genRes = await checkInQueue({
            patient_id: patientId,
            appointment_id: targetAppointmentId || undefined,
            doctor_id: targetDoctorId,
          });
          applyQueueData(genRes);
          const refreshed = await getQueueStatus({
            patient_id: patientId,
            doctor_id: targetDoctorId,
          }).catch(() => null);
          if (refreshed) applyQueueData(refreshed);
        }
      } catch {
        // No active appointment or queue available
      }
    }
  };

  useEffect(() => {
    fetchLiveQueue();
    const intervalId = setInterval(fetchLiveQueue, 10000);
    return () => clearInterval(intervalId);
  }, [patientId]);

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);

    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      try {
        Vibration.vibrate(40);
      } catch (e) {}
    }

    Animated.sequence([
      Animated.timing(btnPressScale, {
        toValue: 0.94,
        duration: 90,
        useNativeDriver: true,
      }),
      Animated.timing(btnPressScale, {
        toValue: 1,
        duration: 110,
        useNativeDriver: true,
      }),
    ]).start();

    refreshSpin.setValue(0);
    Animated.timing(refreshSpin, {
      toValue: 1,
      duration: 700,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();

    await fetchLiveQueue();
    setIsRefreshing(false);

    Animated.spring(toastSlideAnim, {
      toValue: 0,
      friction: 7,
      tension: 50,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(toastSlideAnim, {
        toValue: -120,
        duration: 350,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }, 2400);
  };

  const handleViewQueueDetails = () => {
    navigation.navigate('QueueDetails', {
      userName: patientName,
      queueId: queueItem?.queue_id || route?.params?.queueId,
      queueItem,
      doctorName,
      doctorRole,
    });
  };

  const spinInterpolation = refreshSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const topNavTranslateY = topNavAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 0],
  });

  const titleTranslateY = titleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-16, 0],
  });

  const doctorCardTranslateY = doctorCardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  const tokenCardTranslateY = tokenCardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [26, 0],
  });

  const statLeftTranslateX = statLeftAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-32, 0],
  });

  const statRightTranslateX = statRightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [32, 0],
  });

  const waitTimeTranslateY = waitTimeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  const buttonsTranslateY = buttonsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [28, 0],
  });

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

      <Animated.View
        style={[
          styles.toastContainer,
          { transform: [{ translateY: toastSlideAnim }] },
        ]}
      >
        <View style={styles.toastCard}>
          <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          <View style={styles.toastTextCol}>
            <Text style={styles.toastTitle}>Queue Status Updated</Text>
            <Text style={styles.toastSub}>Latest queue data refreshed just now</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View style={[styles.safeArea, { opacity: screenFadeAnim }]}>
        <View style={styles.fixedContent}>
          <Animated.View
            style={[
              styles.topNavRow,
              {
                opacity: topNavAnim,
                transform: [{ translateY: topNavTranslateY }],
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
                opacity: titleAnim,
                transform: [
                  { translateY: titleTranslateY },
                  {
                    scale: titleAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.94, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.screenTitle}>Live Queue Status</Text>
            <View style={styles.subtitleRow}>
              <View style={styles.subtitleLine} />
              <Text style={styles.subtitleText}>Your Health, Our Priority</Text>
              <View style={styles.subtitleLine} />
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.doctorCard,
              {
                opacity: doctorCardAnim,
                transform: [
                  { translateY: doctorCardTranslateY },
                  {
                    scale: doctorCardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.93, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.doctorCardInner}>
              <View style={styles.avatarRingContainer}>
                <View style={styles.avatarOuterGlow}>
                  <Image source={DOCTOR_AVATAR} style={styles.avatarImg} />
                </View>
                <View style={styles.avatarPlusBadge}>
                  <Ionicons name="add" size={13} color="#FFFFFF" />
                </View>
              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.doctorInfoCol}>
                <Text style={styles.doctorName}>{doctorName}</Text>
                <Text style={styles.doctorRole}>{doctorRole}</Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.tokenHeroCard,
              {
                opacity: tokenCardAnim,
                transform: [
                  { translateY: tokenCardTranslateY },
                  {
                    scale: tokenCardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.88, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.tokenFloatingBadge}>
              <LinearGradient
                colors={['#0052D4', '#2563EB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.tokenBadgeGrad}
              >
                <MaterialCommunityIcons
                  name="ticket-confirmation-outline"
                  size={15}
                  color="#FFFFFF"
                />
                <Text style={styles.tokenBadgeText}>Your Token Number</Text>
              </LinearGradient>
            </View>

            <Text style={styles.tokenHeroNumber}>{tokenNumber}</Text>
          </Animated.View>

          <View style={styles.statsRow}>
            <Animated.View
              style={[
                styles.statCard,
                { marginRight: 8 },
                {
                  opacity: statLeftAnim,
                  transform: [{ translateX: statLeftTranslateX }],
                },
              ]}
            >
              <View
                style={[
                  styles.statIconBox,
                  { backgroundColor: 'rgba(224, 242, 254, 0.75)' },
                ]}
              >
                <Ionicons name="people" size={20} color="#0284C7" />
              </View>
              <View style={styles.statTextCol}>
                <Text style={styles.statLabel}>Now Serving</Text>
                <Text style={styles.statValueServing}>{nowServing}</Text>
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.statCard,
                { marginLeft: 8 },
                {
                  opacity: statRightAnim,
                  transform: [{ translateX: statRightTranslateX }],
                },
              ]}
            >
              <View
                style={[
                  styles.statIconBox,
                  { backgroundColor: 'rgba(243, 232, 255, 0.75)' },
                ]}
              >
                <MaterialCommunityIcons
                  name="timer-sand"
                  size={20}
                  color="#7C3AED"
                />
              </View>
              <View style={styles.statTextCol}>
                <Text style={styles.statLabel}>Patients Waiting</Text>
                <Text style={styles.statValueWaiting}>{patientsWaiting}</Text>
              </View>
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.waitTimeCard,
              {
                opacity: waitTimeAnim,
                transform: [
                  { translateY: waitTimeTranslateY },
                  {
                    scale: waitTimeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.95, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.waitClockIconPill}>
              <Ionicons name="time" size={22} color="#0066FF" />
            </View>

            <View style={styles.waitDivider} />

            <View style={styles.waitTextCol}>
              <Text style={styles.waitLabel}>Estimated Wait Time</Text>
              <Text style={styles.waitValue}>~{estimatedWait} minutes</Text>
            </View>
          </Animated.View>

          <Animated.View
            style={[
              styles.buttonsContainer,
              {
                opacity: buttonsAnim,
                transform: [
                  { translateY: buttonsTranslateY },
                  {
                    scale: buttonsAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.95, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Animated.View style={{ transform: [{ scale: btnPressScale }] }}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleRefresh}
                style={styles.refreshBtnTouchable}
              >
                <LinearGradient
                  colors={['#0052D4', '#2563EB']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.refreshBtnGrad}
                >
                  <Animated.View
                    style={[
                      styles.refreshBtnIconWrap,
                      { transform: [{ rotate: spinInterpolation }] },
                    ]}
                  >
                    <Ionicons name="reload" size={18} color="#FFFFFF" />
                  </Animated.View>
                  <Text style={styles.refreshBtnText}>Refresh</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleViewQueueDetails}
              style={styles.detailsBtnTouchable}
            >
              <View style={styles.detailsBtnCenterContent}>
                <Text style={styles.detailsBtnText}>View Queue Details</Text>
                <Ionicons name="arrow-forward" size={17} color="#0066FF" style={styles.detailsBtnArrow} />
              </View>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}
