import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import {
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  formatDateObjToDisplay,
  formatDateObjToIso,
  showAlert,
} from '../api';
import styles from './reschedule appointment.styles';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function RescheduleAppointmentScreen({ navigation, route }) {
  const rescheduleAptId =
    route?.params?.rescheduleAptId ||
    route?.params?.appointment?.id ||
    '';

  const doctor = route?.params?.doctor || {
    name: route?.params?.appointment?.doctorName || 'Consulting Doctor',
    specialty: route?.params?.appointment?.specialty || 'Specialist',
  };
  const doctorName =
    doctor?.name ||
    route?.params?.appointment?.doctorName ||
    'Consulting Doctor';

  const incomingIsoDate =
    route?.params?.isoDate ||
    route?.params?.appointment?.isoDate ||
    '';
  const incomingDateStr =
    route?.params?.currentDate ||
    route?.params?.appointment?.date ||
    route?.params?.date;

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const getDefaultFutureDate = () => {
    const base = new Date(today);
    if (base.getDay() === 0) {
      base.setDate(base.getDate() + 1);
    }
    return { year: base.getFullYear(), month: base.getMonth(), day: base.getDate() };
  };

  const parseInitialDate = (isoStr, dateStr) => {
    const fallback = getDefaultFutureDate();

    if (isoStr && /^\d{4}-\d{2}-\d{2}$/.test(isoStr)) {
      const [y, m, d] = isoStr.split('-').map((n) => parseInt(n, 10));
      const candidate = new Date(y, m - 1, d);
      if (!isNaN(candidate.getTime()) && candidate >= today && candidate.getDay() !== 0) {
        return { year: y, month: m - 1, day: d };
      }
    }

    if (!dateStr) return fallback;

    const cleaned = dateStr.split(',')[0].trim();
    const parts = cleaned.split(' ');
    if (parts.length >= 3) {
      const parsedDay = parseInt(parts[0], 10);
      const monthStr = parts[1].toLowerCase().slice(0, 3);
      const monthIdx = MONTH_NAMES.findIndex((m) =>
        m.toLowerCase().startsWith(monthStr)
      );
      const parsedYear = parseInt(parts[2], 10);

      if (!isNaN(parsedDay) && monthIdx !== -1 && !isNaN(parsedYear)) {
        const candidate = new Date(parsedYear, monthIdx, parsedDay);
        if (!isNaN(candidate.getTime()) && candidate >= today && candidate.getDay() !== 0) {
          return { year: parsedYear, month: monthIdx, day: parsedDay };
        }
      }
    }

    return fallback;
  };

  const initialDate = parseInitialDate(incomingIsoDate, incomingDateStr);

  const [currentYear, setCurrentYear] = useState(initialDate.year);
  const [currentMonth, setCurrentMonth] = useState(initialDate.month);
  const [selectedDate, setSelectedDate] = useState(initialDate.day);

  useEffect(() => {
    const parsed = parseInitialDate(incomingIsoDate, incomingDateStr);
    setCurrentYear(parsed.year);
    setCurrentMonth(parsed.month);
    setSelectedDate(parsed.day);
  }, [incomingIsoDate, incomingDateStr]);

  const handlePrevMonth = () => {
    if (
      currentYear < today.getFullYear() ||
      (currentYear === today.getFullYear() && currentMonth <= today.getMonth())
    ) {
      return;
    }
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  const getDayOfWeek = (day) => {
    if (!day) return 0;
    return new Date(currentYear, currentMonth, day).getDay();
  };

  const isSunday = (day) => {
    if (!day) return false;
    return getDayOfWeek(day) === 0;
  };

  const isPastDate = (day) => {
    if (!day) return false;
    const target = new Date(currentYear, currentMonth, day);
    return target < today;
  };

  const isAvailable =
    selectedDate !== null && !isSunday(selectedDate) && !isPastDate(selectedDate);

  const getDayName = (day) => {
    return DAYS_OF_WEEK[getDayOfWeek(day)];
  };

  const getFullDayName = (day) => {
    return FULL_DAYS_OF_WEEK[getDayOfWeek(day)];
  };

  const navigateToTimeSlot = (dayToUse) => {
    const day = dayToUse || selectedDate || today.getDate();
    const dateObj = new Date(currentYear, currentMonth, day);
    const isoDate = formatDateObjToIso(dateObj);
    const dateFormatted = formatDateObjToDisplay(dateObj);
    const fullDateStr = `${dateFormatted}, ${getFullDayName(day)}`;

    navigation.navigate('time slot', {
      isReschedule: true,
      rescheduleAptId,
      doctor: { ...doctor, name: doctorName },
      departmentId: route?.params?.departmentId || doctor?.department_id || '',
      isoDate,
      date: dateFormatted,
      fullDateStr,
    });
  };

  const handleDatePress = (day) => {
    if (isPastDate(day)) {
      showAlert('Past Date', 'Please select today or a future consultation date.');
      return;
    }
    if (isSunday(day)) {
      showAlert(
        'Clinic Closed',
        'Doctor is not available on Sundays. Please select an available date.'
      );
      return;
    }
    setSelectedDate(day);
  };

  const handleSelectTimeSlotPress = () => {
    if (!selectedDate) {
      showAlert('Select Date', 'Please select a date from the calendar.');
      return;
    }
    if (isPastDate(selectedDate) || isSunday(selectedDate)) {
      showAlert(
        'Doctor Unavailable',
        'Doctor is unavailable on this date. Please select an available consultation date.'
      );
      return;
    }
    navigateToTimeSlot(selectedDate);
  };

  const totalSlots = Math.ceil((firstDayIndex + daysInMonth) / 7) * 7;
  const calendarDays = useMemo(() => {
    const list = [];
    for (let i = 0; i < totalSlots; i++) {
      const dayNumber = i - firstDayIndex + 1;
      if (dayNumber > 0 && dayNumber <= daysInMonth) {
        list.push(dayNumber);
      } else {
        list.push(null);
      }
    }
    return list;
  }, [totalSlots, firstDayIndex, daysInMonth]);

  const quickDays = useMemo(() => {
    const isCurrentMonth =
      currentYear === today.getFullYear() && currentMonth === today.getMonth();
    const minDay = isCurrentMonth ? today.getDate() : 1;
    const start = Math.max(minDay, Math.min(selectedDate - 2, daysInMonth - 6));
    const days = [];
    for (let d = start; d < start + 7 && d <= daysInMonth; d++) {
      days.push(d);
    }
    return days;
  }, [selectedDate, daysInMonth, currentYear, currentMonth, today]);

  return (
    <ImageBackground
      source={require('../../assets/images/appointment-date-bg.jpg')}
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
            <Text style={styles.headerTitle}>Reschedule Appointment</Text>
            <Text style={styles.headerDoctorSubtitle}>{doctorName}</Text>
          </View>

          <View style={styles.placeholder} />
        </View>

        <View style={styles.contentWrap}>
          <View style={styles.horizonSection}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleRow}>
                <Feather name="calendar" size={14} color="#0066FF" />
                <Text style={styles.sectionTitle}>Quick Select</Text>
              </View>
              <Text style={styles.sectionHint}>Available Dates</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizonStrip}
            >
              {quickDays.map((dayNum) => {
                const isSel = selectedDate === dayNum;
                const isDisabled = isSunday(dayNum) || isPastDate(dayNum);
                const dayLabel = getDayName(dayNum).toUpperCase();

                return (
                  <TouchableOpacity
                    key={`quick-${dayNum}`}
                    style={[
                      styles.horizonCard,
                      isSel && styles.horizonCardSelected,
                      isDisabled && styles.horizonCardDisabled,
                    ]}
                    onPress={() => handleDatePress(dayNum)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.horizonDayLabel,
                        isSel && styles.horizonDayLabelSelected,
                        isDisabled && styles.horizonTextDisabled,
                      ]}
                    >
                      {dayLabel}
                    </Text>
                    <Text
                      style={[
                        styles.horizonDateNumber,
                        isSel && styles.horizonDateNumberSelected,
                        isDisabled && styles.horizonTextDisabled,
                      ]}
                    >
                      {dayNum}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.calendarCard}>
            <View style={styles.calendarHeaderRow}>
              <View style={styles.monthPillContainer}>
                <TouchableOpacity
                  onPress={handlePrevMonth}
                  style={styles.monthNavBtn}
                  activeOpacity={0.7}
                >
                  <Feather
                    name="chevron-left"
                    size={16}
                    color="#0F172A"
                    style={styles.monthNavChevron}
                  />
                </TouchableOpacity>

                <View style={styles.monthTitleWrapper}>
                  <Text style={styles.monthTitleText}>
                    {MONTH_NAMES[currentMonth]} {currentYear}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={handleNextMonth}
                  style={styles.monthNavBtn}
                  activeOpacity={0.7}
                >
                  <Feather
                    name="chevron-right"
                    size={16}
                    color="#0F172A"
                    style={styles.monthNavChevron}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.weekdaysHeader}>
              {DAYS_OF_WEEK.map((d, index) => (
                <View key={d} style={styles.weekdayCell}>
                  <Text
                    style={[
                      styles.weekdayText,
                      index === 0 && styles.sundayHeaderText,
                    ]}
                  >
                    {d}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.daysMatrix}>
              {calendarDays.map((day, idx) => {
                if (day === null) {
                  return <View key={`blank-${idx}`} style={styles.daySlot} />;
                }

                const isSelected = selectedDate === day;
                const isDisabled = isSunday(day) || isPastDate(day);

                return (
                  <TouchableOpacity
                    key={`cal-day-${day}`}
                    style={styles.daySlot}
                    onPress={() => handleDatePress(day)}
                    activeOpacity={0.8}
                  >
                    {isSelected ? (
                      <LinearGradient
                        colors={['#0066FF', '#0047BA']}
                        style={styles.selectedDayBadge}
                      >
                        <Text style={styles.selectedDayNumber}>{day}</Text>
                      </LinearGradient>
                    ) : (
                      <View
                        style={[
                          styles.regularDayBadge,
                          isDisabled && styles.sundayDayBadge,
                        ]}
                      >
                        <Text
                          style={[
                            styles.regularDayNumber,
                            isDisabled && styles.sundayDayNumber,
                          ]}
                        >
                          {day}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.bottomDock}>
            <TouchableOpacity
              style={[
                styles.ctaButton,
                !isAvailable && styles.ctaButtonDisabled,
              ]}
              onPress={handleSelectTimeSlotPress}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={
                  isAvailable
                    ? ['#0066FF', '#004ECC']
                    : ['#94A3B8', '#94A3B8']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ctaGradient}
              >
                <Text style={styles.ctaButtonText}>
                  Choose Time Slot
                </Text>
                <View style={styles.ctaArrowCircle}>
                  <Feather name="arrow-right" size={16} color="#0066FF" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}
