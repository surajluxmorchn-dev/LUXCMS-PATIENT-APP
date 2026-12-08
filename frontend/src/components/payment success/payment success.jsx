import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  ImageBackground,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { showAlert } from '../api';
import {
  buildPaymentReceiptHtml,
  downloadPaymentReceiptPdf,
} from '../../utils/pdfService';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useUser } from '../../db';
import styles from './payment success.styles';

export default function PaymentSuccessScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientName = route?.params?.patientName || userData?.fullName || 'Patient';
  const patientId = route?.params?.patientId || userData?.patientId || '-';
  const doctor = route?.params?.doctor || { name: 'Consulting Doctor' };
  const department = route?.params?.department || doctor?.specialty || 'Consultation';
  const appointmentDate = route?.params?.appointmentDate || '';
  const appointmentTime = route?.params?.appointmentTime || '';
  const healthIssue = route?.params?.healthIssue || '';
  const consultationFee = Number(
    route?.params?.consultationFee || doctor?.consultationFee || 0
  );
  const totalPaid =
    route?.params?.totalPaid || consultationFee.toFixed(2);
  const paymentMethod = route?.params?.paymentMethod || 'UPI';
  const isCashPayment = paymentMethod === 'CASH';

  const bookingId =
    route?.params?.bookingId ||
    route?.params?.appointment?.appointment_id ||
    '-';
  const transactionId =
    route?.params?.transactionId ||
    route?.params?.paymentId ||
    bookingId;
  const paymentDate = [appointmentDate, appointmentTime].filter(Boolean).join(', ') || '-';

  const screenFade = useSharedValue(0);
  const titleY = useSharedValue(20);
  const titleOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.92);
  const cardOpacity = useSharedValue(0);
  const cardY = useSharedValue(24);
  const buttonScale = useSharedValue(0.9);
  const buttonOpacity = useSharedValue(0);
  const heartScale = useSharedValue(1);

  const downloadBtnPress = useSharedValue(1);
  const viewBtnPress = useSharedValue(1);

  useEffect(() => {
    screenFade.value = withTiming(1, { duration: 380 });

    titleY.value = withDelay(100, withSpring(0, { damping: 14, stiffness: 120 }));
    titleOpacity.value = withDelay(100, withTiming(1, { duration: 320 }));

    heartScale.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 160, easing: Easing.out(Easing.quad) }),
        withTiming(1.0, { duration: 140, easing: Easing.in(Easing.quad) }),
        withTiming(1.14, { duration: 140, easing: Easing.out(Easing.quad) }),
        withTiming(1.0, { duration: 180, easing: Easing.in(Easing.quad) }),
        withDelay(1200, withTiming(1.0, { duration: 10 }))
      ),
      -1,
      false
    );

    cardY.value = withDelay(200, withSpring(0, { damping: 13, stiffness: 110 }));
    cardScale.value = withDelay(200, withSpring(1, { damping: 13, stiffness: 120 }));
    cardOpacity.value = withDelay(200, withTiming(1, { duration: 300 }));

    buttonScale.value = withDelay(320, withSpring(1, { damping: 13, stiffness: 120 }));
    buttonOpacity.value = withDelay(320, withTiming(1, { duration: 280 }));

    return () => {
      cancelAnimation(heartScale);
    };
  }, []);

  const animatedTitleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: titleY.value }],
    opacity: titleOpacity.value,
  }));

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: cardY.value }, { scale: cardScale.value }],
    opacity: cardOpacity.value,
  }));

  const animatedHeartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const animatedButtonsStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
    opacity: buttonOpacity.value,
  }));

  const animatedDownloadBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: downloadBtnPress.value }],
  }));

  const animatedViewBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: viewBtnPress.value }],
  }));

  const [previewVisible, setPreviewVisible] = useState(false);

  const receiptParams = {
    receiptTitle: isCashPayment ? 'Cash Payment Details' : 'Payment Receipt',
    patientName,
    patientId,
    doctorName: doctor?.name || '',
    department,
    paymentMethod,
    isCashPayment,
    bookingId,
    transactionId,
    paymentDate,
    totalPaid,
  };

  const handleDownloadReceipt = () => {
    setPreviewVisible(true);
  };

  const handleDownloadPdf = async () => {
    try {
      await downloadPaymentReceiptPdf(receiptParams);
    } catch {
      showAlert('Download Failed', 'Unable to generate Payment Receipt PDF.');
    }
  };

  const handleViewAppointment = () => {
    navigation.navigate('PaymentConfirm', {
      patientName,
      patientId,
      doctor,
      department,
      appointmentDate,
      appointmentTime,
      healthIssue,
      consultationFee,
      totalPaid,
      paymentMethod,
      transactionId,
      paymentId: route?.params?.paymentId || '',
      bookingId: route?.params?.bookingId || route?.params?.appointment?.appointment_id || '',
      appointment: route?.params?.appointment || null,
      hospitalName: route?.params?.hospitalName,
      payuSession: route?.params?.payuSession || null,
    });
  };

  return (
    <ImageBackground
      source={require('../../assets/images/payment-success-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />


      <View style={styles.backBtnWrap}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Feather name="chevron-left" size={20} color="#0066FF" />
        </TouchableOpacity>
      </View>

      <View style={styles.fixedContainer}>
        <View style={styles.topContent}>
          <Animated.View style={animatedTitleStyle}>
            <Text style={styles.mainTitle}>
              {isCashPayment ? 'Appointment Booked!' : 'Payment Successful!'}
            </Text>
            <Text style={styles.subtitle}>
              {isCashPayment
                ? 'Please pay the consultation fee at the hospital.'
                : 'Your transaction has been completed\nsuccessfully.'}
            </Text>
          </Animated.View>


          <View style={styles.ecgDividerRow}>
            <View style={styles.ecgLine} />
            <Animated.View style={[styles.ecgHeartBadge, animatedHeartStyle]}>
              <Ionicons name="heart" size={17} color="#0066FF" />
            </Animated.View>
            <View style={styles.ecgLine} />
          </View>
        </View>


        <Animated.View style={[styles.receiptCard, animatedCardStyle]}>

          <View style={styles.receiptHeaderRow}>
            <LinearGradient
              colors={['#0066FF', '#0047AB']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.receiptHeaderTab}
            >
              <Ionicons name="receipt-outline" size={16} color="#FFFFFF" />
              <Text style={styles.receiptHeaderText}>
                {isCashPayment ? 'Cash Payment Details' : 'Transaction Receipt'}
              </Text>
            </LinearGradient>


            <View style={styles.receiptDotMatrix}>
              {[0, 1, 2, 3].map((col) => (
                <View key={`dot-col-${col}`} style={styles.dotMatrixCol}>
                  {[0, 1, 2, 3].map((row) => (
                    <View key={`dot-${col}-${row}`} style={styles.matrixDot} />
                  ))}
                </View>
              ))}
            </View>
          </View>


          <View style={styles.receiptRow}>
            <View style={styles.receiptIconCircle}>
              <MaterialCommunityIcons
                name="swap-horizontal"
                size={22}
                color="#0066FF"
              />
            </View>
            <View style={styles.receiptTextCol}>
              <Text style={styles.receiptLabel}>
                {isCashPayment ? 'Booking ID' : 'Transaction ID'}
              </Text>
              <Text style={styles.receiptValueId}>
                {isCashPayment ? bookingId : transactionId}
              </Text>
            </View>
          </View>

          <View style={styles.rowDivider} />


          <View style={styles.receiptRow}>
            <View style={styles.receiptIconCircle}>
              <MaterialCommunityIcons
                name="wallet-outline"
                size={21}
                color="#0066FF"
              />
            </View>
            <View style={styles.receiptTextCol}>
              <Text style={styles.receiptLabel}>
                {isCashPayment ? 'Amount Due' : 'Amount Paid'}
              </Text>
              <Text style={styles.receiptValueAmount}>₹{totalPaid}</Text>
            </View>
          </View>

          <View style={styles.rowDivider} />


          <View style={styles.receiptRow}>
            <View style={styles.receiptIconCircle}>
              <Ionicons name="calendar-outline" size={20} color="#0066FF" />
            </View>
            <View style={styles.receiptTextCol}>
              <Text style={styles.receiptLabel}>Payment Date</Text>
              <Text style={styles.receiptValueDate}>{paymentDate}</Text>
            </View>
          </View>
        </Animated.View>


        <Animated.View style={[styles.bottomSection, animatedButtonsStyle]}>

          <Animated.View style={animatedDownloadBtnStyle}>
            <Pressable
              onPressIn={() => {
                downloadBtnPress.value = withSpring(0.96, {
                  damping: 15,
                  stiffness: 220,
                });
              }}
              onPressOut={() => {
                downloadBtnPress.value = withSpring(1.0, {
                  damping: 15,
                  stiffness: 220,
                });
              }}
              onPress={handleDownloadReceipt}
            >
              <LinearGradient
                colors={['#0047AB', '#0066FF', '#003399']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.downloadButton}
              >
                <View style={styles.btnSpecular} />

                <View style={styles.downloadBtnLeftIcon}>
                  <Feather name="download" size={17} color="#FFFFFF" />
                </View>

                <Text style={styles.downloadButtonText}>
                  {isCashPayment ? 'Payment Details' : 'Download Receipt'}
                </Text>

                <View style={styles.downloadBtnChevron}>
                  <Feather name="chevron-right" size={15} color="#FFFFFF" />
                </View>
              </LinearGradient>
            </Pressable>
          </Animated.View>


          <Animated.View style={animatedViewBtnStyle}>
            <Pressable
              style={styles.viewButton}
              onPressIn={() => {
                viewBtnPress.value = withSpring(0.96, {
                  damping: 15,
                  stiffness: 220,
                });
              }}
              onPressOut={() => {
                viewBtnPress.value = withSpring(1.0, {
                  damping: 15,
                  stiffness: 220,
                });
              }}
              onPress={handleViewAppointment}
            >
              <View style={styles.viewBtnLeftIcon}>
                <Ionicons name="calendar-outline" size={17} color="#0066FF" />
              </View>

              <Text style={styles.viewButtonText}>View Appointment</Text>

              <View style={styles.viewBtnChevron}>
                <Feather name="chevron-right" size={17} color="#0A2540" />
              </View>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </View>

      <Modal
        visible={previewVisible}
        animationType="slide"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 12,
              backgroundColor: '#FFFFFF',
              borderBottomWidth: 1,
              borderBottomColor: '#E2E8F0',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#0F172A' }}>
              {receiptParams.receiptTitle}
            </Text>
            <TouchableOpacity onPress={() => setPreviewVisible(false)}>
              <Ionicons name="close" size={24} color="#0F172A" />
            </TouchableOpacity>
          </View>

          <View style={{ flex: 1 }}>
            {Platform.OS === 'web' ? (
              <iframe
                srcDoc={buildPaymentReceiptHtml(receiptParams)}
                style={{ width: '100%', height: '100%', border: 'none' }}
                title="Payment Receipt Preview"
              />
            ) : (
              <WebView
                originWhitelist={['*']}
                source={{ html: buildPaymentReceiptHtml(receiptParams) }}
                style={{ flex: 1 }}
              />
            )}
          </View>

          <View
            style={{
              padding: 16,
              backgroundColor: '#FFFFFF',
              borderTopWidth: 1,
              borderTopColor: '#E2E8F0',
            }}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleDownloadPdf}
              style={{ borderRadius: 16, overflow: 'hidden' }}
            >
              <LinearGradient
                colors={['#0047AB', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  height: 50,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Feather name="download" size={18} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '700' }}>
                  Download PDF
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </ImageBackground>
  );
}
