import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import styles from './feedback thank you.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const BG_IMAGE = require('../../assets/images/feedback-thankyou-bg.jpg');

const PARTICLES_CONFIG = [
  { angle: 0, dist: 120, color: '#0066FF', size: 10, shape: 'circle' },
  { angle: 30, dist: 140, color: '#F59E0B', size: 12, shape: 'star' },
  { angle: 60, dist: 110, color: '#10B981', size: 8, shape: 'circle' },
  { angle: 85, dist: 150, color: '#8B5CF6', size: 11, shape: 'diamond' },
  { angle: 115, dist: 135, color: '#38BDF8', size: 9, shape: 'circle' },
  { angle: 140, dist: 145, color: '#EC4899', size: 12, shape: 'star' },
  { angle: 165, dist: 125, color: '#F59E0B', size: 8, shape: 'circle' },
  { angle: 190, dist: 140, color: '#0066FF', size: 11, shape: 'diamond' },
  { angle: 215, dist: 155, color: '#10B981', size: 9, shape: 'star' },
  { angle: 245, dist: 120, color: '#38BDF8', size: 10, shape: 'circle' },
  { angle: 270, dist: 135, color: '#F59E0B', size: 12, shape: 'diamond' },
  { angle: 295, dist: 150, color: '#8B5CF6', size: 8, shape: 'star' },
  { angle: 320, dist: 130, color: '#0066FF', size: 10, shape: 'circle' },
  { angle: 345, dist: 145, color: '#10B981', size: 9, shape: 'diamond' },
  { angle: 45, dist: 95, color: '#EC4899', size: 7, shape: 'circle' },
  { angle: 135, dist: 90, color: '#F59E0B', size: 8, shape: 'star' },
  { angle: 225, dist: 100, color: '#0066FF', size: 8, shape: 'circle' },
  { angle: 315, dist: 95, color: '#38BDF8', size: 7, shape: 'star' },
];

export default function FeedbackThankYouScreen({ navigation, route }) {
  const ratingTitle = route?.params?.rating || 'Loved It!';
  const emoji = route?.params?.emoji || '🤩';
  const comment = route?.params?.comment || '';
  const doctorName = route?.params?.doctorName || 'Dr. Priya Menon';
  const department = route?.params?.department || 'Cardiologist';

  const getRatingIcon = () => {
    const title = (ratingTitle || '').toLowerCase();
    if (title.includes('excellent')) {
      return { name: 'trophy', color: '#D97706', bg: '#FEF3C7', border: '#FDE68A' };
    }
    if (title.includes('very good') || title.includes('loved')) {
      return { name: 'thumbs-up', color: '#0066FF', bg: '#EFF6FF', border: '#BFDBFE' };
    }
    if (title.includes('good')) {
      return { name: 'thumbs-up', color: '#0066FF', bg: '#EFF6FF', border: '#BFDBFE' };
    }
    if (title.includes('fair')) {
      return { name: 'happy', color: '#0EA5E9', bg: '#F0F9FF', border: '#BAE6FD' };
    }
    if (title.includes('poor')) {
      return { name: 'heart-dislike', color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' };
    }
    return { name: 'thumbs-up', color: '#0066FF', bg: '#EFF6FF', border: '#BFDBFE' };
  };

  const ratingIconConfig = getRatingIcon();

  const emblemScale = useRef(new Animated.Value(0)).current;
  const emblemRotate = useRef(new Animated.Value(0)).current;
  const emblemFloat = useRef(new Animated.Value(0)).current;

  const ring1Anim = useRef(new Animated.Value(0)).current;
  const ring2Anim = useRef(new Animated.Value(0)).current;

  const cardAnim = useRef(new Animated.Value(0)).current;
  const starAnims = useRef([0, 1, 2, 3, 4].map(() => new Animated.Value(0))).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;
  const buttonPressAnim = useRef(new Animated.Value(1)).current;

  const explosionAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(ring1Anim, {
        toValue: 1,
        duration: 900,
        delay: 50,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(ring2Anim, {
        toValue: 1,
        duration: 1050,
        delay: 150,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(emblemScale, {
        toValue: 1,
        friction: 4,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(emblemRotate, {
        toValue: 1,
        duration: 750,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(explosionAnim, {
        toValue: 1,
        duration: 1200,
        delay: 120,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(cardAnim, {
        toValue: 1,
        delay: 240,
        friction: 5.5,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.stagger(
        70,
        starAnims.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            friction: 3.5,
            tension: 80,
            useNativeDriver: true,
          })
        )
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(emblemFloat, {
            toValue: -7,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(emblemFloat, {
            toValue: 7,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(sparkleAnim, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(sparkleAnim, {
            toValue: 0,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, []);

  const handleReturnHome = () => {
    Animated.sequence([
      Animated.timing(buttonPressAnim, {
        toValue: 0.93,
        duration: 80,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(buttonPressAnim, {
        toValue: 1,
        friction: 4,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      navigation.navigate('Dashboard');
    }, 150);
  };

  return (
    <ImageBackground
      source={BG_IMAGE}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      <View style={styles.safeArea}>
        <View style={styles.scrollContent}>
          <View style={styles.emblemWrapper}>
            <Animated.View
              style={[
                styles.haloRing,
                {
                  borderColor: 'rgba(0, 102, 255, 0.45)',
                  transform: [
                    {
                      scale: ring1Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.3, 2.2],
                      }),
                    },
                  ],
                  opacity: ring1Anim.interpolate({
                    inputRange: [0, 0.4, 1],
                    outputRange: [0.9, 0.6, 0],
                  }),
                },
              ]}
            />

            <Animated.View
              style={[
                styles.haloRing,
                {
                  borderColor: 'rgba(56, 189, 248, 0.55)',
                  transform: [
                    {
                      scale: ring2Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.4, 2.6],
                      }),
                    },
                  ],
                  opacity: ring2Anim.interpolate({
                    inputRange: [0, 0.4, 1],
                    outputRange: [0.9, 0.5, 0],
                  }),
                },
              ]}
            />

            {PARTICLES_CONFIG.map((p, idx) => {
              const rad = (p.angle * Math.PI) / 180;
              const targetX = Math.cos(rad) * p.dist;
              const targetY = Math.sin(rad) * p.dist;

              return (
                <Animated.View
                  key={`particle-${idx}`}
                  style={[
                    styles.particle,
                    {
                      opacity: explosionAnim.interpolate({
                        inputRange: [0, 0.2, 0.8, 1],
                        outputRange: [0, 1, 0.8, 0],
                      }),
                      transform: [
                        {
                          translateX: explosionAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, targetX],
                          }),
                        },
                        {
                          translateY: explosionAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, targetY + 15],
                          }),
                        },
                        {
                          scale: explosionAnim.interpolate({
                            inputRange: [0, 0.3, 1],
                            outputRange: [0.2, 1.3, 0.4],
                          }),
                        },
                        {
                          rotate: `${p.angle * 2}deg`,
                        },
                      ],
                    },
                  ]}
                >
                  {p.shape === 'star' ? (
                    <Ionicons name="sparkles" size={p.size} color={p.color} />
                  ) : p.shape === 'diamond' ? (
                    <MaterialCommunityIcons
                      name="rhombus"
                      size={p.size}
                      color={p.color}
                    />
                  ) : (
                    <View
                      style={{
                        width: p.size,
                        height: p.size,
                        borderRadius: p.size / 2,
                        backgroundColor: p.color,
                      }}
                    />
                  )}
                </Animated.View>
              );
            })}

            <Animated.View
              style={[
                styles.emblemOuterGlow,
                {
                  transform: [
                    { scale: emblemScale },
                    {
                      rotate: emblemRotate.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['-180deg', '0deg'],
                      }),
                    },
                    { translateY: emblemFloat },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={['#00C6FF', '#0072FF', '#0047AB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.emblemGradient}
              >
                <Ionicons name="checkmark-sharp" size={44} color="#FFFFFF" />
              </LinearGradient>
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.glassCard,
              {
                opacity: cardAnim.interpolate({
                  inputRange: [0, 0.3, 1],
                  outputRange: [0, 0.7, 1],
                }),
                transform: [
                  {
                    translateY: cardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [70, 0],
                    }),
                  },
                  {
                    scale: cardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.9, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.titleRow}>
              <Animated.View
                style={[
                  styles.titleSparkle,
                  {
                    transform: [
                      {
                        scale: sparkleAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.8, 1.25],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Ionicons name="sparkles" size={20} color="#F59E0B" />
              </Animated.View>

              <Text style={styles.mainTitle}>Thank You!</Text>

              <Animated.View
                style={[
                  styles.titleSparkle,
                  {
                    transform: [
                      {
                        scale: sparkleAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1.25, 0.8],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Ionicons name="sparkles" size={20} color="#0066FF" />
              </Animated.View>
            </View>

            <Text style={styles.subtitle}>
              Your feedback has been submitted successfully and helps us provide world-class healthcare!
            </Text>

            <View style={styles.ratingPod}>
              <View
                style={[
                  styles.emojiBubble,
                  {
                    backgroundColor: ratingIconConfig.bg,
                    borderColor: ratingIconConfig.border,
                  },
                ]}
              >
                <Ionicons
                  name={ratingIconConfig.name}
                  size={24}
                  color={ratingIconConfig.color}
                />
              </View>

              <View style={styles.ratingTextCol}>
                <Text style={styles.ratingTitleText}>{ratingTitle}</Text>
                <View style={styles.starsRow}>
                  {starAnims.map((anim, idx) => (
                    <Animated.View
                      key={`star-${idx}`}
                      style={{
                        transform: [{ scale: anim }],
                      }}
                    >
                      <Ionicons name="star" size={17} color="#F59E0B" />
                    </Animated.View>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.doctorPill}>
              <View style={styles.doctorIconBox}>
                <Ionicons name="medical" size={15} color="#0066FF" />
              </View>
              <View style={styles.doctorTextCol}>
                <Text style={styles.doctorName}>{doctorName}</Text>
                <Text style={styles.doctorDept}>{department}</Text>
              </View>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color="#10B981"
              />
            </View>

            {comment ? (
              <View style={styles.commentBox}>
                <Feather
                  name="message-square"
                  size={14}
                  color="#0066FF"
                  style={styles.quoteIcon}
                />
                <Text style={styles.commentText}>"{comment}"</Text>
              </View>
            ) : null}

            <Animated.View
              style={{
                width: '100%',
                transform: [{ scale: buttonPressAnim }],
              }}
            >
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleReturnHome}
                style={styles.actionButtonTouchable}
              >
                <LinearGradient
                  colors={['#0047AB', '#0066FF', '#00D2FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.actionButtonGradient}
                >
                  <Text style={styles.actionButtonText}>
                    Back to Dashboard
                  </Text>
                  <Feather name="arrow-right" size={18} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </View>
      </View>
    </ImageBackground>
  );
}
