import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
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
import { mapBackendPatientToUser, useUser } from '../../db';
import {
  extractApiErrorMessage,
  loadAuthSession,
  saveAuthSession,
  showAlert,
  updatePatientProfile,
} from '../api';
import soundService from '../../utils/soundService';
import styles from './edit patient details.styles';

const normalizeIndianPhone = (rawValue = '') => {
  let digits = rawValue.replace(/[\s\-\(\)]/g, '');
  if (digits.startsWith('+91')) {
    digits = digits.slice(3);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : null;
};

export default function EditPatientDetailsScreen({ navigation }) {
  const { userData, updateUserData } = useUser();

  const [name, setName] = useState(userData?.fullName || '');
  const [email, setEmail] = useState(userData?.email || '');
  const [phone, setPhone] = useState(userData?.mobile || '');
  const [address, setAddress] = useState(userData?.address || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userData?.fullName !== undefined) setName(userData.fullName || '');
    if (userData?.email !== undefined) setEmail(userData.email || '');
    if (userData?.mobile !== undefined) setPhone(userData.mobile || '');
    if (userData?.address !== undefined) setAddress(userData.address || '');
  }, [userData?.fullName, userData?.email, userData?.mobile, userData?.address]);

  const [activeField, setActiveField] = useState(null);

  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const addressInputRef = useRef(null);

  const headerFadeAnim = useRef(new Animated.Value(0)).current;
  const headerSlideAnim = useRef(new Animated.Value(-16)).current;

  const cardFadeAnim = useRef(new Animated.Value(0)).current;
  const cardSlideAnim = useRef(new Animated.Value(30)).current;
  const cardScaleAnim = useRef(new Animated.Value(0.95)).current;

  const avatarFadeAnim = useRef(new Animated.Value(0)).current;
  const avatarScaleAnim = useRef(new Animated.Value(0.4)).current;

  const fieldAnim1 = useRef(new Animated.Value(0)).current;
  const fieldAnim2 = useRef(new Animated.Value(0)).current;
  const fieldAnim3 = useRef(new Animated.Value(0)).current;
  const fieldAnim4 = useRef(new Animated.Value(0)).current;

  const btnFadeAnim = useRef(new Animated.Value(0)).current;
  const btnSlideAnim = useRef(new Animated.Value(28)).current;
  const btnScaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(headerSlideAnim, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.sequence([
        Animated.delay(100),
        Animated.parallel([
          Animated.timing(cardFadeAnim, {
            toValue: 1,
            duration: 450,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(cardSlideAnim, {
            toValue: 0,
            friction: 7.5,
            tension: 50,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(cardScaleAnim, {
            toValue: 1,
            friction: 7.5,
            tension: 50,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(220),
        Animated.parallel([
          Animated.timing(avatarFadeAnim, {
            toValue: 1,
            duration: 350,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(avatarScaleAnim, {
            toValue: 1,
            friction: 5.5,
            tension: 65,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(280),
        Animated.stagger(70, [
          Animated.spring(fieldAnim1, {
            toValue: 1,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(fieldAnim2, {
            toValue: 1,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(fieldAnim3, {
            toValue: 1,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(fieldAnim4, {
            toValue: 1,
            friction: 7,
            tension: 55,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ]),
      Animated.sequence([
        Animated.delay(460),
        Animated.parallel([
          Animated.timing(btnFadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(btnSlideAnim, {
            toValue: 0,
            friction: 7,
            tension: 50,
            useNativeDriver: Platform.OS !== 'web',
          }),
          Animated.spring(btnScaleAnim, {
            toValue: 1,
            friction: 7,
            tension: 50,
            useNativeDriver: Platform.OS !== 'web',
          }),
        ]),
      ]),
    ]).start();
  }, []);

  const handleSaveChanges = async () => {
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      showAlert('Validation Error', 'Full Name cannot be empty.');
      return;
    }
    if (!trimmedEmail) {
      showAlert('Validation Error', 'Email Address cannot be empty.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      showAlert('Validation Error', 'Please enter a valid email address.');
      return;
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    if (!normalizedPhone) {
      showAlert(
        'Validation Error',
        'Please enter a valid 10-digit Indian phone number.'
      );
      return;
    }

    const patientId = userData?.patientId;
    const originalEmail = (userData?.email || '').trim().toLowerCase();
    if (!patientId && !originalEmail) {
      showAlert(
        'Session Required',
        'Please log in again before updating your profile.'
      );
      return;
    }

    const payload = {
      full_name: trimmedName,
      mobile_number: normalizedPhone,
      address: trimmedAddress,
    };

    // Backend validate_email rejects the request if the unchanged email is sent.
    if (trimmedEmail !== originalEmail) {
      payload.email = trimmedEmail;
    }

    setIsSubmitting(true);
    try {
      const res = await updatePatientProfile(
        {
          patient_id: patientId,
          email: !patientId ? originalEmail : undefined,
        },
        payload
      );

      if (!res?.success || !res?.patient) {
        showAlert(
          'Update Failed',
          res?.message || 'Unable to update patient details.'
        );
        return;
      }

      updateUserData(mapBackendPatientToUser(res.patient));

      try {
        const session = await loadAuthSession();
        if (session?.rememberMe) {
          await saveAuthSession({
            tokens: session.tokens,
            patient: res.patient,
            rememberMe: true,
          });
        }
      } catch {
        // Ignore storage sync error
      }

      try {
        soundService.playChime();
      } catch (e) { }

      showAlert(
        'Changes Saved',
        'Patient details have been updated successfully.',
        [
          {
            text: 'OK',
            onPress: () => {
              if (navigation?.canGoBack?.()) {
                navigation.goBack();
              }
            },
          },
        ]
      );
    } catch (error) {
      showAlert(
        'Update Failed',
        extractApiErrorMessage(error, 'Unable to update patient details.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangePhoto = () => {
    showAlert('Profile Photo', 'Choose photo source', [
      { text: 'Take Photo', onPress: () => { } },
      { text: 'Choose from Gallery', onPress: () => { } },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const createFieldAnimatedStyle = (animValue) => ({
    opacity: animValue,
    transform: [
      {
        translateY: animValue.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
      {
        scale: animValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0.96, 1],
        }),
      },
    ],
  });

  return (
    <ImageBackground
      source={require('../../assets/images/edit-patient-details-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            <Animated.View
              style={[
                styles.headerSection,
                {
                  opacity: headerFadeAnim,
                  transform: [{ translateY: headerSlideAnim }],
                },
              ]}
            >
              <View style={styles.topNavRow}>
                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={() => navigation.goBack()}
                  activeOpacity={0.75}
                >
                  <Feather name="chevron-left" size={22} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.portalRow}>
                <Text style={styles.portalText}>PATIENT PORTAL</Text>
                <View style={styles.portalLine} />
              </View>

              <Text style={styles.screenTitle}>Edit Patient{'\n'}Details</Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.mainGlassCard,
                {
                  opacity: cardFadeAnim,
                  transform: [
                    { translateY: cardSlideAnim },
                    { scale: cardScaleAnim },
                  ],
                },
              ]}
            >
              <View style={styles.avatarCutoutAccentLeft} />
              <View style={styles.avatarCutoutAccentRight} />

              <Animated.View
                style={[
                  styles.avatarFloatingAnchor,
                  {
                    opacity: avatarFadeAnim,
                    transform: [{ scale: avatarScaleAnim }],
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleChangePhoto}
                  style={styles.avatarOuterGlow}
                >
                  <View style={styles.avatarInnerCircle}>
                    <Ionicons name="person" size={44} color="#0052CC" />
                  </View>
                  <View style={styles.cameraBadge}>
                    <Ionicons name="camera" size={13} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>
              </Animated.View>

              <View style={styles.fieldsList}>
                <Animated.View style={createFieldAnimatedStyle(fieldAnim1)}>
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => nameInputRef.current?.focus()}
                    style={[
                      styles.fieldCard,
                      activeField === 'name' && styles.fieldCardActive,
                    ]}
                  >
                    <View style={styles.fieldIconBadge}>
                      <Ionicons name="person" size={20} color="#0052CC" />
                    </View>
                    <View style={styles.fieldTextCol}>
                      <Text style={styles.fieldLabel}>Full Name</Text>
                      <TextInput
                        ref={nameInputRef}
                        value={name}
                        onChangeText={setName}
                        onFocus={() => setActiveField('name')}
                        onBlur={() => setActiveField(null)}
                        style={styles.fieldValueInput}
                        placeholder="Enter Full Name"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                    <TouchableOpacity
                      style={styles.fieldEditBtn}
                      onPress={() => nameInputRef.current?.focus()}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons
                        name="pencil"
                        size={18}
                        color="#0066FF"
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View style={createFieldAnimatedStyle(fieldAnim2)}>
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => emailInputRef.current?.focus()}
                    style={[
                      styles.fieldCard,
                      activeField === 'email' && styles.fieldCardActive,
                    ]}
                  >
                    <View style={styles.fieldIconBadge}>
                      <Ionicons name="mail" size={20} color="#0052CC" />
                    </View>
                    <View style={styles.fieldTextCol}>
                      <Text style={styles.fieldLabel}>Email Address</Text>
                      <TextInput
                        ref={emailInputRef}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        onFocus={() => setActiveField('email')}
                        onBlur={() => setActiveField(null)}
                        style={styles.fieldValueInput}
                        placeholder="Enter Email Address"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                    <TouchableOpacity
                      style={styles.fieldEditBtn}
                      onPress={() => emailInputRef.current?.focus()}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons
                        name="pencil"
                        size={18}
                        color="#0066FF"
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View style={createFieldAnimatedStyle(fieldAnim3)}>
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => phoneInputRef.current?.focus()}
                    style={[
                      styles.fieldCard,
                      activeField === 'phone' && styles.fieldCardActive,
                    ]}
                  >
                    <View style={styles.fieldIconBadge}>
                      <Ionicons name="call" size={20} color="#0052CC" />
                    </View>
                    <View style={styles.fieldTextCol}>
                      <Text style={styles.fieldLabel}>Phone Number</Text>
                      <TextInput
                        ref={phoneInputRef}
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        onFocus={() => setActiveField('phone')}
                        onBlur={() => setActiveField(null)}
                        style={styles.fieldValueInput}
                        placeholder="Enter Phone Number"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                    <TouchableOpacity
                      style={styles.fieldEditBtn}
                      onPress={() => phoneInputRef.current?.focus()}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons
                        name="pencil"
                        size={18}
                        color="#0066FF"
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View style={createFieldAnimatedStyle(fieldAnim4)}>
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => addressInputRef.current?.focus()}
                    style={[
                      styles.fieldCard,
                      activeField === 'address' && styles.fieldCardActive,
                    ]}
                  >
                    <View style={styles.fieldIconBadge}>
                      <Ionicons
                        name="location-sharp"
                        size={20}
                        color="#0052CC"
                      />
                    </View>
                    <View style={styles.fieldTextCol}>
                      <Text style={styles.fieldLabel}>
                        Residential Address
                      </Text>
                      <TextInput
                        ref={addressInputRef}
                        value={address}
                        onChangeText={setAddress}
                        multiline={true}
                        onFocus={() => setActiveField('address')}
                        onBlur={() => setActiveField(null)}
                        style={[
                          styles.fieldValueInput,
                          styles.fieldValueMultiline,
                        ]}
                        placeholder="Enter Residential Address"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                    <TouchableOpacity
                      style={styles.fieldEditBtn}
                      onPress={() => addressInputRef.current?.focus()}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons
                        name="pencil"
                        size={18}
                        color="#0066FF"
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.bottomButtonWrap,
              {
                opacity: btnFadeAnim,
                transform: [
                  { translateY: btnSlideAnim },
                  { scale: btnScaleAnim },
                ],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.bottomButtonInner}
              onPress={handleSaveChanges}
              activeOpacity={0.88}
              disabled={isSubmitting}
            >
              <LinearGradient
                colors={['#0047AB', '#0052CC', '#0066FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.8 }}
                style={styles.bottomButtonGradient}
              >
                <View style={styles.bottomBtnIconWrap}>
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons name="save-outline" size={20} color="#FFFFFF" />
                  )}
                </View>
                <Text style={styles.bottomBtnText}>
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </Text>
                <View style={styles.bottomBtnChevronWrap}>
                  <Feather name="chevron-right" size={20} color="#FFFFFF" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}