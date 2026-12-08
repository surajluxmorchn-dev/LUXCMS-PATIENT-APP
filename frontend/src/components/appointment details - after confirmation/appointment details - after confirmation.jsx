import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import styles from './appointment details - after confirmation.styles';

const FALLBACK_DOCTOR_IMAGE = require('../../assets/images/doctor-confirm.jpg');

export default function AppointmentDetailsAfterConfirmationScreen({ navigation, route }) {
  const appointment = route?.params?.appointment || {};

  const doctor =
    appointment?.doctor || {
      id: appointment?.doctorId || '',
      doctor_id: appointment?.doctorId || '',
      name: appointment?.doctorName || 'Consulting Doctor',
      specialty: appointment?.specialty || 'Specialist',
      image: appointment?.doctorImage || FALLBACK_DOCTOR_IMAGE,
    };

  const rawDoctorImage = appointment?.doctorImage || doctor?.image;
  const doctorImageSource =
    typeof rawDoctorImage === 'string'
      ? { uri: rawDoctorImage }
      : rawDoctorImage || FALLBACK_DOCTOR_IMAGE;

  const bookingId = appointment?.bookingId || appointment?.id || 'N/A';
  const displayDate = appointment?.date || 'Scheduled';
  const hospitalName = appointment?.hospital || 'LUX Healthcare Hospital';
  const amountVal =
    appointment?.amount !== undefined && appointment?.amount !== null
      ? Number(appointment.amount).toFixed(2)
      : '0.00';
  const statusText =
    appointment?.status === 'Upcoming'
      ? 'Confirmed'
      : appointment?.status || 'Confirmed';

  const handleAddToCalendar = () => {
    navigation.navigate('reschedule appointment', {
      appointment,
      rescheduleAptId: appointment?.id || bookingId,
      doctor,
      isoDate: appointment?.isoDate || '',
      currentDate: appointment?.date || '',
      department: appointment?.specialty || 'General Medicine',
    });
  };

  return (
    <ImageBackground
      source={require('../../assets/images/appointment-details-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-back" size={26} color="#2F36C6" />
          </TouchableOpacity>
          <View style={styles.titleWrapper}>
            <Text style={styles.headerTitle}>Appointment Details</Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.doctorProfileSection}>
          <Image
            source={doctorImageSource}
            style={styles.doctorLargeAvatar}
            resizeMode="cover"
          />
          <Text style={styles.doctorLargeName}>
            {appointment?.doctorName || doctor?.name}
          </Text>
          <Text style={styles.doctorLargeSpecialty}>
            {appointment?.specialty || doctor?.specialty}
          </Text>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Booking ID</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.detailValue}>{bookingId}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date & Time</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.detailValue}>{displayDate}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Hospital</Text>
            <Text style={styles.colon}>:</Text>
            <Text style={styles.detailValue}>{hospitalName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment</Text>
            <Text style={styles.colon}>:</Text>
            <View style={styles.paymentValueRow}>
              <Text style={styles.paidLabel}>Paid</Text>
              <Text style={styles.paidAmount}>₹{amountVal}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={styles.colon}>:</Text>
            <View
              style={[
                styles.statusBadge,
                statusText === 'Confirmed' && styles.statusBadgeConfirmed,
                statusText === 'Completed' && styles.statusBadgeCompleted,
                statusText === 'Canceled' && styles.statusBadgeCanceled,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  statusText === 'Confirmed' && styles.statusBadgeTextConfirmed,
                  statusText === 'Completed' && styles.statusBadgeTextCompleted,
                  statusText === 'Canceled' && styles.statusBadgeTextCanceled,
                ]}
              >
                {statusText}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.addToCalendarButton}
          onPress={handleAddToCalendar}
          activeOpacity={0.85}
        >
          <Text style={styles.addToCalendarButtonText}>
            Add to Calendar
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </ImageBackground>
  );
}

