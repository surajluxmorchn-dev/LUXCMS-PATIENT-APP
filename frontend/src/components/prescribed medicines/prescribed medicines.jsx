import React, { useRef, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { useUser } from '../../db';
import { getMedicalRecords, getPrescriptions, showAlert } from '../api';
import styles from './prescribed medicines.styles';

const BG_IMAGE = require('../../assets/images/prescribed-medicines-bg.jpg');
const BLUE_PILL_IMG = require('../../assets/images/medicine-pill-blue.png');
const RED_PILL_IMG = require('../../assets/images/medicine-pill-red.png');
const WHITE_TABLET_IMG = require('../../assets/images/medicine-tablet-white.png');

const MEDICINES_DATA = [
  {
    id: '1',
    name: 'Paracetamol 500 mg',
    price: '₹25.00',
    icon: BLUE_PILL_IMG,
  },
  {
    id: '2',
    name: 'Omeprazole 20 mg',
    price: '₹72.00',
    icon: RED_PILL_IMG,
  },
  {
    id: '3',
    name: 'Cetirizine 10 mg',
    price: '₹40.00',
    icon: WHITE_TABLET_IMG,
  },
];

const PILL_ICONS = [BLUE_PILL_IMG, RED_PILL_IMG, WHITE_TABLET_IMG];

const mapPrescriptionMedicines = (rx) => {
  const rawList = rx?.medicines || [];
  if (!Array.isArray(rawList) || rawList.length === 0) return MEDICINES_DATA;
  return rawList.map((med, idx) => {
    const unitPrice = Number(med?.price ?? 0);
    return {
      id: med?.id || String(idx + 1),
      name: med?.medicine_name || med?.name || 'Prescribed Medicine',
      dosage: med?.dosage || '',
      frequency: med?.frequency || '',
      duration: med?.duration || '',
      numericPrice: unitPrice,
      price: unitPrice > 0 ? `₹${unitPrice.toFixed(2)}` : '₹0.00',
      icon: PILL_ICONS[idx % PILL_ICONS.length],
    };
  });
};

export default function PrescribedMedicinesScreen({ navigation, route }) {
  const { userData } = useUser();
  const patientId = userData?.patientId || '';
  const patientName = route?.params?.userName || userData?.fullName || 'Patient';

  const routeRx = route?.params?.prescription || null;
  const [prescription, setPrescription] = useState(routeRx);
  const [medicinesList, setMedicinesList] = useState(
    routeRx ? mapPrescriptionMedicines(routeRx) : []
  );
  const [loading, setLoading] = useState(!routeRx);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const card3Anim = useRef(new Animated.Value(0)).current;
  const costAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;
    const loadPrescriptions = async () => {
      if (!patientId || routeRx) {
        if (active) setLoading(false);
        return;
      }
      setLoading(true);
      try {
        let rx = null;
        try {
          const rxRes = await getPrescriptions(patientId);
          const list = Array.isArray(rxRes)
            ? rxRes
            : rxRes?.prescriptions || rxRes?.data || [];
          if (list.length > 0) rx = list[0];
        } catch {
          const recRes = await getMedicalRecords(patientId);
          const list = recRes?.medical_records?.prescriptions || [];
          if (list.length > 0) rx = list[0];
        }
        if (active) {
          if (rx) {
            setPrescription(rx);
            setMedicinesList(mapPrescriptionMedicines(rx));
          } else {
            setMedicinesList([]);
          }
        }
      } catch {
        if (active) setMedicinesList([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPrescriptions();
    return () => {
      active = false;
    };
  }, [patientId]);

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    Animated.stagger(150, [
      Animated.timing(card1Anim, {
        toValue: 1,
        duration: 550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(card2Anim, {
        toValue: 1,
        duration: 550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(card3Anim, {
        toValue: 1,
        duration: 550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(costAnim, {
        toValue: 1,
        duration: 550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(buttonAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const totalMedicineCost =
    prescription?.total_cost !== undefined
      ? Number(prescription.total_cost)
      : medicinesList.reduce((sum, m) => sum + Number(m.numericPrice || 0), 0) || 145.0;

  const handleOrder = () => {
    navigation.navigate('MedicinePayment', {
      patientName,
      patientId,
      prescriptionId: prescription?.prescription_id || '',
      doctorId: prescription?.doctor_id || '',
      medicines: medicinesList.map((m) => ({
        medicine_name: m.name,
        dosage: m.dosage,
        frequency: m.frequency,
        duration: m.duration,
        price: m.numericPrice || 0,
      })),
      medicineFee: totalMedicineCost,
      consultationFee: 50.0,
      deliveryFee: 15.0,
    });
  };

  const cardAnims = [card1Anim, card2Anim, card3Anim];

  return (
    <ImageBackground
      source={BG_IMAGE}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="dark-content"
        translucent
        backgroundColor="transparent"
      />

      <View style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Animated.View
            style={[
              styles.titleSection,
              {
                opacity: headerAnim,
                transform: [
                  {
                    translateY: headerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-16, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.screenTitleNavy}>Prescribed</Text>
            <Text style={styles.screenTitleBlue}>Medicines</Text>
            <Text style={styles.screenSubtitle}>
              Take the medicines as per{'\n'}your doctor's advice
            </Text>
            <View style={styles.titleUnderline} />
          </Animated.View>

          {loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 }}>
              <ActivityIndicator size="large" color="#0066FF" />
            </View>
          ) : medicinesList.length === 0 ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 70 }}>
              <View
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.92)',
                  borderRadius: 22,
                  paddingVertical: 28,
                  paddingHorizontal: 24,
                  alignItems: 'center',
                  width: '100%',
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                }}
              >
                <MaterialCommunityIcons name="pill-off" size={44} color="#94A3B8" />
                <Text
                  style={{
                    fontSize: 17,
                    fontWeight: '700',
                    color: '#0F172A',
                    marginTop: 12,
                    marginBottom: 6,
                  }}
                >
                  No Data Available
                </Text>
                <Text
                  style={{
                    fontSize: 13.5,
                    color: '#64748B',
                    textAlign: 'center',
                    lineHeight: 19,
                  }}
                >
                  No prescribed medicines found for your account right now.
                </Text>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.cardsContainer}>
                {medicinesList.map((item, index) => {
                  const anim = cardAnims[index % cardAnims.length];
                  return (
                    <Animated.View
                      key={item.id}
                      style={[
                        styles.medicineCard,
                        {
                          opacity: anim,
                          transform: [
                            {
                              translateY: anim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [30, 0],
                              }),
                            },
                          ],
                        },
                      ]}
                    >
                      <View style={styles.indicatorBar} />

                      <View style={styles.pillIconWrapper}>
                        <Image source={item.icon} style={styles.pillImage} />
                      </View>

                      <View style={styles.medicineInfo}>
                        <Text style={styles.medicineName} numberOfLines={1}>
                          {item.name}
                        </Text>
                      </View>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.pricePill}
                        onPress={() => {
                          const info = [item.dosage, item.frequency, item.duration]
                            .filter(Boolean)
                            .join(' • ');
                          showAlert(
                            item.name,
                            info ? `Price: ${item.price}\n${info}` : `Price: ${item.price}`
                          );
                        }}
                      >
                        <Text style={styles.priceText}>{item.price}</Text>
                        <Ionicons name="chevron-forward" size={14} color="#0066FF" />
                      </TouchableOpacity>
                    </Animated.View>
                  );
                })}
              </View>

              <Animated.View
                style={{
                  opacity: costAnim,
                  transform: [
                    {
                      translateY: costAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [25, 0],
                      }),
                    },
                  ],
                }}
              >
                <LinearGradient
                  colors={['#071F48', '#092E6B', '#004DB8']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0.8 }}
                  style={styles.totalCostCard}
                >
                  <View style={styles.costLeftSection}>
                    <View style={styles.kitIconBox}>
                      <MaterialCommunityIcons
                        name="medical-bag"
                        size={26}
                        color="#FFFFFF"
                      />
                    </View>

                    <View style={styles.costDivider} />

                    <View style={styles.costTextCol}>
                      <Text style={styles.costLabel}>Total Medicine Cost</Text>
                      <Text style={styles.costAmount}>₹{totalMedicineCost.toFixed(2)}</Text>
                    </View>
                  </View>

                  <View style={styles.costPulseWrap}>
                    <Svg width={115} height={42} viewBox="0 0 115 42">
                      <Path
                        d="M 0 21 L 28 21 L 36 12 L 42 32 L 50 4 L 58 38 L 64 16 L 70 26 L 76 21 L 115 21"
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  </View>
                </LinearGradient>
              </Animated.View>

              <Animated.View
                style={{
                  opacity: buttonAnim,
                  transform: [
                    {
                      translateY: buttonAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [25, 0],
                      }),
                    },
                  ],
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={handleOrder}
                  style={styles.orderButtonTouchable}
                >
                  <LinearGradient
                    colors={['#0066FF', '#0047AB']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.orderButtonGradient}
                  >
                    <Ionicons name="cart-outline" size={20} color="#FFFFFF" style={styles.cartIcon} />
                    <Text style={styles.orderButtonText}>Order Medicines</Text>
                    <Ionicons name="chevron-forward" size={17} color="#FFFFFF" style={styles.chevronIcon} />
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </>
          )}
        </ScrollView>
      </View>
    </ImageBackground>
  );
}
