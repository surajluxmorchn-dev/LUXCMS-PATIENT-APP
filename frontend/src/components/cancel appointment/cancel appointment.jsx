import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import { cancelAppointment, extractApiErrorMessage, showAlert } from '../api';
import styles from './cancel appointment.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CANCELLATION_REASONS = [
  'Schedule not available',
  'Facing other',
  'Booked by mistake',
  'Other',
];
const CANCELLATION_NOTICE =
  'Note: This action will cancel your appointment and you may need to book again.';

export default function CancelAppointmentScreen({ navigation, route }) {
  const { userData } = useUser();
  const appointmentId = route?.params?.appointmentId || '';
  const bookingId = route?.params?.bookingId || appointmentId || 'N/A';

  const reasonsList = CANCELLATION_REASONS;
  const noticeText = CANCELLATION_NOTICE;

  const [selectedReason, setSelectedReason] = useState(reasonsList[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmInputText, setConfirmInputText] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const isConfirmValid = confirmInputText.trim().toLowerCase() === 'confirm';

  const panX = useRef(new Animated.Value(0)).current;
  const [trackWidth, setTrackWidth] = useState(SCREEN_WIDTH - 40);
  const thumbDiameter = 42;
  const thumbPadding = 3;
  const maxSlide = Math.max(10, trackWidth - thumbDiameter - thumbPadding * 2);

  const resetSlider = () => {
    Animated.spring(panX, {
      toValue: 0,
      damping: 18,
      stiffness: 220,
      useNativeDriver: false,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 2,
      onPanResponderMove: (_, gesture) => {
        const nextX = Math.max(0, Math.min(gesture.dx, maxSlide));
        panX.setValue(nextX);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx >= maxSlide * 0.68) {
          Animated.timing(panX, {
            toValue: maxSlide,
            duration: 130,
            useNativeDriver: false,
          }).start(() => {
            openConfirmation();
            setTimeout(resetSlider, 600);
          });
        } else {
          resetSlider();
        }
      },
      onPanResponderTerminate: resetSlider,
    })
  ).current;

  const textOpacity = panX.interpolate({
    inputRange: [0, maxSlide * 0.45],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const fillWidth = panX.interpolate({
    inputRange: [0, maxSlide],
    outputRange: [thumbDiameter + thumbPadding * 2, trackWidth],
    extrapolate: 'clamp',
  });

  const handleCopyBookingId = () => {
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1800);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const openConfirmation = () => {
    setConfirmInputText('');
    setShowConfirmModal(true);
  };

  const closeConfirmation = () => {
    setShowConfirmModal(false);
    setConfirmInputText('');
  };

  const handleExecuteCancel = async () => {
    if (!isConfirmValid || cancelling) return;

    if (!appointmentId || !userData?.patientId) {
      showAlert('Error', 'Appointment or patient information is missing.');
      return;
    }

    setCancelling(true);
    try {
      const response = await cancelAppointment({
        appointment_id: appointmentId,
        booked_by_patient_id: userData.patientId,
        cancellation_reason: selectedReason,
      });

      closeConfirmation();
      showAlert(
        'Appointment Cancelled',
        response?.refund_note || response?.message || 'Your appointment has been cancelled.'
      );
      navigation.navigate('upcoming appointment', {
        defaultTab: 'canceled',
      });
    } catch (error) {
      showAlert(
        'Cancellation Failed',
        extractApiErrorMessage(error, 'Could not cancel this appointment. Please try again.')
      );
    } finally {
      setCancelling(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/cancel-appointment-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
        <View style={styles.mainContentWrap}>
          
          <View style={styles.titleBlock}>
            <Text style={styles.mainTitle}>Cancel</Text>
            <Text style={styles.mainTitle}>Appointment</Text>
            <Text style={styles.subtitle}>
              Are you sure you want to cancel your appointment?
            </Text>
            <View style={styles.titleAccentBar} />
          </View>

          
          <View>
            <LinearGradient
              colors={[
                'rgba(255, 255, 255, 0.96)',
                'rgba(235, 245, 255, 0.92)',
                'rgba(219, 234, 254, 0.82)',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bookingCard}
            >
              
              <View style={styles.cardTopSpecular} />

              
              <LinearGradient
                colors={['#38BDF8', '#0066FF', '#0047AB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.bookingIconBadge}
              >
                <View style={styles.badgeSpecular} />
                <MaterialCommunityIcons
                  name="card-account-details-outline"
                  size={21}
                  color="#FFFFFF"
                />
              </LinearGradient>

              
              <View style={styles.bookingDivider} />

              
              <View style={styles.bookingTextCol}>
                <View style={styles.bookingLabelRow}>
                  <View style={styles.bookingDot} />
                  <Text style={styles.bookingLabel}>Booking ID</Text>
                </View>
                <Text style={styles.bookingIdValue}>{bookingId}</Text>
              </View>

              
              <TouchableOpacity
                style={styles.bookingCopyBtn}
                onPress={handleCopyBookingId}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={isCopied ? 'checkmark-circle' : 'copy-outline'}
                  size={14}
                  color={isCopied ? '#10B981' : '#0066FF'}
                />
                <Text
                  style={[
                    styles.bookingCopyText,
                    isCopied && { color: '#10B981' },
                  ]}
                >
                  {isCopied ? 'Copied' : 'Copy'}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          
          <View style={styles.reasonSection}>
            <View style={styles.reasonHeaderRow}>
              <LinearGradient
                colors={['#38BDF8', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.reasonHeaderBadge}
              >
                <Ionicons name="calendar-sharp" size={13} color="#FFFFFF" />
              </LinearGradient>
              <Text style={styles.reasonSectionTitle}>
                Reason for Cancellation
              </Text>
            </View>

            
            <TouchableOpacity
              style={styles.dropdownPillBtn}
              onPress={toggleDropdown}
              activeOpacity={0.8}
            >
              <Text style={styles.dropdownBtnText}>Select a Reason</Text>
              <Feather
                name={isDropdownOpen ? 'chevron-up' : 'chevron-down'}
                size={18}
                color="#0066FF"
              />
            </TouchableOpacity>

            
            {isDropdownOpen && (
              <View style={styles.reasonCard}>
                <View style={styles.reasonOptionsCol}>
                  {reasonsList.map((reason) => {
                    const isSelected = selectedReason === reason;
                    const isSchedule = reason === 'Schedule not available';
                    return (
                      <TouchableOpacity
                        key={reason}
                        style={styles.reasonOptionRow}
                        onPress={() => setSelectedReason(reason)}
                        activeOpacity={0.7}
                      >
                        {isSelected ? (
                          <LinearGradient
                            colors={
                              isSchedule
                                ? ['#38BDF8', '#0066FF']
                                : ['#60A5FA', '#2563EB']
                            }
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.reasonCircleSelected}
                          >
                            <Ionicons
                              name={isSchedule ? 'ban-outline' : 'checkmark'}
                              size={12}
                              color="#FFFFFF"
                            />
                          </LinearGradient>
                        ) : (
                          <View style={styles.reasonCircleCheck}>
                            <Ionicons name="checkmark" size={11} color="#93C5FD" />
                          </View>
                        )}
                        <Text
                          style={[
                            styles.reasonOptionText,
                            isSelected && styles.reasonOptionTextSelected,
                          ]}
                        >
                          {reason}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                
                <View style={styles.miniCalendarContainer}>
                  <View style={styles.binderRing1} />
                  <View style={styles.binderRing2} />
                  <View style={styles.miniCalendarCard}>
                    <LinearGradient
                      colors={['#3B82F6', '#1D4ED8']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.miniCalendarHeader}
                    >
                      <Text style={styles.miniCalendarHeaderText}>NOV</Text>
                    </LinearGradient>
                    <View style={styles.miniCalendarBody}>
                      <View style={styles.miniGridRow}>
                        <View style={[styles.miniGridDot, { backgroundColor: '#CBD5E1' }]} />
                        <View style={[styles.miniGridDot, { backgroundColor: '#94A3B8' }]} />
                        <View style={[styles.miniGridDot, { backgroundColor: '#EF4444' }]} />
                      </View>
                      <View style={styles.miniGridRow}>
                        <View style={[styles.miniGridDot, { backgroundColor: '#38BDF8' }]} />
                        <View style={[styles.miniGridDot, { backgroundColor: '#3B82F6' }]} />
                        <View style={[styles.miniGridDot, { backgroundColor: '#F59E0B' }]} />
                      </View>
                      <View style={styles.miniGridRow}>
                        <View style={[styles.miniGridDot, { backgroundColor: '#10B981' }]} />
                        <View style={[styles.miniGridDot, { backgroundColor: '#8B5CF6' }]} />
                        <View style={[styles.miniGridDot, { backgroundColor: '#EC4899' }]} />
                      </View>
                    </View>

                    
                    <LinearGradient
                      colors={['#06B6D4', '#0284C7']}
                      style={styles.miniClockBadge}
                    >
                      <Feather name="clock" size={10} color="#FFFFFF" />
                    </LinearGradient>
                  </View>
                </View>
              </View>
            )}
          </View>

          
          <View style={styles.warningCard}>
            <LinearGradient
              colors={['#FBBF24', '#F59E0B', '#D97706']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.warningIconCircle}
            >
              <View style={styles.badgeSpecular} />
              <Ionicons name="alert" size={15} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.warningTextWrap}>
              <Text style={styles.warningNoticeText}>
                <Text style={{ fontWeight: '800', color: '#B45309' }}>Note: </Text>
                {noticeText.replace(/^Note:\s*/i, '')}
              </Text>
            </View>
            <View style={styles.warningSparkles}>
              <MaterialCommunityIcons name="sparkles" size={16} color="#F59E0B" />
            </View>
          </View>
        </View>

        
        <View style={styles.bottomSection}>
          <View
            style={styles.swipeTrackWrapper}
            onLayout={(e) => {
              const w = e.nativeEvent.layout.width;
              if (w > 0 && Math.abs(w - trackWidth) > 2) {
                setTrackWidth(w);
              }
            }}
          >
            
            <LinearGradient
              colors={['#DC2626', '#EF4444', '#B91C1C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.8 }}
              style={styles.swipeTrack}
            >
              
              <Animated.View
                style={[
                  styles.swipeProgressFill,
                  { width: fillWidth },
                ]}
              >
                <LinearGradient
                  colors={['#991B1B', '#B91C1C']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ width: '100%', height: '100%' }}
                />
              </Animated.View>

              
              <Animated.View
                style={[
                  styles.swipeLabelRow,
                  { opacity: textOpacity },
                ]}
                pointerEvents="none"
              >
                <Text style={styles.swipeLabelText}>Swipe to Cancel</Text>
                <View style={styles.chevronsRow}>
                  <Feather
                    name="chevrons-right"
                    size={17}
                    color="rgba(255, 255, 255, 0.9)"
                    style={styles.chevronsIcon}
                  />
                </View>
              </Animated.View>

              
              <Animated.View
                style={[
                  styles.swipeThumb,
                  { transform: [{ translateX: panX }] },
                ]}
                {...panResponder.panHandlers}
              >
                <LinearGradient
                  colors={['#FFFFFF', '#FEE2E2']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.swipeThumbGradient}
                >
                  <Ionicons name="close" size={20} color="#DC2626" />
                </LinearGradient>
              </Animated.View>
            </LinearGradient>
          </View>
        </View>
      </View>
    </ScrollView>

    <Modal
        visible={showConfirmModal}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={closeConfirmation}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <LinearGradient
              colors={['#FEE2E2', '#FECACA']}
              style={styles.modalIconCircle}
            >
              <Ionicons name="alert-circle" size={34} color="#EF4444" />
            </LinearGradient>

            <Text style={styles.modalTitle}>Cancel Appointment?</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to cancel appointment{' '}
              <Text style={styles.modalBookingHighlight}>{bookingId}</Text>?
              {'\n'}This action cannot be undone.
            </Text>

            <View style={styles.modalInputWrap}>
              <Text style={styles.modalInputInstruction}>
                Type <Text style={styles.modalKeywordHighlight}>confirm</Text> to proceed:
              </Text>
              <TextInput
                style={[
                  styles.modalConfirmInput,
                  isConfirmValid && styles.modalConfirmInputValid,
                ]}
                value={confirmInputText}
                onChangeText={setConfirmInputText}
                placeholder='Type "confirm"'
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={closeConfirmation}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelText}>Keep</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalConfirmBtn,
                  !isConfirmValid && styles.modalConfirmBtnDisabled,
                ]}
                onPress={handleExecuteCancel}
                disabled={!isConfirmValid}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={
                    isConfirmValid
                      ? ['#FF4D4D', '#EF4444', '#DC2626']
                      : ['#E2E8F0', '#CBD5E1']
                  }
                  style={styles.modalConfirmGradient}
                >
                  <Text
                    style={[
                      styles.modalConfirmText,
                      !isConfirmValid && styles.modalConfirmTextDisabled,
                    ]}
                  >
                    Yes, Cancel
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ImageBackground>
  );
}
