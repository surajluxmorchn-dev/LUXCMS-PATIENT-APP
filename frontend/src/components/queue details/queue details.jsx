import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import { useUser } from '../../db';
import { getQueueDetails } from '../api';
import { wp, hp, fontScale, moderateScale } from '../../utils/responsive';
import styles from './queue details.styles';

const BG_IMAGE = require('../../assets/images/queue-details-bg.jpg');
const WALKING_BOY = require('../../assets/images/walking-boy.png');

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CANVAS_WIDTH = Math.min(SCREEN_WIDTH, 480) - wp(9);

const X1 = CANVAS_WIDTH * 0.44;
const X2 = CANVAS_WIDTH * 0.12;
const X3 = CANVAS_WIDTH * 0.44;
const X4 = CANVAS_WIDTH * 0.12;
const X5 = CANVAS_WIDTH * 0.46;

const Y1 = moderateScale(38);
const Y2 = moderateScale(126);
const Y3 = moderateScale(214);
const Y4 = moderateScale(302);
const Y5 = moderateScale(390);

const startX = CANVAS_WIDTH * 0.25;
const startY = Y1 - moderateScale(26);
const endX = CANVAS_WIDTH * 0.30;
const endY = Y5 + moderateScale(36);

const serpentinePath = `M ${startX.toFixed(1)} ${startY.toFixed(1)} ` +
  `C ${(startX + 26).toFixed(1)} ${(startY + 12).toFixed(1)}, ${(X1 - 30).toFixed(1)} ${(Y1 - 16).toFixed(1)}, ${X1.toFixed(1)} ${Y1.toFixed(1)} ` +
  `C ${(X1 + 30).toFixed(1)} ${(Y1 + 44).toFixed(1)}, ${(X2 - 30).toFixed(1)} ${(Y2 - 44).toFixed(1)}, ${X2.toFixed(1)} ${Y2.toFixed(1)} ` +
  `C ${(X2 - 30).toFixed(1)} ${(Y2 + 44).toFixed(1)}, ${(X3 + 30).toFixed(1)} ${(Y3 - 44).toFixed(1)}, ${X3.toFixed(1)} ${Y3.toFixed(1)} ` +
  `C ${(X3 + 30).toFixed(1)} ${(Y3 + 44).toFixed(1)}, ${(X4 - 30).toFixed(1)} ${(Y4 - 44).toFixed(1)}, ${X4.toFixed(1)} ${Y4.toFixed(1)} ` +
  `C ${(X4 - 30).toFixed(1)} ${(Y4 + 44).toFixed(1)}, ${(X5 + 30).toFixed(1)} ${(Y5 - 44).toFixed(1)}, ${X5.toFixed(1)} ${Y5.toFixed(1)} ` +
  `C ${(X5 + 20).toFixed(1)} ${(Y5 + 22).toFixed(1)}, ${(endX + 18).toFixed(1)} ${(endY - 12).toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;

const formatClockTime = (rawTs, fallback) => {
  if (!rawTs) return fallback;
  const parsed = new Date(rawTs);
  if (isNaN(parsed.getTime())) return String(rawTs);
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const getQueueStepFromStatus = (status) => {
  const s = String(status || '').toLowerCase().trim();
  if (s === 'completed') return 5;
  if (s === 'consultation') return 4;
  if (s === 'in_queue') return 3;
  if (s === 'checked_in') return 2;
  if (s === 'token_generated') return 1;
  return 0;
};

export default function QueueDetailsScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';
  const initialQueue = route?.params?.queueItem || null;
  const [queueData, setQueueData] = useState(initialQueue);

  const boyX = useRef(new Animated.Value(X1 - moderateScale(18))).current;
  const boyY = useRef(new Animated.Value(Y1 - moderateScale(48))).current;
  const boyBob = useRef(new Animated.Value(0)).current;

  const step1Anim = useRef(new Animated.Value(1)).current;
  const step2Anim = useRef(new Animated.Value(0)).current;
  const step3Anim = useRef(new Animated.Value(0)).current;
  const step4Anim = useRef(new Animated.Value(0)).current;
  const step5Anim = useRef(new Animated.Value(0)).current;

  const topNavAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const reviewBtnAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;
    const loadDetails = async () => {
      if (!patientId && !route?.params?.queueId) return;
      try {
        const res = await getQueueDetails({
          queue_id: route?.params?.queueId || initialQueue?.queue_id,
          patient_id: patientId,
        });
        if (!active) return;
        const item = res?.queue || (Array.isArray(res) ? res[0] : res);
        if (item && typeof item === 'object') {
          setQueueData(item);
        }
      } catch {
        // Fallback to route queueItem or default display
      }
    };
    loadDetails();
    const intervalId = setInterval(loadDetails, 10000);
    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [patientId, route?.params?.queueId]);

  const tokenGeneratedTime = formatClockTime(queueData?.created_at, '--');
  const checkedInTime = formatClockTime(queueData?.checked_in_at, '--');
  const queueDoctorName =
    queueData?.doctor_name || route?.params?.doctorName || 'Consulting Doctor';
  const queueDepartment =
    queueData?.designation ||
    queueData?.doctor_designation ||
    route?.params?.doctorRole ||
    'Specialist';
  const currentStep = getQueueStepFromStatus(queueData?.status);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(boyBob, {
          toValue: -4,
          duration: 250,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(boyBob, {
          toValue: 0,
          duration: 250,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.parallel([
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
    ]).start();
  }, []);

  useEffect(() => {
    animateToStep(currentStep);
  }, [currentStep]);

  const animateToStep = (targetStep) => {
    boyX.setValue(X1 - moderateScale(18));
    boyY.setValue(Y1 - moderateScale(48));
    step1Anim.setValue(targetStep >= 1 ? 1 : 0);
    step2Anim.setValue(0);
    step3Anim.setValue(0);
    step4Anim.setValue(0);
    step5Anim.setValue(0);
    reviewBtnAnim.setValue(0);

    if (targetStep <= 1) {
      return;
    }

    const mid1X = (X1 + X2) / 2 + moderateScale(14);
    const mid1Y = (Y1 + Y2) / 2;

    const mid2X = (X2 + X3) / 2 - moderateScale(14);
    const mid2Y = (Y2 + Y3) / 2;

    const mid3X = (X3 + X4) / 2 + moderateScale(14);
    const mid3Y = (Y3 + Y4) / 2;

    const mid4X = (X4 + X5) / 2 - moderateScale(14);
    const mid4Y = (Y4 + Y5) / 2;

    const steps = [];

    if (targetStep >= 2) {
      steps.push(
        Animated.parallel([
          Animated.timing(boyX, {
            toValue: mid1X - moderateScale(18),
            duration: 380,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(boyY, {
            toValue: mid1Y - moderateScale(48),
            duration: 380,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(boyX, {
            toValue: X2 - moderateScale(18),
            duration: 380,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(boyY, {
            toValue: Y2 - moderateScale(48),
            duration: 380,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.spring(step2Anim, {
          toValue: 1,
          friction: 6,
          tension: 50,
          useNativeDriver: true,
        })
      );
    }

    if (targetStep >= 3) {
      steps.push(
        Animated.parallel([
          Animated.timing(boyX, {
            toValue: mid2X - moderateScale(18),
            duration: 380,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(boyY, {
            toValue: mid2Y - moderateScale(48),
            duration: 380,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(boyX, {
            toValue: X3 - moderateScale(18),
            duration: 380,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(boyY, {
            toValue: Y3 - moderateScale(48),
            duration: 380,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.spring(step3Anim, {
          toValue: 1,
          friction: 6,
          tension: 50,
          useNativeDriver: true,
        })
      );
    }

    if (targetStep >= 4) {
      steps.push(
        Animated.parallel([
          Animated.timing(boyX, {
            toValue: mid3X - moderateScale(18),
            duration: 380,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(boyY, {
            toValue: mid3Y - moderateScale(48),
            duration: 380,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(boyX, {
            toValue: X4 - moderateScale(18),
            duration: 380,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(boyY, {
            toValue: Y4 - moderateScale(48),
            duration: 380,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.spring(step4Anim, {
          toValue: 1,
          friction: 6,
          tension: 50,
          useNativeDriver: true,
        })
      );
    }

    if (targetStep >= 5) {
      steps.push(
        Animated.parallel([
          Animated.timing(boyX, {
            toValue: mid4X - moderateScale(18),
            duration: 380,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(boyY, {
            toValue: mid4Y - moderateScale(48),
            duration: 380,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(boyX, {
            toValue: X5 - moderateScale(18),
            duration: 380,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(boyY, {
            toValue: Y5 - moderateScale(48),
            duration: 380,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.spring(step5Anim, {
          toValue: 1,
          friction: 6,
          tension: 50,
          useNativeDriver: true,
        }),
        Animated.delay(250),
        Animated.spring(reviewBtnAnim, {
          toValue: 1,
          friction: 6,
          tension: 48,
          useNativeDriver: true,
        })
      );
    }

    Animated.sequence(steps).start();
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
        <View style={styles.fixedContent}>
          <Animated.View
            style={[
              styles.topNavRow,
              {
                opacity: topNavAnim,
                transform: [
                  {
                    translateY: topNavAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-20, 0],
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
                opacity: titleAnim,
                transform: [
                  {
                    translateY: titleAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-16, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.screenTitle}>Queue Details</Text>
            <View style={styles.subtitleRow}>
              <View style={styles.subtitleLine} />
              <Text style={styles.subtitleText}>Track your queue status in real-time</Text>
              <View style={styles.subtitleLine} />
            </View>
          </Animated.View>

          <View style={styles.timelineCanvas}>
            <Svg width={CANVAS_WIDTH} height={moderateScale(440)} style={styles.svgOverlay}>
              <Defs>
                <SvgLinearGradient id="serpentineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0%" stopColor="#00C6FF" stopOpacity="0.95" />
                  <Stop offset="30%" stopColor="#0072FF" stopOpacity="0.9" />
                  <Stop offset="70%" stopColor="#2563EB" stopOpacity="0.9" />
                  <Stop offset="100%" stopColor="#0052D4" stopOpacity="0.95" />
                </SvgLinearGradient>
              </Defs>

              <Path
                d={serpentinePath}
                fill="none"
                stroke="#60A5FA"
                strokeWidth={7}
                strokeOpacity={0.35}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d={serpentinePath}
                fill="none"
                stroke="url(#serpentineGradient)"
                strokeWidth={3.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d={serpentinePath}
                fill="none"
                stroke="#E0F2FE"
                strokeWidth={2}
                strokeDasharray="5 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>

            <Animated.View
              style={[
                styles.walkingBoyAnchor,
                {
                  transform: [
                    { translateX: boyX },
                    { translateY: boyY },
                    { translateY: boyBob },
                  ],
                },
              ]}
            >
              <TouchableOpacity activeOpacity={0.9} onPress={() => animateToStep(currentStep)}>
                <Image source={WALKING_BOY} style={styles.walkingBoyImg} />
              </TouchableOpacity>
            </Animated.View>

            <Animated.View
              style={[
                styles.nodeOuterWrap,
                {
                  top: Y1 - moderateScale(16),
                  left: X1 - moderateScale(16),
                  transform: [
                    {
                      scale: step1Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.85, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={['#0066FF', '#2563EB']}
                style={styles.nodeRing}
              >
                <Ionicons name="checkmark-sharp" size={18} color="#FFFFFF" />
              </LinearGradient>
            </Animated.View>

            <Animated.View
              style={[
                styles.milestoneContentWrap,
                {
                  top: Y1 - moderateScale(18),
                  left: X1 + moderateScale(22),
                  maxWidth: CANVAS_WIDTH - X1 - moderateScale(26),
                  opacity: step1Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: step1Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [12, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.milestoneTitle}>Token Generated -</Text>
              <View style={styles.milestoneMetaRow}>
                <Ionicons name="time-outline" size={13} color="#0066FF" />
                <Text style={styles.contentTimeText}>{tokenGeneratedTime}</Text>
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.nodeOuterWrap,
                {
                  top: Y2 - moderateScale(16),
                  left: X2 - moderateScale(16),
                  transform: [
                    {
                      scale: step2Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.85, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={['#0066FF', '#2563EB']}
                style={styles.nodeRing}
              >
                <Ionicons name="checkmark-sharp" size={18} color="#FFFFFF" />
              </LinearGradient>
            </Animated.View>

            <Animated.View
              style={[
                styles.milestoneContentWrap,
                {
                  top: Y2 - moderateScale(18),
                  left: X2 + moderateScale(22),
                  maxWidth: CANVAS_WIDTH - X2 - moderateScale(26),
                  opacity: step2Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: step2Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [12, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.milestoneTitle}>Check - in Completed</Text>
              <View style={styles.milestoneMetaRow}>
                <Ionicons name="time-outline" size={13} color="#0066FF" />
                <Text style={styles.contentTimeText}>{checkedInTime}</Text>
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.nodeOuterWrap,
                {
                  top: Y3 - moderateScale(16),
                  left: X3 - moderateScale(16),
                  transform: [
                    {
                      scale: step3Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.85, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={['#0066FF', '#2563EB']}
                style={styles.nodeRing}
              >
                <Ionicons name="people" size={18} color="#FFFFFF" />
              </LinearGradient>
            </Animated.View>

            <Animated.View
              style={[
                styles.milestoneContentWrap,
                {
                  top: Y3 - moderateScale(18),
                  left: X3 + moderateScale(22),
                  maxWidth: CANVAS_WIDTH - X3 - moderateScale(26),
                  opacity: step3Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: step3Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [12, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.milestoneTitle}>In Queue</Text>
              <View style={styles.milestoneMetaRow}>
                <Ionicons name="hourglass-outline" size={13} color="#64748B" />
                <Text style={styles.contentMutedText}>Waiting for your turn</Text>
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.nodeOuterWrap,
                {
                  top: Y4 - moderateScale(16),
                  left: X4 - moderateScale(16),
                  transform: [
                    {
                      scale: step4Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.85, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={['#0066FF', '#2563EB']}
                style={styles.nodeRing}
              >
                <MaterialCommunityIcons
                  name="stethoscope"
                  size={18}
                  color="#FFFFFF"
                />
              </LinearGradient>
            </Animated.View>

            <Animated.View
              style={[
                styles.milestoneContentWrap,
                {
                  top: Y4 - moderateScale(18),
                  left: X4 + moderateScale(22),
                  maxWidth: CANVAS_WIDTH - X4 - moderateScale(26),
                  opacity: step4Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: step4Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [12, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.milestoneTitle}>Consultation</Text>
              <View style={styles.milestoneMetaRow}>
                <MaterialCommunityIcons name="stethoscope" size={13} color="#0066FF" />
                <Text style={styles.contentMutedText}>(Approx. 15 Minutes)</Text>
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.nodeOuterWrap,
                {
                  top: Y5 - moderateScale(16),
                  left: X5 - moderateScale(16),
                  transform: [
                    {
                      scale: step5Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.85, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={['#0052D4', '#2563EB']}
                style={styles.nodeRing}
              >
                <MaterialCommunityIcons
                  name="flag-checkered"
                  size={18}
                  color="#FFFFFF"
                />
              </LinearGradient>
            </Animated.View>

            <Animated.View
              style={[
                styles.milestoneContentWrap,
                {
                  top: Y5 - moderateScale(18),
                  left: X5 + moderateScale(22),
                  maxWidth: CANVAS_WIDTH - X5 - moderateScale(26),
                  opacity: step5Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                  transform: [
                    {
                      translateX: step5Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [12, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.milestoneTitle}>Completed 🎉</Text>
              <View style={styles.milestoneMetaRow}>
                <Ionicons name="checkmark-done-circle" size={14} color="#059669" />
                <Text style={styles.contentDoneText}>All steps done</Text>
              </View>
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.reviewBtnWrapper,
              {
                opacity: reviewBtnAnim,
                transform: [
                  {
                    translateY: reviewBtnAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [24, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() =>
                navigation.navigate('ReviewScreen', {
                  appointmentId: queueData?.appointment_id || route?.params?.appointmentId || '',
                  doctorId: queueData?.doctor_id || route?.params?.doctorId || '',
                  doctorName: queueDoctorName,
                  department: queueDepartment,
                })
              }
              style={styles.reviewBtnTouchable}
            >
              <LinearGradient
                colors={['#0052D4', '#2563EB', '#4361EE']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.reviewBtnGrad}
              >
                <Ionicons
                  name="star"
                  size={19}
                  color="#FFD700"
                  style={styles.reviewBtnIcon}
                />
                <Text style={styles.reviewBtnText}>Rate Your Experience</Text>
                <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </ImageBackground>
  );
}
