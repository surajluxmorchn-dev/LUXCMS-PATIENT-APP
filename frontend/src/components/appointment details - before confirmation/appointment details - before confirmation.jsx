import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  Dimensions,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import styles from './appointment details - before confirmation.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AppointmentDetailsBeforeConfirmationScreen({ navigation, route }) {
  const { userData } = useUser();

  const doctor = route?.params?.doctor || {};
  const department = route?.params?.department || doctor?.department || doctor?.specialty || 'General Medicine';
  const departmentId = route?.params?.departmentId || doctor?.department_id || '';
  const healthIssueId = route?.params?.healthIssueId || '';
  const appointmentDate = route?.params?.date || '';
  const isoDate = route?.params?.isoDate || '';
  const appointmentTime = route?.params?.slot || '';
  const startTime24 = route?.params?.startTime24 || '';
  const [healthIssue, setHealthIssue] = useState('');

  const calculateAge = (dob) => {
    if (!dob) return '-';
    const match = String(dob).match(/\b(19\d{2}|20\d{2})\b/);
    if (match) {
      const year = parseInt(match[0], 10);
      return Math.max(1, new Date().getFullYear() - year);
    }
    return '-';
  };

  const patientAge = route?.params?.patientAge || calculateAge(userData?.dob);
  const patientGender = route?.params?.patientGender || userData?.gender || '-';
  const patientName = route?.params?.patientName || userData?.fullName || route?.params?.userName || 'Patient';
  const patientId = route?.params?.patientId || userData?.patientId || '-';

  const doctorAvatarSource =
    doctor?.image && typeof doctor.image !== 'string'
      ? doctor.image
      : doctor?.image && typeof doctor.image === 'string'
        ? { uri: doctor.image }
        : require('../../assets/images/doc-priya-avatar.png');

  const handleContinue = () => {
    navigation.navigate('ReviewAppointment', {
      patientName,
      patientId,
      patientAge,
      patientGender,
      doctor,
      department,
      departmentId,
      appointmentDate,
      isoDate,
      appointmentTime,
      startTime24,
      healthIssue: healthIssue.trim() || route?.params?.healthIssue || '',
      healthIssueId,
      patientNotes: healthIssue.trim(),
      consultationFee: doctor?.consultationFee,
      isFollowUp: Boolean(route?.params?.isFollowUp),
      consultationId: route?.params?.consultationId || '',
    });
  };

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
          <Text style={styles.headerTitle}>Appointment Details</Text>
          <Text style={styles.headerSubtitle}>Please review your appointment information</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.glassCard}>
            <View style={styles.patientRow}>
              <View style={styles.patientAvatarRing}>
                <View style={styles.patientAvatarBadge}>
                  <Ionicons name="person" size={28} color="#FFFFFF" />
                </View>
              </View>
              <View style={styles.patientTextCol}>
                <Text style={styles.fieldLabel}>Patient Name</Text>
                <Text style={styles.patientNameText}>{patientName}</Text>
                <Text style={[styles.fieldLabel, { marginTop: 4 }]}>Patient ID</Text>
                <Text style={styles.patientIdText}>{patientId}</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <View style={styles.statIconBadge}>
                  <Ionicons name="calendar" size={19} color="#0066FF" />
                </View>
                <View style={styles.statTextCol}>
                  <Text style={styles.fieldLabel}>Age</Text>
                  <Text style={styles.statValueText}>{patientAge}</Text>
                </View>
              </View>

              <View style={styles.statBox}>
                <View style={styles.statIconBadge}>
                  <Ionicons name="male" size={20} color="#0066FF" />
                </View>
                <View style={styles.statTextCol}>
                  <Text style={styles.fieldLabel}>Gender</Text>
                  <Text style={styles.statValueText}>{patientGender}</Text>
                </View>
              </View>
            </View>

            <View style={styles.detailCardPill}>
              <View style={styles.doctorAvatarWrap}>
                <Image
                  source={doctorAvatarSource}
                  style={styles.doctorAvatarImage}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.pillTextCol}>
                <Text style={styles.fieldLabel}>Doctor & Department</Text>
                <Text style={styles.doctorNameText}>{doctor.name || 'Dr. Priya Sharma'}</Text>
                <Text style={styles.departmentText}>{department}</Text>
              </View>
              <Feather name="chevron-right" size={20} color="#08214D" />
            </View>

            <View style={styles.detailCardPill}>
              <View style={styles.bluePillIconCircle}>
                <Ionicons name="calendar" size={18} color="#FFFFFF" />
              </View>
              <View style={styles.pillTextCol}>
                <Text style={styles.fieldLabel}>Appointment Date & Time</Text>
                <Text style={styles.pillValueBold}>
                  {appointmentDate} • {appointmentTime}
                </Text>
              </View>
            </View>

            <View style={styles.detailCardPill}>
              <View style={styles.bluePillIconCircle}>
                <Ionicons name="heart" size={18} color="#FFFFFF" />
              </View>
              <View style={styles.pillTextCol}>
                <Text style={styles.fieldLabel}>Health Issue</Text>
                <TextInput
                  style={styles.healthIssueInput}
                  value={healthIssue}
                  onChangeText={setHealthIssue}
                  placeholder="Enter the issue..."
                  placeholderTextColor="#7A92AD"
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.continueButtonWrapper}
              onPress={handleContinue}
              activeOpacity={0.88}
            >
              <LinearGradient
                colors={['#002060', '#0040A8', '#005CE6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.6 }}
                style={styles.continueButton}
              >
                <Text style={styles.continueButtonText}>Continue</Text>
                <Feather
                  name="arrow-right"
                  size={19}
                  color="#FFFFFF"
                  style={styles.continueButtonArrow}
                />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}
