import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  ImageBackground,
  Platform,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Ionicons,
  Feather,
  MaterialCommunityIcons,
  FontAwesome5,
} from '@expo/vector-icons';
import { useUser } from '../../db';
import { getDepartments, getDoctors, getMedicalRecords, showAlert } from '../api';
import { downloadPrescriptionPdf } from '../../utils/pdfService';
import styles from './prescription.styles';

const BG_IMAGE = require('../../assets/images/prescription-bg.jpg');
const SIGNATURE_IMAGE = require('../../assets/images/doctor-signature.png');

const GRADIENT_PALETTES = [
  ['#3B82F6', '#1D4ED8'],
  ['#60A5FA', '#2563EB'],
  ['#38BDF8', '#0284C7'],
];

const ICON_TYPES = ['pill', 'blister', 'syringe'];

const normalizeMedicines = (prescription, consultation) => {
  const rawList =
    prescription?.medicines ||
    prescription?.medications ||
    prescription?.items ||
    prescription?.drugs ||
    consultation?.medicines ||
    consultation?.medications ||
    [];

  if (!Array.isArray(rawList)) return [];

  return rawList.map((med, idx) => {
    if (typeof med === 'string') {
      return {
        id: `med-${idx}`,
        name: med,
        instruction: 'As prescribed',
        days: '',
        iconType: ICON_TYPES[idx % ICON_TYPES.length],
        gradColors: GRADIENT_PALETTES[idx % GRADIENT_PALETTES.length],
      };
    }

    const dosage = med.dosage || med.dose || '';
    const frequency = med.frequency || med.timing || med.schedule || '';
    const foodInstruction =
      med.food_timing ||
      med.meal_timing ||
      med.before_after_food ||
      med.food_instruction ||
      med.food ||
      '';
    const instruction =
      med.instruction ||
      med.instructions ||
      [dosage, frequency, foodInstruction].filter(Boolean).join(' • ') ||
      'Take as directed';
    const rawDays = med.days ?? med.duration ?? '';
    const daysText =
      typeof rawDays === 'number'
        ? `${rawDays} Days`
        : String(rawDays || '').trim();

    return {
      id: med.id || med._id || `med-${idx}`,
      name: med.name || med.medicine_name || med.drug_name || 'Prescribed Medicine',
      dosage,
      frequency,
      foodInstruction,
      instruction,
      days: daysText,
      iconType: med.iconType || ICON_TYPES[idx % ICON_TYPES.length],
      gradColors: GRADIENT_PALETTES[idx % GRADIENT_PALETTES.length],
    };
  });
};

export default function PrescriptionScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientName =
    route?.params?.userName || userData?.fullName || 'Patient';
  const patientId = userData?.patientId || '';

  const [loading, setLoading] = useState(true);
  const [prescriptionRecord, setPrescriptionRecord] = useState(null);
  const [downloadState, setDownloadState] = useState('idle');

  useEffect(() => {
    let active = true;
    const loadLatestPrescription = async () => {
      if (!patientId) {
        setPrescriptionRecord(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const [recordsRes, rawDoctors, rawDepartments] = await Promise.all([
          getMedicalRecords(patientId),
          getDoctors().catch(() => []),
          getDepartments().catch(() => []),
        ]);

        if (!active) return;

        const prescriptions = recordsRes?.medical_records?.prescriptions || [];
        const consultations = recordsRes?.medical_records?.consultations || [];

        const latestRx =
          prescriptions.length > 0 ? prescriptions[prescriptions.length - 1] : null;
        const matchedConsultation =
          consultations.find(
            (c) =>
              latestRx?.consultation_id &&
              c.consultation_id === latestRx.consultation_id
          ) ||
          (consultations.length > 0 ? consultations[consultations.length - 1] : null);

        if (!latestRx && !matchedConsultation) {
          setPrescriptionRecord(null);
          return;
        }

        const deptMap = {};
        (rawDepartments || []).forEach((d) => {
          deptMap[d.department_id] = d.name;
        });

        const docId =
          latestRx?.doctor_id || matchedConsultation?.doctor_id || '';
        const matchedDoc = (rawDoctors || []).find((d) => d.doctor_id === docId);

        const doctorName =
          latestRx?.doctor_name ||
          matchedConsultation?.doctor_name ||
          matchedDoc?.full_name ||
          'Consulting Doctor';
        const doctorRole =
          latestRx?.department_name ||
          deptMap[matchedDoc?.department_id] ||
          matchedDoc?.specialization ||
          'Specialist';
        const diagnosis =
          latestRx?.diagnosis ||
          matchedConsultation?.diagnosis ||
          matchedConsultation?.chief_complaint ||
          matchedConsultation?.symptoms ||
          'General Consultation';
        const regNo =
          latestRx?.registration_number ||
          latestRx?.reg_no ||
          matchedDoc?.registration_number ||
          docId ||
          'Registered Physician';
        const medicines = normalizeMedicines(latestRx, matchedConsultation);

        setPrescriptionRecord({
          prescriptionId: latestRx?.prescription_id || '',
          date: latestRx?.created_at ? String(latestRx.created_at).slice(0, 10) : new Date().toLocaleDateString(),
          doctorId: docId,
          doctorName,
          doctorRole,
          diagnosis,
          regNo,
          medicines,
        });
      } catch {
        if (active) setPrescriptionRecord(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadLatestPrescription();
    return () => {
      active = false;
    };
  }, [patientId]);

  const btnPressScale = useRef(new Animated.Value(1)).current;
  const spinnerAnim = useRef(new Animated.Value(0)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;
  const toastSlideAnim = useRef(new Animated.Value(-120)).current;

  const handleDownload = async () => {
    if (downloadState !== 'idle') return;
    if (!prescriptionRecord) {
      showAlert('No Prescription', 'No prescription record available to download.');
      return;
    }

    Animated.sequence([
      Animated.timing(btnPressScale, {
        toValue: 0.95,
        duration: 90,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(btnPressScale, {
        toValue: 1,
        duration: 110,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    setDownloadState('downloading');

    spinnerAnim.setValue(0);
    const spinLoop = Animated.loop(
      Animated.timing(spinnerAnim, {
        toValue: 1,
        duration: 750,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    spinLoop.start();

    try {
      const calcAge = (() => {
        const dob = userData?.dob;
        if (!dob) return '';
        const m = String(dob).match(/\b(19\d{2}|20\d{2})\b/);
        return m ? `${Math.max(1, new Date().getFullYear() - parseInt(m[0], 10))} yrs` : '';
      })();

      await downloadPrescriptionPdf({
        prescriptionId: prescriptionRecord.prescriptionId,
        patientName: userData?.fullName || 'Patient',
        patientId: patientId || '',
        patientAddress: userData?.address || '',
        patientAge: calcAge,
        doctorName: prescriptionRecord.doctorName,
        doctorRole: prescriptionRecord.doctorRole,
        regNo: prescriptionRecord.regNo,
        diagnosis: prescriptionRecord.diagnosis,
        medicines: prescriptionRecord.medicines,
        date: prescriptionRecord.date,
      });

      spinLoop.stop();
      setDownloadState('success');

      checkmarkScale.setValue(0);
      Animated.spring(checkmarkScale, {
        toValue: 1,
        friction: 4,
        tension: 80,
        useNativeDriver: Platform.OS !== 'web',
      }).start();

      Animated.spring(toastSlideAnim, {
        toValue: 0,
        friction: 7,
        tension: 50,
        useNativeDriver: Platform.OS !== 'web',
      }).start();

      setTimeout(() => {
        Animated.timing(toastSlideAnim, {
          toValue: -120,
          duration: 350,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: Platform.OS !== 'web',
        }).start(() => {
          setDownloadState('idle');
        });
      }, 2600);
    } catch {
      spinLoop.stop();
      setDownloadState('idle');
      showAlert('Download Failed', 'Unable to generate Prescription PDF.');
    }
  };

  const spinInterpolation = spinnerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <ImageBackground
      source={BG_IMAGE}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      <Animated.View
        style={[
          styles.toastContainer,
          { transform: [{ translateY: toastSlideAnim }] },
        ]}
      >
        <View style={styles.toastCard}>
          <Ionicons name="checkmark-circle" size={26} color="#10B981" />
          <View style={styles.toastTextCol}>
            <Text style={styles.toastTitle}>Prescription Downloaded</Text>
            <Text style={styles.toastSub}>Saved as PDF to device storage</Text>
          </View>
        </View>
      </Animated.View>

      <View style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.goBack()}
            style={styles.circleBtn}
          >
            <Ionicons name="chevron-back" size={22} color="#0F2E5A" />
          </TouchableOpacity>
        </View>

        <View style={styles.contentWrapper}>
          <View style={styles.headerRow}>
            <View style={styles.headerTextCol}>
              <Text style={styles.headerTitle}>Prescription</Text>
              <Text style={styles.headerSubtitle}>
                {'Your Health,\nOur Priority'}
              </Text>
            </View>
          </View>

          <View style={styles.patientCard}>
            <View style={styles.patientCardInner}>
              <View style={styles.patientCardLeft}>
                <View style={styles.avatarRingContainer}>
                  <View style={styles.avatarOuterGlow}>
                    <View style={styles.avatarCircle}>
                      <FontAwesome5 name="user-alt" size={17} color="#2563EB" />
                    </View>
                  </View>
                  <LinearGradient
                    colors={['#1054E8', '#1D4ED8']}
                    style={styles.pulseMiniBadge}
                  >
                    <Ionicons name="pulse" size={11} color="#FFFFFF" />
                  </LinearGradient>
                </View>

                <View style={styles.patientInfoCol}>
                  <Text style={styles.fieldLabel}>Patient Name</Text>
                  <Text
                    style={styles.fieldValueBold}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {patientName}
                  </Text>
                  <Text style={styles.fieldLabel}>Patient ID</Text>
                  <Text style={styles.fieldValueSub}>{patientId}</Text>
                </View>
              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.patientCardRight}>
                <View style={styles.metaItemRow}>
                  <View style={styles.metaIconPill}>
                    <MaterialCommunityIcons
                      name="stethoscope"
                      size={14}
                      color="#1D4ED8"
                    />
                  </View>
                  <View style={styles.metaTextCol}>
                    <Text style={styles.metaLabel}>Doctor</Text>
                    <Text style={styles.metaValue} numberOfLines={1}>
                      {prescriptionRecord?.doctorName || '—'}
                    </Text>
                  </View>
                </View>

                <View style={styles.metaItemRow}>
                  <View style={styles.metaIconPill}>
                    <MaterialCommunityIcons
                      name="heart-pulse"
                      size={14}
                      color="#1D4ED8"
                    />
                  </View>
                  <View style={styles.metaTextCol}>
                    <Text style={styles.metaLabel}>Diagnosis</Text>
                    <Text style={styles.metaValue} numberOfLines={1}>
                      {prescriptionRecord?.diagnosis || '—'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {loading ? (
            <View style={[styles.medsCard, { alignItems: 'center', paddingVertical: 32 }]}>
              <ActivityIndicator size="large" color="#1D4ED8" />
              <Text style={[styles.medSub, { marginTop: 10 }]}>Loading prescription...</Text>
            </View>
          ) : !prescriptionRecord ? (
            <View style={[styles.medsCard, { alignItems: 'center', paddingVertical: 32 }]}>
              <MaterialCommunityIcons name="file-document-outline" size={40} color="#94A3B8" />
              <Text style={[styles.medTitle, { marginTop: 10 }]}>No Prescriptions Found</Text>
              <Text style={[styles.medSub, { marginTop: 4, textAlign: 'center' }]}>
                Prescriptions from your consultations will appear here once added by your doctor.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.medsCard}>
                <View style={styles.medsHeaderRow}>
                  <LinearGradient
                    colors={['#0F4CD9', '#1E40AF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.medsPillBadge}
                  >
                    <MaterialCommunityIcons
                      name="pill"
                      size={14}
                      color="#FFFFFF"
                    />
                    <Text style={styles.medsPillText}>Medicines Prescribed</Text>
                  </LinearGradient>

                  <View style={styles.medsDecoLines}>
                    <View style={styles.medsDecoLine1} />
                    <View style={styles.medsDecoLine2} />
                  </View>
                </View>

                {prescriptionRecord.medicines.length === 0 ? (
                  <Text style={[styles.medSub, { paddingVertical: 14, textAlign: 'center' }]}>
                    No medicines listed on this consultation record.
                  </Text>
                ) : (
                  prescriptionRecord.medicines.map((item, index) => {
                    return (
                      <React.Fragment key={item.id}>
                        {index > 0 && <View style={styles.medDivider} />}
                        <View style={styles.medRow}>
                          <LinearGradient
                            colors={item.gradColors}
                            style={styles.medIconBadge}
                          >
                            {item.iconType === 'pill' ? (
                              <MaterialCommunityIcons
                                name="pill"
                                size={18}
                                color="#FFFFFF"
                              />
                            ) : item.iconType === 'blister' ? (
                              <MaterialCommunityIcons
                                name="dots-grid"
                                size={19}
                                color="#FFFFFF"
                              />
                            ) : (
                              <MaterialCommunityIcons
                                name="needle"
                                size={18}
                                color="#FFFFFF"
                              />
                            )}
                          </LinearGradient>

                          <View style={styles.medInfoCol}>
                            <Text style={styles.medTitle}>{item.name}</Text>
                            <Text style={styles.medSub}>{item.instruction}</Text>
                          </View>

                          {Boolean(item.days) && (
                            <View style={styles.daysBadge}>
                              <Ionicons
                                name="calendar-outline"
                                size={12}
                                color="#1D4ED8"
                              />
                              <Text style={styles.daysText}>{item.days}</Text>
                            </View>
                          )}
                        </View>
                      </React.Fragment>
                    );
                  })
                )}
              </View>

              <View style={styles.signatureCard}>
                <View style={styles.signatureCardInner}>
                  <View style={styles.signatureLeftCol}>
                    <Image
                      source={SIGNATURE_IMAGE}
                      style={styles.signatureImg}
                    />
                    <Text style={styles.signatureDocName}>
                      {prescriptionRecord.doctorName}
                    </Text>
                    <Text style={styles.signatureDocRole}>
                      {prescriptionRecord.doctorRole}
                    </Text>
                  </View>

                  <View style={styles.verticalDivider} />

                  <View style={styles.signatureRightCol}>
                    <LinearGradient
                      colors={['#1054E8', '#1D4ED8']}
                      style={styles.regIconSquare}
                    >
                      <MaterialCommunityIcons
                        name="badge-account-outline"
                        size={20}
                        color="#FFFFFF"
                      />
                    </LinearGradient>
                    <View style={styles.regTextCol}>
                      <Text style={styles.regLabel}>Reg.No:</Text>
                      <Text style={styles.regValue}>
                        {prescriptionRecord.regNo}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.downloadBtnContainer}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={handleDownload}
                  style={styles.downloadBtnTouchable}
                >
                  <LinearGradient
                    colors={
                      downloadState === 'success'
                        ? ['#059669', '#10B981']
                        : ['#0B4BD6', '#1D4ED8', '#2563EB']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.downloadBtnGrad}
                  >
                    <View style={styles.downloadBtnLeft}>
                      <View style={styles.downloadBtnIconWrap}>
                        {downloadState === 'idle' && (
                          <Feather name="download" size={19} color="#FFFFFF" />
                        )}
                        {downloadState === 'downloading' && (
                          <Animated.View
                            style={{
                              transform: [{ rotate: spinInterpolation }],
                            }}
                          >
                            <MaterialCommunityIcons
                              name="loading"
                              size={21}
                              color="#FFFFFF"
                            />
                          </Animated.View>
                        )}
                        {downloadState === 'success' && (
                          <Animated.View
                            style={{ transform: [{ scale: checkmarkScale }] }}
                          >
                            <Ionicons
                              name="checkmark-circle"
                              size={21}
                              color="#FFFFFF"
                            />
                          </Animated.View>
                        )}
                      </View>

                      <Text style={styles.downloadBtnText}>
                        {downloadState === 'idle'
                          ? 'Download Prescription'
                          : downloadState === 'downloading'
                            ? 'Downloading PDF...'
                            : 'Prescription Saved!'}
                      </Text>
                    </View>

                    <View style={styles.downloadBtnRightCircle}>
                      {downloadState === 'success' ? (
                        <Ionicons
                          name="checkmark"
                          size={17}
                          color="#FFFFFF"
                        />
                      ) : (
                        <Ionicons
                          name="chevron-forward"
                          size={17}
                          color="#FFFFFF"
                        />
                      )}
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </ImageBackground>
  );
}
