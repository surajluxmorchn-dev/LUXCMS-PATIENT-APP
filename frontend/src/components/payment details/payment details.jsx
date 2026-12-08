import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ImageBackground,
  Linking,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useUser } from '../../db';
import {
  bookAppointment,
  createRazorpayOrder,
  extractApiErrorMessage,
  formatIsoDateToDisplay,
  formatTime24To12,
  getDepartments,
  getDoctors,
  getMedicineOrders,
  getMyAppointments,
  initiateAppointmentPayment,
  mapBackendDoctor,
  showAlert,
  verifyRazorpayPayment,
} from '../api';
import { downloadPaymentReceiptPdf } from '../../utils/pdfService';
import { playPaymentSuccessSound, preloadPaymentSound } from '../../utils/soundService';
import styles from './payment details.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm)', isDefault: true, isNew: true },
  { id: 'CARD', label: 'Credit / Debit Card', isDefault: false, isNew: false },
  { id: 'NET_BANKING', label: 'Net Banking', isDefault: false, isNew: false },
  { id: 'CASH', label: 'Cash Payment', isDefault: false, isNew: false },
];

const METHOD_ICONS = {
  UPI: { lib: 'mci', name: 'lightning-bolt', color: '#0066FF' },
  CARD: { lib: 'ion', name: 'card-outline', color: '#0284C7' },
  NET_BANKING: { lib: 'mci', name: 'bank-outline', color: '#059669' },
  CASH: { lib: 'ion', name: 'cash-outline', color: '#059669' },
};

const loadRazorpayWebScript = () => {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const openRazorpayWebCheckout = ({
  orderRes,
  patientName,
  patientEmail,
  patientMobile,
  description,
}) =>
  new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.Razorpay) {
      reject(new Error('Razorpay Checkout failed to load.'));
      return;
    }
    const rzp = new window.Razorpay({
      key: orderRes.razorpay_key_id,
      amount: orderRes.amount,
      currency: orderRes.currency || 'INR',
      name: 'LUX Healthcare Hospital',
      description: description || 'Appointment Consultation Fee',
      order_id: orderRes.order_id,
      prefill: {
        name: patientName || 'Patient',
        email: patientEmail || '',
        contact: patientMobile || '',
      },
      theme: { color: '#0066FF' },
      handler: (response) => resolve(response),
      modal: {
        ondismiss: () => reject(new Error('Payment cancelled by user.')),
      },
    });
    rzp.on('payment.failed', (resp) => {
      reject(new Error(resp?.error?.description || 'Razorpay payment failed.'));
    });
    rzp.open();
  });

const buildRazorpayCheckoutHtml = ({
  orderRes,
  patientName,
  patientEmail,
  patientMobile,
  description,
}) => {
  const options = {
    key: orderRes.razorpay_key_id,
    amount: orderRes.amount,
    currency: orderRes.currency || 'INR',
    name: 'LUX Healthcare Hospital',
    description: description || 'Appointment Consultation Fee',
    order_id: orderRes.order_id,
    prefill: {
      name: patientName || 'Patient',
      email: patientEmail || '',
      contact: patientMobile || '',
    },
    theme: { color: '#0066FF' },
  };
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <style>
    body { margin: 0; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; background: #f8fafc; color: #0f172a; }
  </style>
</head>
<body>
  <p>Opening Razorpay Checkout...</p>
  <script>
    (function() {
      var opts = ${JSON.stringify(options)};
      opts.handler = function(response) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'success', data: response }));
      };
      opts.modal = {
        ondismiss: function() {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'dismissed' }));
        }
      };
      var rzp = new Razorpay(opts);
      rzp.on('payment.failed', function(resp) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'failed',
          message: (resp && resp.error && resp.error.description) || 'Razorpay payment failed.'
        }));
      });
      rzp.open();
    })();
  </script>
</body>
</html>`;
};

export default function PaymentDetailsScreen({
  navigation,
  route,
  embedded,
  onSwitchTab,
}) {
  const { userData } = useUser();
  const routeDoctor = route?.params?.doctor || null;
  const routeAppointmentId = route?.params?.appointmentId || null;

  const [pendingContext, setPendingContext] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loadingPending, setLoadingPending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('UPI');
  const [razorpayModal, setRazorpayModal] = useState({
    visible: false,
    html: '',
    orderRes: null,
    targetAppointmentId: '',
    bookedAppointment: null,
  });

  const isDirectTab = !routeDoctor && !routeAppointmentId;

  useEffect(() => {
    preloadPaymentSound();
  }, []);

  useEffect(() => {
    let active = true;
    const loadPendingAppointment = async () => {
      if (!isDirectTab || !userData?.patientId) {
        setPendingContext(null);
        return;
      }

      setLoadingPending(true);
      try {
        const [appointments, rawDoctors, rawDepartments, medOrdersRes] = await Promise.all([
          getMyAppointments(userData.patientId),
          getDoctors(),
          getDepartments(),
          getMedicineOrders(userData.patientId).catch(() => []),
        ]);

        if (!active) return;

        const deptMap = {};
        (rawDepartments || []).forEach((d) => {
          deptMap[d.department_id] = d.name;
        });

        const docMap = {};
        (rawDoctors || []).forEach((d) => {
          docMap[d.doctor_id] = d;
        });

        const aptList = Array.isArray(appointments)
          ? appointments
          : appointments?.appointments || [];

        const aptHistory = aptList
          .filter((item) => {
            const payStatus = String(item.payment_status || '').toUpperCase();
            const payMethod = String(item.payment_method || '').toUpperCase();
            const aptStatus = String(item.status || '').toUpperCase();
            return (
              payStatus === 'SUCCESS' ||
              payStatus === 'FAILED' ||
              payStatus === 'REFUNDED' ||
              payStatus === 'REFUND_PENDING' ||
              (aptStatus !== 'CANCELLED' && payMethod === 'CASH')
            );
          })
          .map((item) => {
            const payStatus = String(item.payment_status || '').toUpperCase();
            const payMethod = String(item.payment_method || 'ONLINE').toUpperCase();
            const isFailed = payStatus === 'FAILED';
            const isCash = !isFailed && payMethod === 'CASH';
            const doc = docMap[item.doctor_id];
            const dateStr = [
              formatIsoDateToDisplay(item.appointment_date),
              formatTime24To12(item.start_time),
            ]
              .filter(Boolean)
              .join(', ');
            return {
              id: `apt-${item.appointment_id}`,
              title: item.doctor_name || doc?.full_name || 'Doctor Consultation',
              subtitle: deptMap[item.department_id] || doc?.specialization || 'Consultation',
              date: dateStr || '-',
              amount: Number(item.consultation_fee || doc?.consultation_fee || 0).toFixed(2),
              paymentMethod: payMethod,
              isCash,
              isFailed,
              statusLabel: isFailed
                ? 'FAILED'
                : isCash
                ? 'CASH • PAY AT DESK'
                : payStatus === 'REFUNDED'
                ? 'REFUNDED'
                : 'PAID',
              bookingId: item.appointment_id,
              transactionId: item.payment_id || item.razorpay_payment_id || item.appointment_id,
              sortKey: item.updated_at || item.created_at || item.appointment_date || '',
            };
          });

        const medOrders = Array.isArray(medOrdersRes)
          ? medOrdersRes
          : medOrdersRes?.medicine_orders || medOrdersRes?.orders || [];

        const medHistory = medOrders.map((ord) => {
          const payStatus = String(ord.payment_status || '').toUpperCase();
          const payMethod = String(ord.payment_method || 'ONLINE').toUpperCase();
          const isFailed = payStatus === 'FAILED';
          const isCash = !isFailed && payMethod === 'CASH';
          return {
            id: `med-${ord.order_number || ord.order_id}`,
            title: `Medicine Order #${ord.order_number || '-'}`,
            subtitle: 'Pharmacy Order',
            date: ord.created_at ? formatIsoDateToDisplay(String(ord.created_at).slice(0, 10)) : '-',
            amount: Number(ord.total_cost || 0).toFixed(2),
            paymentMethod: payMethod,
            isCash,
            isFailed,
            statusLabel: isFailed
              ? 'FAILED'
              : isCash
              ? 'CASH • PAY AT DESK'
              : 'PAID',
            bookingId: ord.order_number || '-',
            transactionId: ord.razorpay_payment_id || ord.order_number || '-',
            sortKey: ord.created_at || '',
          };
        });

        const combinedHistory = [...aptHistory, ...medHistory].sort((a, b) =>
          String(b.sortKey).localeCompare(String(a.sortKey))
        );
        setPaymentHistory(combinedHistory);

        const pendingApt = aptList.find(
          (item) =>
            String(item.payment_status || '').toUpperCase() === 'PENDING' &&
            String(item.payment_method || '').toUpperCase() !== 'CASH' &&
            String(item.status || '').toUpperCase() !== 'CANCELLED'
        );

        if (!pendingApt) {
          setPendingContext(null);
          return;
        }

        const matchedDocRaw = (rawDoctors || []).find(
          (d) => d.doctor_id === pendingApt.doctor_id
        );
        const mappedDoc = matchedDocRaw
          ? mapBackendDoctor(matchedDocRaw, deptMap[matchedDocRaw.department_id] || '')
          : {
            id: pendingApt.doctor_id,
            doctor_id: pendingApt.doctor_id,
            name: pendingApt.doctor_name || 'Consulting Doctor',
            specialty: deptMap[pendingApt.department_id] || 'Specialist',
            consultationFee: Number(pendingApt.consultation_fee || 600),
          };

        setPendingContext({
          appointmentId: pendingApt.appointment_id,
          patientName: pendingApt.patient_name || userData.fullName || 'Patient',
          patientId: pendingApt.booked_by_patient_id || userData.patientId,
          doctor: mappedDoc,
          department: deptMap[pendingApt.department_id] || mappedDoc.specialty || 'Consultation',
          departmentId: pendingApt.department_id || '',
          healthIssueId: pendingApt.health_issue_id || '',
          appointmentDate: formatIsoDateToDisplay(pendingApt.appointment_date),
          appointmentTime: formatTime24To12(pendingApt.start_time),
          isoDate: pendingApt.appointment_date || '',
          startTime24: pendingApt.start_time || '',
          consultationFee: Number(pendingApt.consultation_fee || mappedDoc.consultationFee || 600),
          appointment: pendingApt,
        });
      } catch {
        if (active) setPendingContext(null);
      } finally {
        if (active) setLoadingPending(false);
      }
    };

    loadPendingAppointment();
    return () => {
      active = false;
    };
  }, [isDirectTab, userData?.patientId, userData?.fullName]);

  const effectiveContext = isDirectTab ? pendingContext : route?.params;
  const patientName =
    effectiveContext?.patientName || userData?.fullName || 'Patient';
  const patientId =
    effectiveContext?.patientId || userData?.patientId || '';
  const doctor = effectiveContext?.doctor || null;
  const department =
    effectiveContext?.department || doctor?.specialty || 'General Medicine';
  const appointmentDate =
    effectiveContext?.appointmentDate || '';
  const appointmentTime =
    effectiveContext?.appointmentTime || '';
  const healthIssue = effectiveContext?.healthIssue || '';
  const departmentId =
    effectiveContext?.departmentId || doctor?.department_id || '';
  const healthIssueId = effectiveContext?.healthIssueId || '';
  const isoDate = effectiveContext?.isoDate || '';
  const startTime24 = effectiveContext?.startTime24 || '';
  const patientNotes = effectiveContext?.patientNotes || '';
  const existingAppointmentId =
    effectiveContext?.appointmentId || routeAppointmentId || '';

  const consultationFee = Number(
    effectiveContext?.consultationFee || doctor?.consultationFee || 0
  );
  const genericCharge = 0;
  const taxUtility = 0;
  const totalPayable = consultationFee + genericCharge + taxUtility;

  const hasPayableAppointment = Boolean(
    existingAppointmentId || (doctor && (doctor.doctor_id || doctor.id) && isoDate && startTime24)
  );

  const handlePayPress = async () => {
    if (submitting) return;
    if (!hasPayableAppointment || !patientId) {
      showAlert('No Pending Payment', 'Please select a doctor and slot to book an appointment first.');
      return;
    }

    setSubmitting(true);
    try {
      let targetAppointmentId = existingAppointmentId;
      let bookedAppointment = effectiveContext?.appointment || null;

      if (!targetAppointmentId) {
        const bookingPayload = {
          booked_by_patient_id: patientId,
          booking_for: 'SELF',
          doctor_id: doctor?.doctor_id || doctor?.id,
          department_id: departmentId,
          health_issue_id: healthIssueId,
          appointment_date: isoDate,
          start_time: startTime24,
          patient_notes: patientNotes,
          payment_method: selectedMethod,
        };
        const bookRes = await bookAppointment(bookingPayload);
        bookedAppointment = bookRes?.appointment || null;
        targetAppointmentId = bookedAppointment?.appointment_id;
      }

      if (!targetAppointmentId) {
        throw new Error('Could not obtain an appointment ID for payment.');
      }

      if (selectedMethod === 'CASH') {
        const paymentRes = await initiateAppointmentPayment({
          appointment_id: targetAppointmentId,
          booked_by_patient_id: patientId,
          payment_method: 'CASH',
        });

        navigation.navigate('PaymentSuccess', {
          patientName,
          patientId,
          doctor,
          department,
          appointmentDate,
          appointmentTime,
          healthIssue,
          consultationFee,
          totalPaid: totalPayable.toFixed(2),
          paymentMethod: 'CASH',
          transactionId: paymentRes?.payment_id || targetAppointmentId,
          paymentId: paymentRes?.payment_id || '',
          bookingId: targetAppointmentId,
          appointment: bookedAppointment,
          payuSession: null,
        });
        return;
      }

      const orderRes = await createRazorpayOrder({
        appointment_id: targetAppointmentId,
      });

      if (Platform.OS !== 'web') {
        const html = buildRazorpayCheckoutHtml({
          orderRes,
          patientName,
          patientEmail: userData?.email || '',
          patientMobile: userData?.mobile || '',
          description: `${department} Consultation`,
        });
        setRazorpayModal({
          visible: true,
          html,
          orderRes,
          targetAppointmentId,
          bookedAppointment,
        });
        return;
      }

      const loaded = await loadRazorpayWebScript();
      if (!loaded) {
        throw new Error('Unable to load Razorpay Checkout SDK.');
      }

      const rzpResponse = await openRazorpayWebCheckout({
        orderRes,
        patientName,
        patientEmail: userData?.email || '',
        patientMobile: userData?.mobile || '',
        description: `${department} Consultation`,
      });

      const verifyRes = await verifyRazorpayPayment({
        razorpay_order_id: rzpResponse.razorpay_order_id,
        razorpay_payment_id: rzpResponse.razorpay_payment_id,
        razorpay_signature: rzpResponse.razorpay_signature,
      });

      playPaymentSuccessSound();

      navigation.navigate('PaymentSuccess', {
        patientName,
        patientId,
        doctor,
        department,
        appointmentDate,
        appointmentTime,
        healthIssue,
        consultationFee,
        totalPaid: totalPayable.toFixed(2),
        paymentMethod: selectedMethod,
        transactionId:
          verifyRes?.razorpay_payment_id ||
          rzpResponse.razorpay_payment_id ||
          orderRes.order_id,
        paymentId:
          verifyRes?.razorpay_payment_id || rzpResponse.razorpay_payment_id || '',
        bookingId: targetAppointmentId,
        appointment: bookedAppointment,
        razorpayOrder: orderRes,
      });
    } catch (error) {
      showAlert(
        'Payment Error',
        extractApiErrorMessage(error, 'Unable to initiate appointment payment. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderMethodIcon = (id) => {
    const iconInfo = METHOD_ICONS[id] || { lib: 'ion', name: 'cash-outline', color: '#0066FF' };
    if (iconInfo.lib === 'mci') {
      return <MaterialCommunityIcons name={iconInfo.name} size={20} color={iconInfo.color} />;
    }
    return <Ionicons name={iconInfo.name} size={19} color={iconInfo.color} />;
  };

  return (
    <ImageBackground
      source={require('../../assets/images/payment-details-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <View style={styles.topHeaderRow}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            if (route?.params?.doctor && navigation.canGoBack()) {
              navigation.goBack();
            } else if (embedded && onSwitchTab) {
              onSwitchTab('Home');
            } else {
              navigation.goBack();
            }
          }}
          activeOpacity={0.75}
        >
          <Feather name="chevron-left" size={22} color="#0066FF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {isDirectTab ? 'Payment History' : 'Make Payment'}
        </Text>

        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { flexGrow: 1 },
          isDirectTab && paymentHistory.length > 0 && { justifyContent: 'flex-start' },
          embedded && { paddingBottom: 96 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {(!isDirectTab || loadingPending) && (
        <View style={styles.contentWrap}>
          {loadingPending ? (
            <View style={[styles.billCard, { alignItems: 'center', paddingVertical: 36 }]}>
              <ActivityIndicator size="large" color="#0066FF" />
              <Text style={[styles.billLabel, { marginTop: 12 }]}>
                Loading payment history...
              </Text>
            </View>
          ) : isDirectTab ? null : !hasPayableAppointment ? (
            <View style={[styles.billCard, { alignItems: 'center', paddingVertical: 32 }]}>
              <Ionicons name="checkmark-circle-outline" size={44} color="#059669" />
              <Text style={[styles.methodSectionTitle, { marginTop: 10, marginBottom: 4 }]}>
                No Pending Payments
              </Text>
              <Text style={[styles.billLabel, { textAlign: 'center' }]}>
                You have no unpaid appointments right now. Book an appointment to proceed to payment.
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.billCard}>
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Consultation Fee</Text>
                  <Text style={styles.billValue}>₹{consultationFee.toFixed(2)}</Text>
                </View>
                <View style={styles.billDivider} />

                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Generic Charge</Text>
                  <Text style={styles.billValue}>₹{genericCharge.toFixed(2)}</Text>
                </View>
                <View style={styles.billDivider} />

                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Tax & Utility (GST)</Text>
                  <Text style={styles.billValue}>₹{taxUtility.toFixed(2)}</Text>
                </View>

                <LinearGradient
                  colors={['#0047AB', '#0066FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.totalPayableBanner}
                >
                  <Text style={styles.totalLabel}>Total Payable</Text>
                  <Text style={styles.totalValue}>₹{totalPayable.toFixed(2)}</Text>
                </LinearGradient>
              </View>

              <View style={styles.methodsCard}>
                <Text style={styles.methodSectionTitle}>Select Payment Method</Text>

                {PAYMENT_METHODS.map((method) => {
                  const isSelected = selectedMethod === method.id;
                  return (
                    <TouchableOpacity
                      key={method.id}
                      style={[
                        styles.methodOption,
                        isSelected && styles.methodOptionSelected,
                      ]}
                      onPress={() => setSelectedMethod(method.id)}
                      activeOpacity={0.75}
                    >
                      <View style={styles.methodIconBadge}>
                        {renderMethodIcon(method.id)}
                      </View>

                      <View style={styles.methodTextWrap}>
                        <Text style={[styles.methodLabel, isSelected && styles.methodLabelSelected]}>
                          {method.label}
                        </Text>
                      </View>

                      {method.isNew && (
                        <View style={styles.popularBadge}>
                          <Text style={styles.popularBadgeText}>POPULAR</Text>
                        </View>
                      )}

                      <View
                        style={[
                          styles.radioOuter,
                          isSelected && styles.radioOuterSelected,
                        ]}
                      >
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}
        </View>
        )}

        {!isDirectTab && hasPayableAppointment && !loadingPending && (
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={[styles.payButtonWrapper, submitting && { opacity: 0.7 }]}
              onPress={handlePayPress}
              disabled={submitting}
              activeOpacity={0.88}
            >
              <LinearGradient
                colors={['#0047AB', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.payButton}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons
                    name={selectedMethod === 'CASH' ? 'cash-outline' : 'lock-closed'}
                    size={17}
                    color="#FFFFFF"
                  />
                )}
                <Text style={styles.payButtonText}>
                  {submitting
                    ? 'Processing Payment...'
                    : selectedMethod === 'CASH'
                      ? 'Confirm Cash Payment'
                      : `Pay ₹${totalPayable.toFixed(2)}`}
                </Text>
                <Feather name="chevron-right" size={18} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.secureBadgeRow}>
              <MaterialCommunityIcons name="shield-check" size={14} color="#0066FF" />
              <Text style={styles.secureBadgeText}>100% Safe & Secure 256-bit Encrypted Payment</Text>
            </View>
          </View>
        )}

        {isDirectTab && !loadingPending && (
          <View
            style={[
              styles.contentWrap,
              paymentHistory.length === 0
                ? { flex: 1, justifyContent: 'center', alignItems: 'center' }
                : { marginTop: 4 },
            ]}
          >
            {paymentHistory.length > 0 && (
              <Text style={[styles.methodSectionTitle, { marginBottom: 10 }]}>
                Payment History
              </Text>
            )}
            {paymentHistory.length === 0 ? (
              <View style={[styles.billCard, { alignItems: 'center', paddingVertical: 32, width: '100%' }]}>
                <Ionicons name="receipt-outline" size={40} color="#94A3B8" />
                <Text style={[styles.methodSectionTitle, { marginTop: 12, marginBottom: 4 }]}>
                  No Payment History Found
                </Text>
                <Text style={[styles.billLabel, { textAlign: 'center' }]}>
                  Your completed payments and cash bookings will appear here.
                </Text>
              </View>
            ) : (
              paymentHistory.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.billCard,
                    {
                      marginBottom: 12,
                      paddingVertical: 14,
                      paddingHorizontal: 16,
                    },
                  ]}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: '#0F172A',
                        flex: 1,
                        marginRight: 8,
                      }}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 15.5,
                        fontWeight: '800',
                        color: '#0047AB',
                      }}
                    >
                      ₹{item.amount}
                    </Text>
                  </View>

                  <Text style={{ fontSize: 12.5, color: '#64748B', marginBottom: 4 }}>
                    {item.subtitle} • {item.date}
                  </Text>

                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 6,
                    }}
                  >
                    <View
                      style={{
                        backgroundColor: item.isFailed
                          ? '#FEE2E2'
                          : item.isCash
                          ? '#FEF3C7'
                          : '#DCFCE7',
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderRadius: 12,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: item.isFailed
                            ? '#DC2626'
                            : item.isCash
                            ? '#92400E'
                            : '#166534',
                        }}
                      >
                        {item.statusLabel}
                      </Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() =>
                        downloadPaymentReceiptPdf({
                          receiptTitle: item.isCash ? 'Cash Payment Details' : 'Payment Receipt',
                          patientName,
                          patientId,
                          doctorName: item.title,
                          department: item.subtitle,
                          paymentMethod: item.paymentMethod,
                          isCashPayment: item.isCash,
                          bookingId: item.bookingId,
                          transactionId: item.transactionId,
                          paymentDate: item.date,
                          totalPaid: item.amount,
                        }).catch(() =>
                          showAlert('Download Failed', 'Unable to generate Payment Receipt PDF.')
                        )
                      }
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#EFF6FF',
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 12,
                        gap: 5,
                      }}
                    >
                      <Feather name="download" size={14} color="#0066FF" />
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#0066FF' }}>
                        PDF
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={razorpayModal.visible}
        animationType="slide"
        onRequestClose={() =>
          setRazorpayModal((prev) => ({ ...prev, visible: false }))
        }
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#e2e8f0',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>
              Razorpay Checkout
            </Text>
            <TouchableOpacity
              onPress={() =>
                setRazorpayModal((prev) => ({ ...prev, visible: false }))
              }
            >
              <Ionicons name="close" size={24} color="#0f172a" />
            </TouchableOpacity>
          </View>
          {razorpayModal.visible && (
            <WebView
              originWhitelist={['*']}
              source={{ html: razorpayModal.html, baseUrl: 'https://checkout.razorpay.com' }}
              javaScriptEnabled
              domStorageEnabled
              onShouldStartLoadWithRequest={(req) => {
                const url = req?.url || '';
                if (
                  url.startsWith('upi://') ||
                  url.startsWith('tez://') ||
                  url.startsWith('phonepe://') ||
                  url.startsWith('paytmmp://') ||
                  url.startsWith('intent://')
                ) {
                  Linking.openURL(url).catch(() => {});
                  return false;
                }
                return true;
              }}
              onMessage={async (event) => {
                let payload = null;
                try {
                  payload = JSON.parse(event.nativeEvent.data);
                } catch {
                  return;
                }
                if (payload?.type === 'dismissed') {
                  setRazorpayModal((prev) => ({ ...prev, visible: false }));
                  return;
                }
                if (payload?.type === 'failed') {
                  setRazorpayModal((prev) => ({ ...prev, visible: false }));
                  showAlert('Payment Failed', payload.message || 'Razorpay payment failed.');
                  return;
                }
                if (payload?.type === 'success' && payload?.data) {
                  const {
                    orderRes,
                    targetAppointmentId,
                    bookedAppointment,
                  } = razorpayModal;
                  setRazorpayModal((prev) => ({ ...prev, visible: false }));
                  setSubmitting(true);
                  try {
                    const verifyRes = await verifyRazorpayPayment({
                      razorpay_order_id: payload.data.razorpay_order_id,
                      razorpay_payment_id: payload.data.razorpay_payment_id,
                      razorpay_signature: payload.data.razorpay_signature,
                    });
                    playPaymentSuccessSound();
                    navigation.navigate('PaymentSuccess', {
                      patientName,
                      patientId,
                      doctor,
                      department,
                      appointmentDate,
                      appointmentTime,
                      healthIssue,
                      consultationFee,
                      totalPaid: totalPayable.toFixed(2),
                      paymentMethod: selectedMethod,
                      transactionId:
                        verifyRes?.razorpay_payment_id ||
                        payload.data.razorpay_payment_id ||
                        orderRes?.order_id,
                      paymentId:
                        verifyRes?.razorpay_payment_id ||
                        payload.data.razorpay_payment_id ||
                        '',
                      bookingId: targetAppointmentId,
                      appointment: bookedAppointment,
                      razorpayOrder: orderRes,
                    });
                  } catch (err) {
                    showAlert(
                      'Payment Error',
                      extractApiErrorMessage(err, 'Unable to verify Razorpay payment.')
                    );
                  } finally {
                    setSubmitting(false);
                  }
                }
              }}
            />
          )}
        </SafeAreaView>
      </Modal>
    </ImageBackground>
  );
}
