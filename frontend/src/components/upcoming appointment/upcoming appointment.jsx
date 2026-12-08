import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageBackground,
  RefreshControl,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import {
  formatIsoDateToDisplay,
  formatTime24To12,
  getDepartments,
  getDoctors,
  getMyAppointments,
  getWeekdayName,
  mapBackendDoctor,
} from '../api';
import styles from './upcoming appointment.styles';

const mapBackendAppointmentStatus = (backendStatus) => {
  const upper = String(backendStatus || '').toUpperCase();
  if (upper === 'COMPLETED') return 'Completed';
  if (upper === 'CANCELLED' || upper === 'CANCELED' || upper === 'NO_SHOW') return 'Canceled';
  return 'Upcoming';
};

export default function UpcomingAppointmentScreen({
  navigation,
  route,
  embedded,
  onSwitchTab,
}) {
  const { userData } = useUser();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAppointments = useCallback(async (isRefresh = false) => {
    if (!userData?.patientId) {
      setAppointments([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [rawApts, rawDocs, rawDepts] = await Promise.all([
        getMyAppointments(userData.patientId),
        getDoctors().catch(() => []),
        getDepartments().catch(() => []),
      ]);

      const deptMap = {};
      (rawDepts || []).forEach((d) => {
        deptMap[d.department_id] = d.name;
      });

      const docsMap = {};
      (rawDocs || []).forEach((doc, idx) => {
        docsMap[doc.doctor_id] = mapBackendDoctor(
          doc,
          deptMap[doc.department_id] || '',
          idx
        );
      });

      const normalized = (rawApts || []).map((apt) => {
        const mappedDoc = docsMap[apt.doctor_id] || null;
        const specialtyName =
          mappedDoc?.specialty || deptMap[apt.department_id] || 'Specialist';
        const formattedDate = formatIsoDateToDisplay(apt.appointment_date);
        const formattedTime = formatTime24To12(apt.start_time);

        return {
          id: apt.appointment_id,
          bookingId: apt.appointment_id,
          doctorId: apt.doctor_id,
          departmentId: apt.department_id,
          healthIssueId: apt.health_issue_id,
          doctorName: mappedDoc?.name || apt.doctor_name || 'Consulting Doctor',
          specialty: specialtyName,
          doctorImage:
            mappedDoc?.image || require('../../assets/images/doctors/doc_priya_thumb.png'),
          doctor: mappedDoc || {
            id: apt.doctor_id,
            doctor_id: apt.doctor_id,
            name: apt.doctor_name || 'Consulting Doctor',
            specialty: specialtyName,
            image: require('../../assets/images/doctors/doc_priya_thumb.png'),
            consultationFee: Number(apt.consultation_fee || 0),
          },
          isoDate: apt.appointment_date || '',
          startTime24: apt.start_time || '',
          date:
            formattedDate && formattedTime
              ? `${formattedDate}, ${formattedTime}`
              : formattedDate || formattedTime || 'Scheduled',
          weekday: getWeekdayName(apt.appointment_date),
          hospital: apt.hospital_name || 'LUX Healthcare Hospital',
          amount: Number(apt.consultation_fee || mappedDoc?.consultationFee || 0),
          status: mapBackendAppointmentStatus(apt.status),
          backendStatus: apt.status || 'PENDING',
          paymentStatus: apt.payment_status || 'PENDING',
        };
      });

      setAppointments(normalized);
    } catch {
      setAppointments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userData?.patientId]);

  useFocusEffect(
    useCallback(() => {
      if (route?.params?.defaultTab) {
        setActiveTab(route.params.defaultTab);
      }
      loadAppointments(false);
    }, [route?.params?.defaultTab, loadAppointments])
  );

  const upcomingCount = appointments.filter((item) => item.status === 'Upcoming').length;
  const completedCount = appointments.filter(
    (item) => item.status === 'Completed' || item.status === 'Compliable'
  ).length;
  const canceledCount = appointments.filter((item) => item.status === 'Canceled').length;

  const displayedAppointments = appointments.filter((item) => {
    if (activeTab === 'upcoming') return item.status === 'Upcoming';
    if (activeTab === 'completed')
      return item.status === 'Completed' || item.status === 'Compliable';
    if (activeTab === 'canceled') return item.status === 'Canceled';
    return true;
  });

  const handleCancelAppointment = (item) => {
    navigation.navigate('cancel appointment', {
      appointmentId: item.id,
      bookingId: item.bookingId || item.id,
      doctorName: item.doctorName,
      date: item.date,
      appointment: item,
    });
  };

  const handleReschedule = (item) => {
    navigation.navigate('reschedule appointment', {
      rescheduleAptId: item.id,
      doctor: item.doctor || {
        id: item.doctorId,
        doctor_id: item.doctorId,
        name: item.doctorName,
        specialty: item.specialty,
        image: item.doctorImage,
      },
      departmentId: item.departmentId,
      isoDate: item.isoDate,
      appointment: item,
      currentDate: item.date,
      date: item.date,
    });
  };

  const handleViewDetails = (item) => {
    navigation.navigate('AppointmentDetailsAfterConfirmation', {
      appointment: item,
    });
  };

  const parseSchedule = (item) => {
    const dateStr = item?.date || '';
    const parts = dateStr.split(',');
    const date = parts[0]?.trim() || '';
    const time = parts[1]?.trim() || '';
    const day = item?.weekday || (item?.isoDate ? getWeekdayName(item.isoDate) : '');

    return { date, day, time };
  };

  const formatHospitalName = (name) => {
    if (!name || name.toLowerCase().includes('lux')) {
      return 'Hospital';
    }
    return name.trim();
  };

  const renderAppointmentItem = ({ item }) => {
    const isUpcoming = item.status === 'Upcoming';
    const isCompleted =
      item.status === 'Completed' || item.status === 'Compliable';
    const isCanceled = item.status === 'Canceled';

    const { date, day, time } = parseSchedule(item);
    const hospitalDisplay = formatHospitalName(item.hospital);
    const docImgSource =
      typeof item.doctorImage === 'string'
        ? { uri: item.doctorImage }
        : item.doctorImage || require('../../assets/images/doctors/doc_priya_thumb.png');

    return (
      <View style={styles.appointmentCard}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleViewDetails(item)}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.avatarOuterRing}>
              <Image
                source={docImgSource}
                style={styles.doctorAvatar}
                resizeMode="cover"
              />
              <View style={styles.avatarBadge}>
                <MaterialCommunityIcons name="plus" size={13} color="#FFFFFF" />
              </View>
            </View>

            <View style={styles.doctorDetailsCol}>
              <Text style={styles.doctorName}>{item.doctorName}</Text>
              <Text style={styles.doctorSpecialty}>{item.specialty}</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.scheduleGrid}>
          <View style={styles.scheduleDateCol}>
            <Ionicons name="calendar-outline" size={16} color="#0066FF" style={styles.scheduleColIcon} />
            <View style={styles.scheduleTextWrap}>
              <Text style={styles.dateBold} numberOfLines={1}>{date}</Text>
              <Text style={styles.dayLight} numberOfLines={1}>{day}</Text>
            </View>
          </View>

          <View style={styles.scheduleDivider} />

          <View style={styles.scheduleTimeCol}>
            <Ionicons name="time-outline" size={16} color="#0066FF" style={styles.scheduleColIcon} />
            <View style={styles.scheduleTextWrap}>
              <Text style={styles.timeBold} numberOfLines={1}>{time}</Text>
            </View>
          </View>

          <View style={styles.scheduleDivider} />

          <View style={styles.scheduleHospitalCol}>
            <MaterialCommunityIcons name="hospital-building" size={16} color="#0066FF" style={styles.scheduleColIcon} />
            <View style={styles.scheduleTextWrap}>
              <Text style={styles.hospitalBold} numberOfLines={1}>
                {hospitalDisplay}
              </Text>
            </View>
          </View>
        </View>

        {isUpcoming && (
          <View style={styles.statusBanner}>
            <MaterialCommunityIcons name="pulse" size={17} color="#0066FF" />
            <Text style={styles.statusBannerText}>Appointment is on schedule</Text>
          </View>
        )}

        {isUpcoming && (
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity
              style={styles.rescheduleBtnWrap}
              onPress={() => handleReschedule(item)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#0047AB', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.rescheduleBtn}
              >
                <MaterialCommunityIcons name="calendar-clock" size={18} color="#FFFFFF" style={styles.rescheduleIcon} />
                <Text style={styles.rescheduleBtnText}>Reschedule</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => handleCancelAppointment(item)}
              activeOpacity={0.8}
            >
              <Feather name="x" size={18} color="#EF4444" style={styles.cancelIcon} />
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        {isCompleted && (
          <View style={styles.completedBottomBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#16A34A" style={styles.bottomStatusIcon} />
            <Text style={styles.completedBottomText}>Completed</Text>
          </View>
        )}

        {isCanceled && (
          <View style={styles.canceledBottomBadge}>
            <Ionicons name="close-circle" size={16} color="#DC2626" style={styles.bottomStatusIcon} />
            <Text style={styles.canceledBottomText}>Cancelled</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <ImageBackground
      source={require('../../assets/images/my-appointments-bg.png')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      <View style={styles.content}>
        <View style={styles.topHeaderRow}>
          <TouchableOpacity
            style={styles.headerCircleBtn}
            onPress={() => {
              if (embedded && onSwitchTab) {
                onSwitchTab('Home');
              } else if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('Dashboard');
              }
            }}
            activeOpacity={0.75}
          >
            <Feather name="chevron-left" size={24} color="#0A2540" />
          </TouchableOpacity>
        </View>

        <View style={styles.tabsWrapper}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'upcoming' && styles.tabButtonActive]}
            onPress={() => setActiveTab('upcoming')}
            activeOpacity={0.85}
          >
            {activeTab === 'upcoming' ? (
              <LinearGradient
                colors={['#0047AB', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.activeTabGradient}
              >
                <Ionicons name="calendar-outline" size={14} color="#FFFFFF" style={styles.tabIcon} />
                <Text style={styles.activeTabText} numberOfLines={1}>Upcoming</Text>
                <View style={styles.tabCountBadge}>
                  <Text style={styles.tabCountText}>{upcomingCount}</Text>
                </View>
              </LinearGradient>
            ) : (
              <View style={styles.inactiveTabContent}>
                <Ionicons name="calendar-outline" size={14} color="#64748B" style={styles.tabIcon} />
                <Text style={styles.inactiveTabText} numberOfLines={1}>Upcoming</Text>
              </View>
            )}
          </TouchableOpacity>

          {activeTab !== 'upcoming' && activeTab !== 'completed' && (
            <View style={styles.tabDivider} />
          )}

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'completed' && styles.tabButtonActive]}
            onPress={() => setActiveTab('completed')}
            activeOpacity={0.85}
          >
            {activeTab === 'completed' ? (
              <LinearGradient
                colors={['#0047AB', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.activeTabGradient}
              >
                <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" style={styles.tabIcon} />
                <Text style={styles.activeTabText} numberOfLines={1}>Completed</Text>
                {completedCount > 0 && (
                  <View style={styles.tabCountBadge}>
                    <Text style={styles.tabCountText}>{completedCount}</Text>
                  </View>
                )}
              </LinearGradient>
            ) : (
              <View style={styles.inactiveTabContent}>
                <Ionicons name="checkmark-circle" size={14} color="#64748B" style={styles.tabIcon} />
                <Text style={styles.inactiveTabText} numberOfLines={1}>Completed</Text>
              </View>
            )}
          </TouchableOpacity>

          {activeTab !== 'completed' && activeTab !== 'canceled' && (
            <View style={styles.tabDivider} />
          )}

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'canceled' && styles.tabButtonActive]}
            onPress={() => setActiveTab('canceled')}
            activeOpacity={0.85}
          >
            {activeTab === 'canceled' ? (
              <LinearGradient
                colors={['#0047AB', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.activeTabGradient}
              >
                <Ionicons name="close-circle" size={14} color="#FFFFFF" style={styles.tabIcon} />
                <Text style={styles.activeTabText} numberOfLines={1}>Cancelled</Text>
                {canceledCount > 0 && (
                  <View style={styles.tabCountBadge}>
                    <Text style={styles.tabCountText}>{canceledCount}</Text>
                  </View>
                )}
              </LinearGradient>
            ) : (
              <View style={styles.inactiveTabContent}>
                <Ionicons name="close-circle" size={14} color="#64748B" style={styles.tabIcon} />
                <Text style={styles.inactiveTabText} numberOfLines={1}>Cancelled</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {loading && appointments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color="#0066FF" />
            <Text style={[styles.emptyText, { marginTop: 12 }]}>Loading appointments...</Text>
          </View>
        ) : (
          <FlatList
            data={displayedAppointments}
            renderItem={renderAppointmentItem}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={[styles.listContent, embedded && { paddingBottom: 100 }]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => loadAppointments(true)}
                colors={['#0066FF']}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="calendar-clear-outline" size={44} color="#94A3B8" />
                <Text style={styles.emptyText}>No appointments found</Text>
              </View>
            }
          />
        )}
      </View>
    </ImageBackground>
  );
}
