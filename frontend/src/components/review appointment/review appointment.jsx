import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ImageBackground,
  Platform,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import {
  bookFollowUpAppointment,
  extractApiErrorMessage,
  getWeekdayName,
  showAlert,
} from '../api';
import styles from './review appointment.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ReviewAppointmentScreen({ navigation, route }) {
  const { userData } = useUser();

  const doctor = route?.params?.doctor || {};
  const department =
    route?.params?.department || doctor?.department || doctor?.specialty || 'General Medicine';
  const departmentId = route?.params?.departmentId || doctor?.department_id || '';
  const appointmentDate = route?.params?.appointmentDate || '';
  const isoDate = route?.params?.isoDate || '';
  const appointmentTime = route?.params?.appointmentTime || '';
  const startTime24 = route?.params?.startTime24 || '';
  const healthIssue = route?.params?.healthIssue || '';
  const healthIssueId = route?.params?.healthIssueId || '';
  const patientNotes = route?.params?.patientNotes || healthIssue || '';
  const consultationFee = Number(
    route?.params?.consultationFee ?? doctor?.consultationFee ?? 0
  );

  const patientName =
    route?.params?.patientName || userData?.fullName || 'Patient';
  const patientId =
    route?.params?.patientId || userData?.patientId || '-';
  const isFollowUp = Boolean(route?.params?.isFollowUp);
  const consultationId = route?.params?.consultationId || '';
  const [submitting, setSubmitting] = useState(false);

  const hospitalName = doctor?.hospital || 'LUX Healthcare Hospital';

  const parseDateDetails = (dateStr) => {
    if (!dateStr && !isoDate) return { date: '-', day: '' };
    const datePart = (dateStr || isoDate).split(',')[0].trim();
    let day = isoDate ? getWeekdayName(isoDate) : '';
    if (!day) {
      try {
        const d = new Date(datePart);
        if (!isNaN(d.getTime())) {
          day = d.toLocaleDateString('en-US', { weekday: 'long' });
        }
      } catch (e) {}
    }
    return { date: datePart, day };
  };

  const { date: displayDate, day: displayDay } =
    parseDateDetails(appointmentDate);

  const handleProceed = async () => {
    if (submitting) return;
    if (isFollowUp) {
      setSubmitting(true);
      try {
        const res = await bookFollowUpAppointment({
          patient_id: patientId,
          consultation_id: consultationId,
          doctor_id: doctor?.doctor_id || doctor?.id,
          appointment_date: isoDate,
          time_slot: startTime24,
        });
        const bookedApt = res?.follow_up_appointment || res?.appointment || res || {};
        navigation.navigate('PaymentConfirm', {
          patientName,
          patientId,
          doctor,
          department,
          appointmentDate,
          appointmentTime,
          bookingId:
            bookedApt?.follow_up_appointment_id ||
            bookedApt?.appointment_id ||
            res?.follow_up_appointment_id ||
            '-',
          appointment: bookedApt,
          isFollowUp: true,
        });
      } catch (error) {
        showAlert(
          'Booking Failed',
          extractApiErrorMessage(error, 'Unable to book follow-up appointment. Please try again.')
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    navigation.navigate('PaymentDetails', {
      patientName,
      patientId,
      doctor,
      department,
      departmentId,
      appointmentDate,
      isoDate,
      appointmentTime,
      startTime24,
      healthIssue,
      healthIssueId,
      patientNotes,
      consultationFee,
    });
  };

  const doctorAvatarSource =
    doctor?.image && typeof doctor.image !== 'string'
      ? doctor.image
      : doctor?.image && typeof doctor.image === 'string'
        ? { uri: doctor.image }
        : require('../../assets/images/doc-priya-avatar.png');

  return (
    <ImageBackground
      source={require('../../assets/images/appointment-details-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.topHeaderRow}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
        >
          <Feather name="arrow-left" size={22} color="#08214D" />
        </TouchableOpacity>

        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>Review Appointment</Text>
          <Text style={styles.headerSubtitle}>
            Please review your appointment information
          </Text>
        </View>
      </View>

      <View style={styles.scrollContent}>
        <View style={styles.mainCard}>
          <View style={styles.hospitalBanner}>
            <View style={styles.hospitalBrandRow}>
              <View style={styles.hospitalIconCircle}>
                <MaterialCommunityIcons
                  name="hospital-building"
                  size={16}
                  color="#60A5FA"
                />
              </View>
              <Text style={styles.hospitalBrandText} numberOfLines={1}>
                {hospitalName}
              </Text>
            </View>
          </View>

          <View style={styles.doctorSection}>
            <View style={styles.avatarRing}>
              <Image
                source={doctorAvatarSource}
                style={styles.doctorAvatar}
                resizeMode="cover"
              />
              <View style={styles.doctorCheckBadge}>
                <MaterialCommunityIcons
                  name="check"
                  size={12}
                  color="#FFFFFF"
                />
              </View>
            </View>

            <View style={styles.doctorInfoCol}>
              <Text style={styles.doctorName}>
                {doctor?.name || 'Consulting Doctor'}
              </Text>
              <View style={styles.specialtyRow}>
                <View style={styles.specialtyPill}>
                  <Text style={styles.specialtyText}>
                    {doctor?.specialty || department || 'Specialist'}
                  </Text>
                </View>
                {Boolean(doctor?.qualification) && (
                  <Text style={styles.qualificationText} numberOfLines={1}>
                    • {doctor.qualification}
                  </Text>
                )}
              </View>

              <View style={styles.ratingRow}>
                <Ionicons name="star" size={13} color="#F59E0B" />
                <Text style={styles.ratingNumber}>
                  {doctor?.rating || '4.9'}
                </Text>
                <Text style={styles.ratingCount}>
                  {doctor?.experience ? `(${doctor.experience})` : ''}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionDivider} />

          <View style={styles.cardBody}>
            <Text style={styles.sectionTag}>Consultation Schedule</Text>

            <View style={styles.scheduleDuoRow}>
              <View style={styles.scheduleTile}>
                <View style={styles.tileIconCircle}>
                  <Ionicons name="calendar" size={17} color="#0066FF" />
                </View>
                <Text style={styles.tileTitle} numberOfLines={1}>
                  {displayDate}
                </Text>
                <Text style={styles.tileSub}>{displayDay}</Text>
              </View>

              <View style={styles.scheduleTile}>
                <View style={styles.tileIconCircle}>
                  <Ionicons name="time" size={17} color="#0066FF" />
                </View>
                <Text style={styles.tileTitle} numberOfLines={1}>
                  {appointmentTime}
                </Text>
                <Text style={styles.tileSub}>Confirmed Slot</Text>
              </View>
            </View>

            <View style={styles.patientStrip}>
              <View style={styles.patientHeaderRow}>
                <View style={styles.patientNameCol}>
                  <View style={styles.patientAvatarMini}>
                    <Ionicons name="person" size={13} color="#0066FF" />
                  </View>
                  <Text style={styles.patientNameText}>{patientName}</Text>
                </View>
                <View style={styles.patientIdPill}>
                  <Text style={styles.patientIdText}>{patientId}</Text>
                </View>
              </View>

              {healthIssue ? (
                <View style={styles.issueRow}>
                  <Text style={styles.issueTag}>Health Concern:</Text>
                  <Text style={styles.issueValue} numberOfLines={1}>
                    {healthIssue}
                  </Text>
                </View>
              ) : null}
            </View>

          </View>
        </View>

        <View style={styles.bookingChargeRow}>
          <Text style={styles.bookingChargeLabel}>Booking Charge</Text>
          <Text style={styles.bookingChargeValue}>FREE</Text>
        </View>

        <View style={styles.ctaContainer}>
          <TouchableOpacity
            style={styles.confirmButtonWrap}
            onPress={handleProceed}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={['#0047AB', '#0066FF', '#0084FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.85 }}
              style={styles.confirmGradient}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.confirmButtonText}>
                    {isFollowUp ? 'Confirm Follow-Up' : 'Confirm & Proceed'}
                  </Text>
                  <View style={styles.arrowCircle}>
                    <Feather
                      name="arrow-right"
                      size={17}
                      color="#0066FF"
                      style={styles.arrowCircleIcon}
                    />
                  </View>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.securityRow}>
            <Feather name="shield" size={13} color="#16A34A" />
            <Text style={styles.securityText}>
              100% Verified Consultation • Instant Confirmation
            </Text>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}
