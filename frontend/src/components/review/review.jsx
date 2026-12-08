import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  Animated,
  Platform,
  StatusBar,
  PanResponder,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useUser } from '../../db';
import { getMyAppointments, submitAppointmentReview } from '../api';
import {
  wp,
  fontScale,
  moderateScale,
  SCREEN_WIDTH,
} from '../../utils/responsive';
import styles from './review.styles';

const RATINGS = [
  {
    key: 'poor',
    stars: 1,
    title: 'Poor',
    emoji: '⭐',
    desc: 'Needs Improvement',
  },
  {
    key: 'fair',
    stars: 2,
    title: 'Fair',
    emoji: '⭐⭐',
    desc: 'Could Be Better',
  },
  {
    key: 'good',
    stars: 3,
    title: 'Good',
    emoji: '⭐⭐⭐',
    desc: 'Satisfactory Experience',
  },
  {
    key: 'very_good',
    stars: 4,
    title: 'Very Good',
    emoji: '⭐⭐⭐⭐',
    desc: 'Great Consultation',
  },
  {
    key: 'excellent',
    stars: 5,
    title: 'Excellent!',
    emoji: '⭐⭐⭐⭐⭐',
    desc: 'Outstanding Care',
  },
];

const STAR_CURVE_CONFIG = [
  { index: 0, translateY: moderateScale(26), rotate: '-14deg', size: moderateScale(30) },
  { index: 1, translateY: moderateScale(11), rotate: '-7deg', size: moderateScale(34) },
  { index: 2, translateY: moderateScale(0), rotate: '0deg', size: moderateScale(42) },
  { index: 3, translateY: moderateScale(11), rotate: '7deg', size: moderateScale(34) },
  { index: 4, translateY: moderateScale(26), rotate: '14deg', size: moderateScale(30) },
];

export default function ReviewScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';
  const [doctorName, setDoctorName] = useState(
    route?.params?.doctorName || 'Consulting Doctor'
  );
  const [department, setDepartment] = useState(
    route?.params?.department || 'Specialist'
  );
  const [doctorId, setDoctorId] = useState(route?.params?.doctorId || '');
  const [appointmentId, setAppointmentId] = useState(
    route?.params?.appointmentId || ''
  );

  useEffect(() => {
    let active = true;
    const fillMissingContext = async () => {
      if (!patientId || (doctorId && appointmentId)) return;
      try {
        const res = await getMyAppointments(patientId);
        const list = Array.isArray(res)
          ? res
          : res?.appointments || res?.data || [];
        if (!active || !Array.isArray(list) || list.length === 0) return;
        const latest =
          list.find((a) => String(a.status || '').toUpperCase() !== 'CANCELLED') ||
          list[0];
        if (!latest) return;
        if (!appointmentId && latest.appointment_id) {
          setAppointmentId(latest.appointment_id);
        }
        if (!doctorId && latest.doctor_id) {
          setDoctorId(latest.doctor_id);
        }
        if (!route?.params?.doctorName && latest.doctor_name) {
          setDoctorName(latest.doctor_name);
        }
        if (!route?.params?.department && latest.department_name) {
          setDepartment(latest.department_name);
        }
      } catch {
        // Ignore if appointments lookup fails
      }
    };
    fillMissingContext();
    return () => {
      active = false;
    };
  }, [patientId]);

  const [progress, setProgress] = useState(0.75);
  const [commentText, setCommentText] = useState('');
  const [savedComment, setSavedComment] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);

  const thumbBoxWidth = moderateScale(48);
  const totalTrackWidth = SCREEN_WIDTH - wp(13) - thumbBoxWidth;

  const thumbX = useRef(new Animated.Value(0.75 * totalTrackWidth)).current;
  const startXRef = useRef(0.75 * totalTrackWidth);

  const starScaleAnims = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]).current;

  const prevStarsRef = useRef(4);

  const activeStars = Math.min(5, Math.max(1, Math.round(progress * 4) + 1));
  const activeIndex = activeStars - 1;
  const currentTheme = RATINGS[activeIndex];

  useEffect(() => {
    if (prevStarsRef.current !== activeStars) {
      const starIdx = activeStars - 1;
      if (starIdx >= 0 && starIdx < 5) {
        Animated.sequence([
          Animated.spring(starScaleAnims[starIdx], {
            toValue: 1.35,
            friction: 3,
            tension: 130,
            useNativeDriver: true,
          }),
          Animated.spring(starScaleAnims[starIdx], {
            toValue: 1,
            friction: 4,
            tension: 80,
            useNativeDriver: true,
          }),
        ]).start();
      }
      prevStarsRef.current = activeStars;
    }
  }, [activeStars]);

  const snapToStep = (index) => {
    const clampedIndex = Math.min(4, Math.max(0, index));
    const targetProgress = clampedIndex / 4;
    const targetX = targetProgress * totalTrackWidth;

    setProgress(targetProgress);
    startXRef.current = targetX;

    Animated.spring(thumbX, {
      toValue: targetX,
      friction: 6,
      tension: 85,
      useNativeDriver: true,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const touchX = evt.nativeEvent.locationX - thumbBoxWidth / 2;
        const clampedX = Math.max(0, Math.min(totalTrackWidth, touchX));
        startXRef.current = clampedX;
        const newProgress = clampedX / totalTrackWidth;
        setProgress(newProgress);
        thumbX.setValue(clampedX);
      },
      onPanResponderMove: (evt, gestureState) => {
        const currentX = startXRef.current + gestureState.dx;
        const clampedX = Math.max(0, Math.min(totalTrackWidth, currentX));
        const newProgress = clampedX / totalTrackWidth;
        setProgress(newProgress);
        thumbX.setValue(clampedX);
      },
      onPanResponderRelease: (evt, gestureState) => {
        const finalX = Math.max(0, Math.min(totalTrackWidth, startXRef.current + gestureState.dx));
        const finalProgress = finalX / totalTrackWidth;
        const nearestIndex = Math.round(finalProgress * 4);
        snapToStep(nearestIndex);
      },
    })
  ).current;

  const handleOpenCommentModal = () => {
    setCommentText(savedComment);
    setIsModalVisible(true);
  };

  const handleSaveComment = () => {
    setSavedComment(commentText.trim());
    setIsModalVisible(false);
  };

  const handleSubmit = async () => {
    try {
      if (patientId) {
        await submitAppointmentReview({
          patient_id: patientId,
          appointment_id: appointmentId,
          doctor_id: doctorId,
          rating: activeStars,
          comment: savedComment,
        });
      }
    } catch {
      // Proceed to thank-you screen even if review endpoint returns 404
    }
    navigation.navigate('FeedbackThankYouScreen', {
      rating: currentTheme.title,
      emoji: currentTheme.emoji,
      comment: savedComment,
      doctorName,
      department,
    });
  };

  return (
    <LinearGradient
      colors={['#D8EEFD', '#2563EB']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />

      <View style={styles.topHeaderBar}>
        <Text style={styles.topHeaderTitle}>Rate your experience</Text>
      </View>

      <View style={styles.archCardContainer}>
        <Text style={styles.mainHeading}>
          How was your{'\n'}appointment with{'\n'}
          <Text style={styles.doctorHighlightText}>{doctorName}?</Text>
        </Text>

        <View style={styles.starsCurveContainer}>
          <View style={styles.curveTrackBackground} />

          {STAR_CURVE_CONFIG.map((config) => {
            const isActive = config.index < activeStars;
            const isApex = config.index === 2;

            return (
              <TouchableOpacity
                key={`star-curve-${config.index}`}
                activeOpacity={0.75}
                onPress={() => snapToStep(config.index)}
                style={[
                  styles.starTouchableWrapper,
                  {
                    transform: [
                      { translateY: config.translateY },
                      { rotate: config.rotate },
                    ],
                  },
                ]}
              >
                <Animated.View
                  style={[
                    styles.starGlowCircle,
                    isActive ? styles.starGlowCircleActive : styles.starGlowCircleInactive,
                    isApex && (isActive ? styles.starApexActive : styles.starApexInactive),
                    {
                      transform: [{ scale: starScaleAnims[config.index] }],
                    },
                  ]}
                >
                  <Ionicons
                    name={isActive ? 'star' : 'star-outline'}
                    size={config.size}
                    color={isActive ? '#F59E0B' : '#94A3B8'}
                  />
                </Animated.View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.ratingTitleBadge}>
          <LinearGradient
            colors={['#F0FDF4', '#DCFCE7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ratingBadgeGrad}
          >
            <Ionicons name="sparkles" size={14} color="#16A34A" />
            <Text style={styles.ratingTitleText}>
              {currentTheme.title}
            </Text>
            <View style={styles.ratingStarCountPill}>
              <Text style={styles.ratingStarCountText}>
                {activeStars} / 5
              </Text>
            </View>
          </LinearGradient>
          <Text style={styles.ratingSubDesc}>{currentTheme.desc}</Text>
        </View>

        <View style={styles.sliderAreaWrapper}>
          <View style={styles.sliderTrackRow} {...panResponder.panHandlers}>
            <View style={styles.trackBackgroundLine}>
              <Animated.View
                style={[
                  styles.trackActiveFill,
                  {
                    transform: [
                      {
                        translateX: thumbX.interpolate({
                          inputRange: [0, totalTrackWidth],
                          outputRange: [-totalTrackWidth, 0],
                        }),
                      },
                    ],
                  },
                ]}
              />
            </View>

            <Animated.View
              style={[
                styles.sliderThumbBox,
                {
                  transform: [{ translateX: thumbX }],
                },
              ]}
              pointerEvents="none"
            >
              <LinearGradient
                colors={['#0052D4', '#2563EB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.sliderThumbInnerGrad}
              >
                <Ionicons name="star" size={14} color="#FFD700" />
              </LinearGradient>
            </Animated.View>
          </View>
        </View>

        {savedComment ? (
          <View style={styles.commentPreviewBox}>
            <View style={styles.commentPreviewHeader}>
              <Text style={styles.commentPreviewLabel}>Your Feedback</Text>
              <TouchableOpacity onPress={handleOpenCommentModal}>
                <Feather name="edit-2" size={15} color="#0066FF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.commentPreviewText}>{savedComment}</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.stylishAddCommentTouchable}
            activeOpacity={0.85}
            onPress={handleOpenCommentModal}
          >
            <LinearGradient
              colors={['#FFFFFF', '#F0F7FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.stylishAddCommentBtn}
            >
              <View style={styles.commentIconGlowRing}>
                <Ionicons
                  name="chatbubble-ellipses"
                  size={17}
                  color="#0066FF"
                />
              </View>
              <Text style={styles.stylishAddCommentText}>Add a comment</Text>
              <View style={styles.commentAddPlusBadge}>
                <Ionicons name="add" size={16} color="#0066FF" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.bottomSubmitTouchable}
          activeOpacity={0.88}
          onPress={handleSubmit}
        >
          <LinearGradient
            colors={['#0052D4', '#2563EB', '#00C6FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.bottomSubmitGrad}
          >
            <Text style={styles.bottomSubmitText}>Submit Feedback</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" style={styles.bottomSubmitArrow} />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.centerModalCard}>
            <View style={styles.centerModalHeaderRow}>
              <View style={styles.modalTitleWrap}>
                <View style={styles.modalTitleIconBox}>
                  <Ionicons name="create-outline" size={18} color="#0066FF" />
                </View>
                <Text style={styles.centerModalTitle}>Write your feedback</Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsModalVisible(false)}
                style={styles.centerModalCloseBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.commentTextInput}
              multiline
              numberOfLines={4}
              placeholder="Tell us about your consultation with Dr. Priya Menon..."
              placeholderTextColor="#94A3B8"
              value={commentText}
              onChangeText={setCommentText}
              autoFocus
            />

            <TouchableOpacity
              style={styles.popupDoneBtnTouchable}
              activeOpacity={0.88}
              onPress={handleSaveComment}
            >
              <LinearGradient
                colors={['#0052D4', '#2563EB', '#00C6FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.popupDoneBtnGrad}
              >
                <Text style={styles.popupDoneBtnText}>Done</Text>
                <Ionicons name="checkmark-sharp" size={18} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}
