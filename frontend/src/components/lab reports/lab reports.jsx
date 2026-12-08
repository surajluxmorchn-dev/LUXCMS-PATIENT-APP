import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
  Alert,
  PanResponder,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useUser } from '../../db';
import { formatIsoDateToDisplay, getLaboratoryReports, showAlert } from '../api';
import { downloadLabReportPdf } from '../../utils/pdfService';
import styles from './lab reports.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const BG_IMAGE = require('../../assets/images/lab-reports-bg.jpg');

const CARD_BG_CBC = require('../../assets/images/lab-card-bg-cbc.jpg');
const CARD_BG_LIPID = require('../../assets/images/lab-card-bg-lipid.jpg');
const CARD_BG_SUGAR = require('../../assets/images/lab-card-bg-sugar.jpg');
const CARD_BG_THYROID = require('../../assets/images/lab-card-bg-thyroid.jpg');
const CARD_BG_HISTORY = require('../../assets/images/lab-card-bg-history.jpg');

const ICON_CBC = require('../../assets/images/lab-icon-cbc.png');
const ICON_LIPID = require('../../assets/images/lab-icon-lipid.png');
const ICON_SUGAR = require('../../assets/images/lab-icon-sugar.png');
const ICON_THYROID = require('../../assets/images/lab-icon-thyroid.png');
const ICON_HISTORY = require('../../assets/images/lab-icon-history.png');

const REPORT_THEME_MAP = [
  { icon: ICON_CBC, bgImage: CARD_BG_CBC },
  { icon: ICON_LIPID, bgImage: CARD_BG_LIPID },
  { icon: ICON_SUGAR, bgImage: CARD_BG_SUGAR },
  { icon: ICON_THYROID, bgImage: CARD_BG_THYROID },
];

const getReportVisual = (testName = '', idx = 0) => {
  const lower = String(testName).toLowerCase();
  if (lower.includes('cbc') || lower.includes('blood count')) return REPORT_THEME_MAP[0];
  if (lower.includes('lipid') || lower.includes('cholesterol')) return REPORT_THEME_MAP[1];
  if (lower.includes('sugar') || lower.includes('glucose') || lower.includes('hba1c')) return REPORT_THEME_MAP[2];
  if (lower.includes('thyroid') || lower.includes('tsh')) return REPORT_THEME_MAP[3];
  return REPORT_THEME_MAP[idx % REPORT_THEME_MAP.length];
};

export default function LabReportsScreen({ navigation }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const isAnimating = useRef(false);
  const currentIndexRef = useRef(0);
  const reportsLengthRef = useRef(0);

  currentIndexRef.current = currentIndex;
  reportsLengthRef.current = reports.length;

  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardPan = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(1)).current;
  const cardScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    let active = true;
    const fetchReports = async () => {
      if (!patientId) {
        if (active) {
          setReports([]);
          setLoading(false);
        }
        return;
      }
      setLoading(true);
      try {
        const res = await getLaboratoryReports(patientId);
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.laboratory_reports || res?.reports || res?.data || [];
        const mapped = Array.isArray(list)
          ? list.map((rep, idx) => {
              const visual = getReportVisual(rep.test_name || rep.title, idx);
              return {
                id: rep.report_id || `lab-${idx}`,
                title: rep.test_name || rep.title || 'Laboratory Report',
                date: formatIsoDateToDisplay(rep.test_date || '') || rep.test_date || 'Recent',
                result: rep.result,
                unit: rep.unit,
                referenceRange: rep.reference_range,
                status: rep.status,
                remarks: rep.remarks,
                reportUrl: rep.report_url,
                icon: visual.icon,
                bgImage: visual.bgImage,
              };
            })
          : [];
        setReports(mapped);
        setCurrentIndex(0);
      } catch {
        if (active) setReports([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchReports();
    return () => {
      active = false;
    };
  }, [patientId]);

  const goToNext = () => {
    if (isAnimating.current || currentIndexRef.current >= reportsLengthRef.current - 1) return;
    isAnimating.current = true;

    Animated.parallel([
      Animated.timing(cardPan, {
        toValue: -SCREEN_WIDTH * 1.15,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(cardOpacity, {
        toValue: 0.2,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(cardScale, {
        toValue: 0.92,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentIndex((prev) => prev + 1);
      cardPan.setValue(SCREEN_WIDTH * 1.15);
      cardOpacity.setValue(0.2);
      cardScale.setValue(0.92);

      Animated.parallel([
        Animated.spring(cardPan, {
          toValue: 0,
          friction: 7,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 6,
          tension: 70,
          useNativeDriver: true,
        }),
      ]).start(() => {
        isAnimating.current = false;
      });
    });
  };

  const goToPrev = () => {
    if (isAnimating.current || currentIndexRef.current <= 0) return;
    isAnimating.current = true;

    Animated.parallel([
      Animated.timing(cardPan, {
        toValue: SCREEN_WIDTH * 1.15,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(cardOpacity, {
        toValue: 0.2,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(cardScale, {
        toValue: 0.92,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentIndex((prev) => prev - 1);
      cardPan.setValue(-SCREEN_WIDTH * 1.15);
      cardOpacity.setValue(0.2);
      cardScale.setValue(0.92);

      Animated.parallel([
        Animated.spring(cardPan, {
          toValue: 0,
          friction: 7,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 6,
          tension: 70,
          useNativeDriver: true,
        }),
      ]).start(() => {
        isAnimating.current = false;
      });
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 12 && Math.abs(gestureState.dy) < 30;
      },
      onPanResponderMove: (_, gestureState) => {
        if (!isAnimating.current) {
          cardPan.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (isAnimating.current) return;
        const SWIPE_THRESHOLD = 65;
        if (gestureState.dx < -SWIPE_THRESHOLD && currentIndexRef.current < reportsLengthRef.current - 1) {
          goToNext();
        } else if (gestureState.dx > SWIPE_THRESHOLD && currentIndexRef.current > 0) {
          goToPrev();
        } else {
          Animated.spring(cardPan, {
            toValue: 0,
            friction: 6,
            tension: 80,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const currentItem = reports[currentIndex] || reports[0];

  const handleActionPress = () => {
    if (currentItem.id === 'history') {
      navigation.navigate('MedicalHistoryScreen');
      return;
    }
    const detailLines = [
      `Date: ${currentItem.date}`,
      currentItem.result ? `Result: ${currentItem.result} ${currentItem.unit || ''}`.trim() : '',
      currentItem.referenceRange ? `Reference: ${currentItem.referenceRange}` : '',
      currentItem.status ? `Status: ${currentItem.status}` : '',
      currentItem.remarks ? `Remarks: ${currentItem.remarks}` : '',
    ].filter(Boolean).join('\n');

    showAlert(
      currentItem.title,
      detailLines,
      [
        { text: 'Close', style: 'cancel' },
        {
          text: 'Download Report',
          onPress: async () => {
            try {
              await downloadLabReportPdf({
                patientName: userData?.fullName || 'Patient',
                patientId: patientId || '-',
                reportId: currentItem.id,
                title: currentItem.title,
                date: currentItem.date,
                result: currentItem.result,
                unit: currentItem.unit,
                referenceRange: currentItem.referenceRange,
                status: currentItem.status,
                remarks: currentItem.remarks,
              });
            } catch {
              showAlert('Download Failed', 'Unable to generate Lab Report PDF.');
            }
          },
        },
      ]
    );
  };

  const cardRotate = cardPan.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: ['-8deg', '0deg', '8deg'],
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

      <View style={styles.safeArea}>
        <View style={styles.contentWrap}>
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
            <Text style={styles.screenTitleDark}>Laboratory{'\n'}Reports</Text>
            <Text style={styles.screenSubtitle}>
              {loading
                ? 'Loading your laboratory reports...'
                : reports.length > 0
                ? `Swipe left or right to view all ${reports.length} reports`
                : 'No laboratory reports found'}
            </Text>
            <View style={styles.titleUnderline} />
          </Animated.View>

          {loading ? (
            <View style={[styles.carouselContainer, { justifyContent: 'center', alignItems: 'center' }]}>
              <ActivityIndicator size="large" color="#0066FF" />
            </View>
          ) : !currentItem ? (
            <View style={[styles.carouselContainer, { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }]}>
              <View style={styles.deckCard}>
                <ImageBackground
                  source={CARD_BG_HISTORY}
                  style={styles.cardImageBg}
                  imageStyle={styles.cardImageBgStyle}
                >
                  <LinearGradient
                    colors={[
                      'rgba(5, 15, 35, 0.25)',
                      'rgba(5, 15, 35, 0.65)',
                      'rgba(5, 15, 35, 0.88)',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={styles.cardGradientOverlay}
                  >
                    <View style={styles.cardContentInner}>
                      <View style={styles.iconCircleWrapper}>
                        <View style={styles.iconCircleGlow}>
                          <Image source={ICON_HISTORY} style={styles.heroCardIcon} />
                        </View>
                      </View>
                      <Text style={styles.heroCardTitle} numberOfLines={2}>
                        No Laboratory Reports
                      </Text>
                      <Text style={[styles.heroDateText, { textAlign: 'center', marginBottom: 14 }]}>
                        Your lab reports from the database will appear here once uploaded.
                      </Text>
                      <TouchableOpacity
                        activeOpacity={0.88}
                        onPress={() => navigation.navigate('MedicalHistoryScreen')}
                        style={styles.cardActionTouchable}
                      >
                        <LinearGradient
                          colors={['#0047AB', '#0066FF']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.cardActionGradient}
                        >
                          <Ionicons
                            name="folder-open-outline"
                            size={19}
                            color="#FFFFFF"
                            style={styles.actionIcon}
                          />
                          <Text style={styles.cardActionText}>Open Medical History</Text>
                          <Feather
                            name="chevron-right"
                            size={18}
                            color="#FFFFFF"
                            style={styles.actionChevron}
                          />
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </View>
            </View>
          ) : (
            <>
          <View style={styles.carouselContainer} {...panResponder.panHandlers}>
            <Animated.View
              style={[
                styles.deckCard,
                {
                  opacity: cardOpacity,
                  transform: [
                    { translateX: cardPan },
                    { scale: cardScale },
                    { rotate: cardRotate },
                  ],
                },
              ]}
            >
              <ImageBackground
                source={currentItem.bgImage}
                style={styles.cardImageBg}
                imageStyle={styles.cardImageBgStyle}
              >
                <LinearGradient
                  colors={[
                    'rgba(5, 15, 35, 0.12)',
                    'rgba(5, 15, 35, 0.48)',
                    'rgba(5, 15, 35, 0.84)',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.cardGradientOverlay}
                >
                  <View style={styles.cardContentInner}>
                    <View style={styles.iconCircleWrapper}>
                      <View style={styles.iconCircleGlow}>
                        <Image source={currentItem.icon} style={styles.heroCardIcon} />
                      </View>
                    </View>

                    <Text style={styles.heroCardTitle} numberOfLines={2}>
                      {currentItem.title}
                    </Text>

                    <View style={styles.heroDatePill}>
                      <Ionicons name="calendar-outline" size={14} color="#60A5FA" />
                      <Text style={styles.heroDateText}>{currentItem.date}</Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.88}
                      onPress={handleActionPress}
                      style={styles.cardActionTouchable}
                    >
                      <LinearGradient
                        colors={['#0047AB', '#0066FF']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.cardActionGradient}
                      >
                        <Ionicons
                          name={
                            currentItem.id === 'history'
                              ? 'folder-open-outline'
                              : 'document-text-outline'
                          }
                          size={19}
                          color="#FFFFFF"
                          style={styles.actionIcon}
                        />
                        <Text style={styles.cardActionText}>
                          {currentItem.id === 'history'
                            ? 'Open Medical History'
                            : 'View & Download Report'}
                        </Text>
                        <Feather
                          name="chevron-right"
                          size={18}
                          color="#FFFFFF"
                          style={styles.actionChevron}
                        />
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </ImageBackground>
            </Animated.View>
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={goToPrev}
              disabled={currentIndex === 0}
              style={[
                styles.arrowNavBtn,
                currentIndex === 0 && styles.arrowNavBtnDisabled,
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={currentIndex === 0 ? '#CBD5E1' : '#0066FF'}
              />
            </TouchableOpacity>

            <View style={styles.dotsRow}>
              {reports.map((_, dotIdx) => {
                const isActive = dotIdx === currentIndex;
                return (
                  <TouchableOpacity
                    key={`dot-${dotIdx}`}
                    onPress={() => {
                      if (dotIdx === currentIndex || isAnimating.current) return;
                      if (dotIdx > currentIndex) {
                        goToNext();
                      } else {
                        goToPrev();
                      }
                    }}
                    style={[
                      styles.paginationDot,
                      isActive && styles.paginationDotActive,
                    ]}
                  />
                );
              })}
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={goToNext}
              disabled={currentIndex === reports.length - 1}
              style={[
                styles.arrowNavBtn,
                currentIndex === reports.length - 1 && styles.arrowNavBtnDisabled,
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={20}
                color={
                  currentIndex === reports.length - 1 ? '#CBD5E1' : '#0066FF'
                }
              />
            </TouchableOpacity>
          </View>
            </>
          )}
        </View>
      </View>
    </ImageBackground>
  );
}