import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import {
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { formatDateObjToDisplay, formatDateObjToIso, showAlert } from '../api';
import styles from './appointment date.styles';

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

export default function AppointmentDateScreen({ navigation, route }) {
  const userName = route?.params?.userName || 'Patient';
  const doctor = route?.params?.doctor || {};

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const defaultSelected = useMemo(() => {
    const d = new Date(today);
    if (d.getDay() === 0) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  }, [today]);

  const [currentYear, setCurrentYear] = useState(defaultSelected.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(defaultSelected.getMonth());
  const [selectedDate, setSelectedDate] = useState(defaultSelected.getDate());

  const handlePrevMonth = () => {
    const prevLastDay = new Date(currentYear, currentMonth, 0);
    if (prevLastDay < today) return;

    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDate(null);
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

  const getDateObj = (day) => {
    if (!day) return null;
    return new Date(currentYear, currentMonth, day);
  };

  const isPastDate = (dateObj) => {
    if (!dateObj) return false;
    return dateObj < today;
  };

  const isSundayObj = (dateObj) => {
    if (!dateObj) return false;
    return dateObj.getDay() === 0;
  };

  const selectedDateObj = getDateObj(selectedDate);
  const isAvailable =
    selectedDateObj !== null &&
    !isPastDate(selectedDateObj) &&
    !isSundayObj(selectedDateObj);

  const navigateToTimeSlot = (dateObj) => {
    const target = dateObj || defaultSelected;
    const isoDate = formatDateObjToIso(target);
    const displayDate = formatDateObjToDisplay(target);
    const fullDayName = FULL_DAYS_OF_WEEK[target.getDay()];
    const fullDateStr = `${displayDate}, ${fullDayName}`;

    navigation.navigate('TimeSlot', {
      userName,
      doctor,
      department: route?.params?.department,
      departmentId: route?.params?.departmentId || doctor?.department_id,
      healthIssue: route?.params?.healthIssue,
      healthIssueId: route?.params?.healthIssueId,
      date: displayDate,
      isoDate,
      fullDateStr,
      isReschedule: route?.params?.isReschedule || false,
      rescheduleAptId: route?.params?.rescheduleAptId,
    });
  };

  const handleDatePress = (day) => {
    const dateObj = getDateObj(day);
    if (!dateObj) return;

    if (isPastDate(dateObj)) {
      showAlert('Past Date', 'Please select today or a future date.');
      return;
    }
    if (isSundayObj(dateObj)) {
      showAlert(
        'Clinic Closed',
        'Doctor is not available on Sundays. Please select an available date.'
      );
      return;
    }
    setSelectedDate(day);
  };

  const handleQuickDayPress = (dateObj) => {
    if (isSundayObj(dateObj)) {
      showAlert(
        'Clinic Closed',
        'Doctor is not available on Sundays. Please select an available date.'
      );
      return;
    }
    setCurrentYear(dateObj.getFullYear());
    setCurrentMonth(dateObj.getMonth());
    setSelectedDate(dateObj.getDate());
  };

  const handleSelectTimeSlotPress = () => {
    if (!selectedDateObj) {
      showAlert('Select Date', 'Please select a date from the calendar.');
      return;
    }
    if (isPastDate(selectedDateObj)) {
      showAlert('Past Date', 'Please select today or a future date.');
      return;
    }
    if (isSundayObj(selectedDateObj)) {
      showAlert(
        'Doctor Unavailable',
        'Doctor is unavailable on this date. Please select an available consultation date.'
      );
      return;
    }
    navigateToTimeSlot(selectedDateObj);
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
    const list = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      list.push(d);
    }
    return list;
  }, [today]);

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
            <Text style={styles.headerTitle}>Select Date</Text>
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
              <Text style={styles.sectionHint}>Next 7 Days</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizonStrip}
            >
              {quickDays.map((dateObj) => {
                const isSel =
                  selectedDate === dateObj.getDate() &&
                  currentMonth === dateObj.getMonth() &&
                  currentYear === dateObj.getFullYear();
                const isSun = isSundayObj(dateObj);
                const dayLabel = DAYS_OF_WEEK[dateObj.getDay()].toUpperCase();

                return (
                  <TouchableOpacity
                    key={formatDateObjToIso(dateObj)}
                    style={[
                      styles.horizonCard,
                      isSel && styles.horizonCardSelected,
                      isSun && styles.horizonCardDisabled,
                    ]}
                    onPress={() => handleQuickDayPress(dateObj)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.horizonDayLabel,
                        isSel && styles.horizonDayLabelSelected,
                        isSun && styles.horizonTextDisabled,
                      ]}
                    >
                      {dayLabel}
                    </Text>
                    <Text
                      style={[
                        styles.horizonDateNumber,
                        isSel && styles.horizonDateNumberSelected,
                        isSun && styles.horizonTextDisabled,
                      ]}
                    >
                      {dateObj.getDate()}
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

                const dateObj = getDateObj(day);
                const isSelected = selectedDate === day;
                const isSun = isSundayObj(dateObj);
                const isPast = isPastDate(dateObj);
                const isDisabled = isSun || isPast;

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
