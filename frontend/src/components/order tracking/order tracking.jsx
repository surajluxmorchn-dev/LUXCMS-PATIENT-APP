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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../../db';
import { getMedicineOrders, getMedicineOrderTracking } from '../api';
import {
  fontScale,
  moderateScale,
  SCREEN_WIDTH,
} from '../../utils/responsive';
import styles from './order tracking.styles';

const BG_IMAGE = require('../../assets/images/queue-details-bg.jpg');
const REAL_CAR = require('../../assets/images/real-delivery-car.png');
const ICON_ORDER_ID = require('../../assets/images/tracking-icon-orderid.png');

const MILESTONES = [
  {
    id: 'm1',
    title: 'Order Placed',
    time: 'Pending',
    side: 'left',
  },
  {
    id: 'm2',
    title: 'Payment Confirmed',
    time: 'Pending',
    side: 'right',
  },
  {
    id: 'm3',
    title: 'Pharmacy Processing',
    time: 'Pending',
    side: 'left',
  },
  {
    id: 'm4',
    title: 'Medicine Prepared',
    time: 'Pending',
    side: 'right',
  },
  {
    id: 'm5',
    title: 'Ready for Pickup',
    time: 'Pending',
    side: 'left',
  },
  {
    id: 'm6',
    title: 'Order Collected',
    time: 'Pending',
    side: 'right',
  },
];

const STEP_HEIGHT = moderateScale(56);
const ROW_HEIGHT = moderateScale(46);
const CAR_HEIGHT = moderateScale(40);

export default function OrderTrackingScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';
  const initialOrderId = route?.params?.orderId || '--';

  const [orderId, setOrderId] = useState(initialOrderId);
  const [milestones, setMilestones] = useState(MILESTONES);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const orderIdCardAnim = useRef(new Animated.Value(0)).current;

  const carPosAnim = useRef(new Animated.Value(-moderateScale(15))).current;

  const cardAnim0 = useRef(new Animated.Value(-SCREEN_WIDTH)).current;
  const cardAnim1 = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const cardAnim2 = useRef(new Animated.Value(-SCREEN_WIDTH)).current;
  const cardAnim3 = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const cardAnim4 = useRef(new Animated.Value(-SCREEN_WIDTH)).current;
  const cardAnim5 = useRef(new Animated.Value(SCREEN_WIDTH)).current;

  const tickScale0 = useRef(new Animated.Value(0)).current;
  const tickScale1 = useRef(new Animated.Value(0)).current;
  const tickScale2 = useRef(new Animated.Value(0)).current;
  const tickScale3 = useRef(new Animated.Value(0)).current;
  const tickScale4 = useRef(new Animated.Value(0)).current;
  const tickScale5 = useRef(new Animated.Value(0)).current;

  const cardAnims = [cardAnim0, cardAnim1, cardAnim2, cardAnim3, cardAnim4, cardAnim5];
  const tickScales = [tickScale0, tickScale1, tickScale2, tickScale3, tickScale4, tickScale5];

  const bottomBannerAnim = useRef(new Animated.Value(0)).current;

  const startAnimation = () => {
    headerAnim.setValue(0);
    orderIdCardAnim.setValue(0);
    carPosAnim.setValue(-moderateScale(15));
    bottomBannerAnim.setValue(0);

    cardAnims.forEach((anim, idx) => {
      anim.setValue(idx % 2 === 0 ? -SCREEN_WIDTH : SCREEN_WIDTH);
    });
    tickScales.forEach((anim) => {
      anim.setValue(0);
    });

    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(orderIdCardAnim, {
        toValue: 1,
        duration: 450,
        delay: 100,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const sequenceSteps = [];

    MILESTONES.forEach((step, idx) => {
      const targetY = idx * STEP_HEIGHT + (ROW_HEIGHT - CAR_HEIGHT) / 2;

      sequenceSteps.push(
        Animated.timing(carPosAnim, {
          toValue: targetY,
          duration: idx === 0 ? 280 : 380,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        })
      );

      sequenceSteps.push(
        Animated.spring(cardAnims[idx], {
          toValue: 0,
          friction: 5.5,
          tension: 70,
          useNativeDriver: true,
        })
      );

      sequenceSteps.push(Animated.delay(120));

      sequenceSteps.push(
        Animated.spring(tickScales[idx], {
          toValue: 1,
          friction: 3.5,
          tension: 100,
          useNativeDriver: true,
        })
      );
    });

    sequenceSteps.push(
      Animated.timing(carPosAnim, {
        toValue: MILESTONES.length * STEP_HEIGHT - moderateScale(8),
        duration: 350,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    );

    sequenceSteps.push(
      Animated.spring(bottomBannerAnim, {
        toValue: 1,
        friction: 5,
        tension: 60,
        useNativeDriver: true,
      })
    );

    Animated.sequence(sequenceSteps).start();
  };

  useEffect(() => {
    startAnimation();

    let active = true;
    const fetchOrderTracking = async () => {
      if (!patientId && !route?.params?.orderId) return;
      try {
        let orderObj = null;
        if (route?.params?.orderId) {
          const trackRes = await getMedicineOrderTracking({
            order_number: route.params.orderId,
            patient_id: patientId,
          }).catch(() => null);
          orderObj = trackRes?.order || trackRes || null;
        }
        if (!orderObj && patientId) {
          const ordersRes = await getMedicineOrders(patientId).catch(() => null);
          const list = Array.isArray(ordersRes)
            ? ordersRes
            : ordersRes?.medicine_orders || ordersRes?.orders || [];
          if (list.length > 0) {
            orderObj = list[list.length - 1];
          }
        }
        if (!active || !orderObj) return;
        if (orderObj.order_number) setOrderId(orderObj.order_number);
        const history = Array.isArray(orderObj.tracking_history)
          ? orderObj.tracking_history
          : [];
        if (history.length > 0) {
          setMilestones(
            MILESTONES.map((step, idx) => {
              const matched = history[idx];
              if (!matched) return step;
              return {
                ...step,
                title: matched.status || step.title,
                time: matched.updated_at || step.time,
              };
            })
          );
        }
      } catch {
        // Keep default milestones when tracking backend endpoint is unavailable
      }
    };
    fetchOrderTracking();
    return () => {
      active = false;
    };
  }, [patientId, route?.params?.orderId]);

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
            style={styles.circleHeaderBtn}
          >
            <Ionicons name="chevron-back" size={22} color="#0066FF" />
          </TouchableOpacity>

          <Text style={styles.topHeaderTitle}>Order Tracking</Text>

          <View style={styles.headerRightPlaceholder} />
        </Animated.View>

        <View style={styles.fixedContentContainer}>
          <Animated.View
            style={[
              styles.heroTextSection,
              {
                opacity: headerAnim,
                transform: [
                  {
                    translateY: headerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [15, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.mainTitle}>Medical Order Tracking</Text>
            <Text style={styles.subtitle}>
              Track your medicine order in real-time
            </Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.orderIdCardWrap,
              {
                opacity: orderIdCardAnim,
                transform: [
                  {
                    scale: orderIdCardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.92, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.95)', 'rgba(238, 246, 255, 0.95)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.orderIdCardGradient}
            >
              <Image
                source={ICON_ORDER_ID}
                style={styles.orderIdIcon}
                resizeMode="contain"
              />
              <View style={styles.orderIdTextCol}>
                <Text style={styles.orderIdLabel}>Order ID</Text>
                <Text style={styles.orderIdValue}>{orderId}</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          <View style={styles.timelineArea}>
            <View style={styles.verticalCenterLine}>
              <LinearGradient
                colors={['#00C6FF', '#0066FF', '#0047AB']}
                style={styles.verticalLineGrad}
              />
            </View>

            {milestones.map((step, idx) => {
              const topOffset = idx * STEP_HEIGHT + (ROW_HEIGHT - moderateScale(24)) / 2;

              return (
                <View
                  key={`node-${step.id}`}
                  style={[
                    styles.timelineNodePoint,
                    { top: topOffset },
                  ]}
                >
                  <View style={styles.inactiveNodeDot} />
                  <Animated.View
                    style={[
                      styles.tickBadgeCircle,
                      {
                        transform: [{ scale: tickScales[idx] }],
                      },
                    ]}
                  >
                    <Ionicons name="checkmark-sharp" size={14} color="#FFFFFF" />
                  </Animated.View>
                </View>
              );
            })}

            <Animated.View
              style={[
                styles.movingCarContainer,
                {
                  transform: [
                    { translateY: carPosAnim },
                  ],
                },
              ]}
              pointerEvents="none"
            >
              <Image
                source={REAL_CAR}
                style={styles.realCarImage}
                resizeMode="contain"
              />
            </Animated.View>

            {milestones.map((step, idx) => {
              const isLeft = step.side === 'left';
              const topOffset = idx * STEP_HEIGHT;

              return (
                <View
                  key={step.id}
                  style={[
                    styles.milestoneRow,
                    { top: topOffset },
                  ]}
                >
                  <Animated.View
                    style={[
                      isLeft ? styles.cardLeftWrapper : styles.cardRightWrapper,
                      {
                        transform: [
                          { translateX: cardAnims[idx] },
                        ],
                      },
                    ]}
                  >
                    <LinearGradient
                      colors={['rgba(255, 255, 255, 0.96)', 'rgba(240, 247, 255, 0.96)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.cardGradient}
                    >
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Text style={styles.stepTime}>{step.time}</Text>
                    </LinearGradient>
                  </Animated.View>
                </View>
              );
            })}
          </View>

          <Animated.View
            style={[
              styles.bottomBannerCard,
              {
                opacity: bottomBannerAnim,
                transform: [
                  {
                    translateY: bottomBannerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [35, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.96)', 'rgba(240, 253, 244, 0.96)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bottomBannerGrad}
            >
              <View style={styles.bottomGreenCheckCircle}>
                <Ionicons name="checkmark-sharp" size={20} color="#FFFFFF" />
              </View>

              <View style={styles.bottomBannerTextCol}>
                <Text style={styles.bottomBannerTitle}>
                  Your Order is on the Way!
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>
        </View>
      </View>
    </ImageBackground>
  );
}
