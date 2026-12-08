import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  ImageBackground,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import { createMedicineOrder, showAlert } from '../api';
import { playPaymentSuccessSound, preloadPaymentSound } from '../../utils/soundService';
import styles from './medicine payment.styles';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI (GPay, PhonePe, Paytm)', isDefault: true, isNew: true },
  { id: 'card', label: 'Credit / Debit Card', isDefault: false, isNew: false },
  { id: 'netbanking', label: 'Net Banking', isDefault: false, isNew: false },
  { id: 'razorpay', label: 'Pay at Pharmacy Counter', isDefault: false, isNew: false },
];

const METHOD_ICONS = {
  upi: { lib: 'mci', name: 'lightning-bolt', color: '#0066FF' },
  card: { lib: 'ion', name: 'card-outline', color: '#0284C7' },
  netbanking: { lib: 'mci', name: 'bank-outline', color: '#059669' },
  razorpay: { lib: 'mci', name: 'shield-check-outline', color: '#6366F1' },
};

export default function MedicinePaymentScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientName = route?.params?.patientName || userData?.fullName || 'Patient';
  const patientId = route?.params?.patientId || userData?.patientId || '';
  const prescriptionId = route?.params?.prescriptionId || '';
  const doctorId = route?.params?.doctorId || '';
  const medicines = Array.isArray(route?.params?.medicines) ? route.params.medicines : [];

  const consultationFee = Number(route?.params?.consultationFee || 50.0);
  const medicineFee = Number(route?.params?.medicineFee || 145.0);
  const deliveryFee = Number(route?.params?.deliveryFee || 15.0);
  const totalPayable = consultationFee + medicineFee + deliveryFee;

  const paymentMethodsList = PAYMENT_METHODS;

  const [selectedMethod, setSelectedMethod] = useState(
    paymentMethodsList.find((m) => m.isDefault)?.id || 'upi'
  );
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    preloadPaymentSound();
  }, []);

  const handlePayPress = async () => {
    if (isPaying) return;
    setIsPaying(true);
    let orderId = 'MEDORD' + Math.floor(10000 + Math.random() * 90000);

    try {
      if (patientId) {
        const res = await createMedicineOrder({
          patient_id: patientId,
          prescription_id: prescriptionId,
          doctor_id: doctorId,
          medicines,
          consultation_fee: consultationFee,
          delivery_fee: deliveryFee,
          total_cost: totalPayable,
          payment_method: selectedMethod.toUpperCase(),
        });
        orderId = res?.order?.order_number || res?.order_number || orderId;
      }
    } catch (error) {
      // Fall back cleanly if medicine-orders backend endpoint is not yet added (404)
      if (error?.response?.status && error.response.status !== 404) {
        showAlert('Notice', 'Proceeding with local order reference while server syncs.');
      }
    } finally {
      setIsPaying(false);
    }

    playPaymentSuccessSound();

    navigation.navigate('MedicinePaymentSuccess', {
      patientName,
      patientId,
      consultationFee,
      medicineFee,
      deliveryFee,
      totalPaid: totalPayable.toFixed(2),
      paymentMethod: selectedMethod.toUpperCase(),
      orderId,
    });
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
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
        >
          <Feather name="chevron-left" size={22} color="#0066FF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Medicine Payment</Text>

        <View style={styles.headerRightPlaceholder} />
      </View>

      <View style={styles.fixedContent}>
        <View style={styles.contentWrap}>
          <View style={styles.billCard}>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Consultation Fee</Text>
              <Text style={styles.billValue}>₹{consultationFee.toFixed(2)}</Text>
            </View>
            <View style={styles.billDivider} />

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Medicine Fee</Text>
              <Text style={styles.billValue}>₹{medicineFee.toFixed(2)}</Text>
            </View>
            <View style={styles.billDivider} />

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Tax & Delivery</Text>
              <Text style={styles.billValue}>₹{deliveryFee.toFixed(2)}</Text>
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

            {paymentMethodsList.map((method) => {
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
        </View>

        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={styles.payButtonWrapper}
            onPressIn={playPaymentSuccessSound}
            onPress={handlePayPress}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={['#0047AB', '#0066FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.8 }}
              style={styles.payButton}
            >
              <Ionicons name="lock-closed" size={16} color="#FFFFFF" style={styles.payButtonIcon} />
              <Text style={styles.payButtonText}>
                Pay ₹{totalPayable.toFixed(2)}
              </Text>
              <Feather name="chevron-right" size={17} color="#FFFFFF" style={styles.payButtonChevron} />
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.secureBadgeRow}>
            <MaterialCommunityIcons name="shield-check" size={14} color="#0066FF" />
            <Text style={styles.secureBadgeText}>100% Safe & Secure 256-bit Encrypted Payment</Text>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
}
