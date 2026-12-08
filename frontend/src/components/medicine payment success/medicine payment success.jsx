import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import {
  Alert,
  ImageBackground,
  Pressable,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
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
import { showAlert } from '../api';
import { downloadPaymentReceiptPdf } from '../../utils/pdfService';
import styles from './medicine payment success.styles';

export default function MedicinePaymentSuccessScreen({ navigation, route }) {
  const patientName = route?.params?.patientName || 'Daniel David';
  const totalPaid = route?.params?.totalPaid || '210.00';
  const orderId = route?.params?.orderId || 'MEDORD' + Math.floor(10000 + Math.random() * 90000);

  const now = new Date();
  const paymentDate = route?.params?.paymentDate || `${now.getDate()} Nov 2026, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  const screenFade = useSharedValue(0);
  const titleY = useSharedValue(20);
  const titleOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.92);
  const cardOpacity = useSharedValue(0);
  const cardY = useSharedValue(24);
  const buttonScale = useSharedValue(0.9);
  const buttonOpacity = useSharedValue(0);

  const downloadBtnPress = useSharedValue(1);
  const trackBtnPress = useSharedValue(1);

  useEffect(() => {
    screenFade.value = withTiming(1, { duration: 380 });

    titleY.value = withDelay(100, withSpring(0, { damping: 14, stiffness: 120 }));
    titleOpacity.value = withDelay(100, withTiming(1, { duration: 320 }));

    cardY.value = withDelay(200, withSpring(0, { damping: 13, stiffness: 110 }));
    cardScale.value = withDelay(200, withSpring(1, { damping: 13, stiffness: 120 }));
    cardOpacity.value = withDelay(200, withTiming(1, { duration: 300 }));

    buttonScale.value = withDelay(320, withSpring(1, { damping: 13, stiffness: 120 }));
    buttonOpacity.value = withDelay(320, withTiming(1, { duration: 280 }));
  }, []);

  const animatedTitleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: titleY.value }],
    opacity: titleOpacity.value,
  }));

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: cardY.value }, { scale: cardScale.value }],
    opacity: cardOpacity.value,
  }));

  const animatedButtonsStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
    opacity: buttonOpacity.value,
  }));

  const animatedDownloadBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: downloadBtnPress.value }],
  }));

  const animatedTrackBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: trackBtnPress.value }],
  }));

  const handleDownloadReceipt = async () => {
    try {
      await downloadPaymentReceiptPdf({
        receiptTitle: 'Medicine Payment Receipt',
        patientName,
        patientId: route?.params?.patientId || '-',
        department: 'Pharmacy Order',
        paymentMethod: route?.params?.paymentMethod || 'ONLINE',
        isCashPayment: route?.params?.paymentMethod === 'CASH',
        bookingId: orderId,
        transactionId: route?.params?.transactionId || orderId,
        paymentDate: new Date().toLocaleDateString(),
        totalPaid,
      });
    } catch {
      showAlert('Download Failed', 'Unable to generate Medicine Receipt PDF.');
    }
  };

  const handleOrderTracking = () => {
    navigation.navigate('OrderTrackingScreen', {
      orderId,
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

      <View style={styles.fixedContent}>
        <View style={styles.topContent}>
          <Animated.View style={animatedTitleStyle}>
            <Text style={styles.mainTitle}>Payment Successful!</Text>
            <Text style={styles.subtitle}>
              Your medicine order transaction has been completed{'\n'}successfully.
            </Text>
          </Animated.View>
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
                <Text style={styles.receiptHeaderText}>Medicine Receipt</Text>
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
                <Text style={styles.receiptLabel}>Order ID</Text>
                <Text style={styles.receiptValueId}>{orderId}</Text>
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
                <Text style={styles.receiptLabel}>Amount Paid</Text>
                <Text style={styles.receiptValueAmount}>₹{totalPaid}</Text>
              </View>
            </View>

            <View style={styles.rowDivider} />

            <View style={styles.receiptRow}>
              <View style={styles.receiptIconCircle}>
                <Ionicons name="calendar-outline" size={20} color="#0066FF" />
              </View>
              <View style={styles.receiptTextCol}>
                <Text style={styles.receiptLabel}>Order Date</Text>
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

                  <Text style={styles.downloadButtonText}>Download Receipt</Text>

                  <View style={styles.downloadBtnChevron}>
                    <Feather name="chevron-right" size={15} color="#FFFFFF" />
                  </View>
                </LinearGradient>
              </Pressable>
            </Animated.View>

            <Animated.View style={animatedTrackBtnStyle}>
              <Pressable
                style={styles.viewButton}
                onPressIn={() => {
                  trackBtnPress.value = withSpring(0.96, {
                    damping: 15,
                    stiffness: 220,
                  });
                }}
                onPressOut={() => {
                  trackBtnPress.value = withSpring(1.0, {
                    damping: 15,
                    stiffness: 220,
                  });
                }}
                onPress={handleOrderTracking}
              >
                <View style={styles.viewBtnLeftIcon}>
                  <Ionicons name="navigate-outline" size={17} color="#0066FF" />
                </View>

                <Text style={styles.viewButtonText}>Order Tracking</Text>

                <View style={styles.viewBtnChevron}>
                  <Feather name="chevron-right" size={17} color="#0A2540" />
                </View>
              </Pressable>
            </Animated.View>
          </Animated.View>
      </View>
    </ImageBackground>
  );
}
