import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import {
  extractApiErrorMessage,
  formatDateObjToIso,
  formatTime24To12,
  getAvailableSlots,
  rescheduleAppointment,
  showAlert,
  showConfirm,
} from '../api';
import styles from './time slot.styles';

function AnimatedProceedButton({ onPress, selectedSlotLabel, isReschedule, isSubmitting, disabled }) {
  const fillAnim = useRef(new Animated.Value(0)).current;
  const [isAnimating, setIsAnimating] = useState(false);

  const handlePress = () => {
    if (isAnimating || isSubmitting || disabled) return;
    setIsAnimating(true);

    Animated.timing(fillAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start(() => {
      onPress();
      setTimeout(() => {
        fillAnim.setValue(0);
        setIsAnimating(false);
      }, 500);
    });
  };

  const fillTranslateX = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [380, 0],
  });

  const textColor = fillAnim.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: ['#FFFFFF', '#FFFFFF', '#0066FF'],
  });

  const iconRotate = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const iconScale = fillAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.15, 1],
  });

  return (
    <TouchableOpacity
      style={[styles.ctaButton, disabled && { opacity: 0.5 }]}
      onPress={handlePress}
      activeOpacity={0.9}
      disabled={isAnimating || isSubmitting || disabled}
    >
      <LinearGradient
        colors={['#0066FF', '#004ECC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.ctaGradient}
      >
        <Animated.View
          style={[
            styles.animatedWhiteFill,
            { transform: [{ translateX: fillTranslateX }] },
          ]}
        />
        <Animated.Text style={[styles.ctaButtonText, { color: textColor }]}>
          {isSubmitting
            ? 'Please wait...'
            : isReschedule
            ? 'Confirm Reschedule'
            : selectedSlotLabel
            ? `Continue with ${selectedSlotLabel}`
            : 'Select a Time Slot'}
        </Animated.Text>
        <Animated.View
          style={[
            styles.ctaArrowCircle,
            {
              transform: [{ rotate: iconRotate }, { scale: iconScale }],
            },
          ]}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#0066FF" />
          ) : (
            <Feather name="arrow-up-right" size={15} color="#0066FF" />
          )}
        </Animated.View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export default function TimeSlotScreen({ navigation, route }) {
  const { userData } = useUser();
  const userName = route?.params?.userName || userData?.fullName || 'Patient';
  const doctor = route?.params?.doctor || {};
  const doctorId = doctor?.doctor_id || doctor?.id || '';
  const department = route?.params?.department || doctor?.department || 'General Medicine';
  const departmentId = route?.params?.departmentId || doctor?.department_id || '';
  const healthIssue = route?.params?.healthIssue || '';
  const healthIssueId = route?.params?.healthIssueId || '';
  const isoDate = route?.params?.isoDate || formatDateObjToIso(new Date());
  const dateStr = route?.params?.fullDateStr || isoDate;
  const displayDate = route?.params?.date || isoDate;
  const isReschedule = route?.params?.isReschedule || false;
  const rescheduleAptId = route?.params?.rescheduleAptId || '';

  const [slotsData, setSlotsData] = useState({
    morning: [],
    afternoon: [],
    evening: [],
  });
  const [selectedSlotObj, setSelectedSlotObj] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!doctorId || !isoDate) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    const fetchSlots = async () => {
      setIsLoading(true);
      try {
        const list = await getAvailableSlots({
          doctor_id: doctorId,
          appointment_date: isoDate,
        });
        if (!isMounted) return;

        const now = new Date();
        const isToday = isoDate === formatDateObjToIso(now);
        const nowMinutes = now.getHours() * 60 + now.getMinutes();

        const grouped = { morning: [], afternoon: [], evening: [] };
        const items = Array.isArray(list) ? list : [];
        items.forEach((slot) => {
          const start24 = String(slot.start_time || '').slice(0, 5);
          const [hourStr, minuteStr] = start24.split(':');
          const hour = Number(hourStr || 0);
          const minute = Number(minuteStr || 0);
          if (isToday && hour * 60 + minute <= nowMinutes) {
            return;
          }
          const formatted = {
            slot_id: slot.slot_id,
            start_time: start24,
            end_time: String(slot.end_time || '').slice(0, 5),
            label: formatTime24To12(start24),
          };
          if (hour < 12) grouped.morning.push(formatted);
          else if (hour < 17) grouped.afternoon.push(formatted);
          else grouped.evening.push(formatted);
        });

        setSlotsData(grouped);
        const firstAvailable =
          grouped.morning[0] || grouped.afternoon[0] || grouped.evening[0] || null;
        setSelectedSlotObj(firstAvailable);
      } catch (error) {
        if (isMounted) {
          showAlert(
            'Unable to Load Slots',
            extractApiErrorMessage(error, 'Could not fetch available slots for this date.')
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchSlots();
    return () => {
      isMounted = false;
    };
  }, [doctorId, isoDate]);

  const handleProceed = () => {
    if (!selectedSlotObj) {
      showAlert('Select Time Slot', 'Please select an available time slot.');
      return;
    }

    if (isReschedule) {
      if (!rescheduleAptId || !userData?.patientId) {
        showAlert('Missing Details', 'Unable to reschedule without appointment and patient details.');
        return;
      }

      const newDateTimeStr = `${displayDate}, ${selectedSlotObj.label}`;
      showConfirm(
        'Confirm Reschedule',
        `Reschedule your appointment with ${doctor?.name || 'Doctor'} to:\n${newDateTimeStr}?`,
        async () => {
          setIsSubmitting(true);
          try {
            await rescheduleAppointment({
              appointment_id: rescheduleAptId,
              booked_by_patient_id: userData.patientId,
              appointment_date: isoDate,
              start_time: selectedSlotObj.start_time,
              reason: 'Rescheduled by patient',
            });
            showAlert(
              'Success',
              `Appointment rescheduled successfully to:\n${newDateTimeStr}`,
              [
                {
                  text: 'OK',
                  onPress: () =>
                    navigation.navigate('upcoming appointment', {
                      defaultTab: 'upcoming',
                    }),
                },
              ]
            );
          } catch (error) {
            showAlert(
              'Reschedule Failed',
              extractApiErrorMessage(error, 'Unable to reschedule appointment.')
            );
          } finally {
            setIsSubmitting(false);
          }
        }
      );
      return;
    }

    navigation.navigate('appointment details - before confirmation', {
      userName,
      doctor,
      department,
      departmentId,
      healthIssue,
      healthIssueId,
      date: displayDate,
      isoDate,
      fullDateStr: dateStr,
      slot: selectedSlotObj.label,
      startTime24: selectedSlotObj.start_time,
      isFollowUp: Boolean(route?.params?.isFollowUp),
      consultationId: route?.params?.consultationId || '',
    });
  };

  const renderSlotPill = (slotObj) => {
    const isSelected = selectedSlotObj?.start_time === slotObj.start_time;

    return (
      <TouchableOpacity
        key={slotObj.slot_id || slotObj.start_time}
        style={[styles.slotPill, isSelected && styles.slotPillSelected]}
        onPress={() => setSelectedSlotObj(slotObj)}
        activeOpacity={0.82}
      >
        <Feather
          name="clock"
          size={14}
          color={isSelected ? '#FFFFFF' : '#0066FF'}
        />
        <Text style={[styles.slotText, isSelected && styles.slotTextSelected]}>
          {slotObj.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const hasAnySlots =
    slotsData.morning.length > 0 ||
    slotsData.afternoon.length > 0 ||
    slotsData.evening.length > 0;

  return (
    <ImageBackground
      source={require('../../assets/images/time-slot-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.fixedScreen}>
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={22} color="#0066FF" />
          </TouchableOpacity>

          <View style={styles.titleWrapper}>
            <Text style={styles.headerTitle}>Select Time Slot</Text>
          </View>

          <View style={styles.placeholder} />
        </View>

        <View style={styles.dateRow}>
          <Feather name="calendar" size={13} color="#0066FF" />
          <Text style={styles.dateText}>{dateStr}</Text>
        </View>

        {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0066FF" />
          </View>
        ) : (
          <ScrollView
            style={styles.sectionsWrap}
            contentContainerStyle={styles.sectionsScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {!hasAnySlots ? (
              <View style={{ paddingVertical: 48, alignItems: 'center', paddingHorizontal: 20 }}>
                <Ionicons name="calendar-outline" size={40} color="#94A3B8" />
                <Text style={{ color: '#475569', fontSize: 15, textAlign: 'center', marginTop: 12 }}>
                  No available slots for this date. Please select another date.
                </Text>
              </View>
            ) : (
              <>
                {slotsData.morning.length > 0 && (
                  <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeaderRow}>
                      <View style={[styles.sectionIconBadge, { backgroundColor: '#FEF3C7' }]}>
                        <Ionicons name="sunny-outline" size={16} color="#D97706" />
                      </View>
                      <Text style={styles.sectionLabel}>Morning</Text>
                    </View>
                    <View style={styles.slotsGrid}>
                      {slotsData.morning.map(renderSlotPill)}
                    </View>
                  </View>
                )}

                {slotsData.afternoon.length > 0 && (
                  <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeaderRow}>
                      <View style={[styles.sectionIconBadge, { backgroundColor: '#FFEDD5' }]}>
                        <Ionicons name="sunny" size={16} color="#EA580C" />
                      </View>
                      <Text style={styles.sectionLabel}>Afternoon</Text>
                    </View>
                    <View style={styles.slotsGrid}>
                      {slotsData.afternoon.map(renderSlotPill)}
                    </View>
                  </View>
                )}

                {slotsData.evening.length > 0 && (
                  <View style={styles.sectionBlock}>
                    <View style={styles.sectionHeaderRow}>
                      <View style={[styles.sectionIconBadge, { backgroundColor: '#EDE9FE' }]}>
                        <Ionicons name="moon-outline" size={15} color="#7C3AED" />
                      </View>
                      <Text style={styles.sectionLabel}>Evening</Text>
                    </View>
                    <View style={styles.slotsGrid}>
                      {slotsData.evening.map(renderSlotPill)}
                    </View>
                  </View>
                )}
              </>
            )}

            <View style={styles.bottomDock}>
              <AnimatedProceedButton
                selectedSlotLabel={selectedSlotObj?.label}
                isReschedule={isReschedule}
                isSubmitting={isSubmitting}
                disabled={!hasAnySlots || !selectedSlotObj}
                onPress={handleProceed}
              />
            </View>
          </ScrollView>
        )}
      </View>
    </ImageBackground>
  );
}
