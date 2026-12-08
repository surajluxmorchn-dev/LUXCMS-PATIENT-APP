import {
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { extractApiErrorMessage, registerPatient, showAlert } from '../api';
import styles from './registration.styles';

const BG_IMAGE = require('../../assets/images/registration-bg.png');

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const DOB_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DOB_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOB_YEARS = Array.from(
  { length: new Date().getFullYear() - 1919 },
  (_, idx) => new Date().getFullYear() - idx
);

const FIELD_CONFIG = {
  fullName: {
    title: 'Full Name',
    hint: 'Enter your full legal name',
    placeholder: 'Enter your full name',
    icon: 'person',
    autoCapitalize: 'words',
  },
  dob: {
    title: 'Date of Birth',
    hint: 'Format: DD / MM / YYYY',
    placeholder: 'DD / MM / YYYY',
    icon: 'calendar',
  },
  mobile: {
    title: 'Mobile Number',
    hint: 'Enter your 10-digit mobile number',
    placeholder: 'Enter your number',
    icon: 'call',
    keyboardType: 'number-pad',
    maxLength: 10,
  },
  email: {
    title: 'Email Address',
    hint: 'Enter your active email address',
    placeholder: 'Enter email address',
    icon: 'mail',
    keyboardType: 'email-address',
    autoCapitalize: 'none',
  },
  aadhar: {
    title: 'Aadhar Number',
    hint: 'Enter your 12-digit Aadhar number',
    placeholder: 'Enter 12-digit Aadhar',
    icon: 'card',
    keyboardType: 'number-pad',
    maxLength: 16,
  },
  address: {
    title: 'Address',
    hint: 'Enter your full residential address',
    placeholder: 'Enter your full address',
    icon: 'location',
  },
  emergencyContact: {
    title: 'Emergency Contact Number',
    hint: 'Enter 10-digit emergency contact number',
    placeholder: 'Enter emergency contact number',
    icon: 'people',
    keyboardType: 'number-pad',
    maxLength: 10,
  },
  password: {
    title: 'Password',
    hint: 'Min 8 chars with uppercase, lowercase, number & symbol',
    placeholder: 'Create a Password',
    icon: 'lock-closed',
    isPassword: true,
    autoCapitalize: 'none',
  },
  confirmPassword: {
    title: 'Confirm Password',
    hint: 'Re-enter your password to confirm',
    placeholder: 'Re-enter your password',
    icon: 'lock-closed',
    isPassword: true,
    autoCapitalize: 'none',
  },
};

const normalizeDateToISO = (rawValue = '') => {
  const cleaned = rawValue.trim().replace(/\s+/g, '');
  if (!cleaned) return null;

  let year;
  let month;
  let day;

  const ymdMatch = cleaned.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  const dmyMatch = cleaned.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);

  if (ymdMatch) {
    year = Number(ymdMatch[1]);
    month = Number(ymdMatch[2]);
    day = Number(ymdMatch[3]);
  } else if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else {
    return null;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900) {
    return null;
  }

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day ||
    parsed > new Date()
  ) {
    return null;
  }

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
};

const sanitizeTenDigitPhone = (rawValue = '') => {
  let digits = rawValue.replace(/[^0-9]/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length > 10 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
};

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

const sanitizeName = (value) => value.replace(/[^A-Za-z ]/g, '');
const formatAadhar = (value) => {
  const digits = value.replace(/[^0-9]/g, '').slice(0, 12);
  return [digits.slice(0, 4), digits.slice(4, 8), digits.slice(8)]
    .filter(Boolean)
    .join('  ');
};

const EMAIL_PATTERN =
  /^[A-Za-z][A-Za-z0-9_%+-]*(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
const EMAIL_ERROR_MESSAGE = 'Please enter a valid email address.';
const isValidEmail = (email) =>
  !/\s/.test(email) && EMAIL_PATTERN.test(email);

export default function RegistrationScreen({ navigation }) {
  const [form, setForm] = useState({
    fullName: '',
    dob: '',
    gender: '',
    mobile: '',
    email: '',
    bloodGroup: '',
    aadhar: '',
    address: '',
    emergencyContact: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [showAadharError, setShowAadharError] = useState(false);

  const [picker, setPicker] = useState({
    visible: false,
    title: '',
    options: [],
    onSelect: null,
  });

  const [fieldModal, setFieldModal] = useState({
    visible: false,
    key: null,
    value: '',
    showSecret: false,
  });
  const modalScaleAnim = useRef(new Animated.Value(0.92)).current;

  const [dobModal, setDobModal] = useState({
    visible: false,
    year: 2000,
    month: 0,
    day: null,
    mode: 'days', // 'days' | 'months' | 'years'
  });
  const dobScaleAnim = useRef(new Animated.Value(0.92)).current;

  const headerAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(0)).current;
  const bannerAnim = useRef(new Animated.Value(0)).current;

  const row1Anim = useRef(new Animated.Value(0)).current;
  const row2Anim = useRef(new Animated.Value(0)).current;
  const row3Anim = useRef(new Animated.Value(0)).current;
  const row4Anim = useRef(new Animated.Value(0)).current;
  const row5Anim = useRef(new Animated.Value(0)).current;
  const row6Anim = useRef(new Animated.Value(0)).current;
  const row7Anim = useRef(new Animated.Value(0)).current;
  const row8Anim = useRef(new Animated.Value(0)).current;

  const btnAnim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(0)).current;

  const rowAnims = [
    row1Anim,
    row2Anim,
    row3Anim,
    row4Anim,
    row5Anim,
    row6Anim,
    row7Anim,
    row8Anim,
  ];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 450,
        delay: 60,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(bannerAnim, {
        toValue: 1,
        friction: 6,
        tension: 80,
        delay: 100,
        useNativeDriver: true,
      }),
    ]).start();

    rowAnims.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: 1,
        duration: 420,
        delay: 140 + i * 35,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });

    Animated.parallel([
      Animated.spring(btnAnim, {
        toValue: 1,
        friction: 6,
        tension: 70,
        delay: 460,
        useNativeDriver: true,
      }),
      Animated.timing(footerAnim, {
        toValue: 1,
        duration: 400,
        delay: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const updateField = (key, value) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
    if (key === 'fullName') {
      setForm((prev) => ({ ...prev, [key]: sanitizeName(value) }));
      return;
    }
    if (key === 'mobile' || key === 'emergencyContact') {
      const numeric = sanitizeTenDigitPhone(value);
      setForm((prev) => ({ ...prev, [key]: numeric }));
      return;
    }
    if (key === 'aadhar') {
      setForm((prev) => ({ ...prev, [key]: formatAadhar(value) }));
      return;
    }
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const openFieldModal = (key) => {
    Keyboard.dismiss();
    modalScaleAnim.setValue(0.92);
    setFieldModal({
      visible: true,
      key,
      value: form[key] || '',
      showSecret: false,
    });
    Animated.spring(modalScaleAnim, {
      toValue: 1,
      friction: 7,
      tension: 90,
      useNativeDriver: true,
    }).start();
  };

  const handleFieldModalChange = (val) => {
    if (fieldModal.key === 'fullName') {
      const name = sanitizeName(val);
      setFieldModal((prev) => ({ ...prev, value: name }));
      return;
    }
    if (fieldModal.key === 'mobile' || fieldModal.key === 'emergencyContact') {
      const numeric = sanitizeTenDigitPhone(val);
      setFieldModal((prev) => ({ ...prev, value: numeric }));
      return;
    }
    if (fieldModal.key === 'aadhar') {
      setFieldModal((prev) => ({
        ...prev,
        value: formatAadhar(val),
      }));
      return;
    }
    setFieldModal((prev) => ({ ...prev, value: val }));
  };

  const closeFieldModal = () => {
    Keyboard.dismiss();
    setFieldModal((prev) => ({ ...prev, visible: false }));
  };

  const saveFieldModal = () => {
    if (fieldModal.key === 'mobile' && fieldModal.value.trim()) {
      const valid = normalizeIndianPhone(fieldModal.value);
      if (!valid) {
        showAlert(
          'Invalid Mobile Number',
          'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.'
        );
        return;
      }
    }
    if (fieldModal.key === 'emergencyContact' && fieldModal.value.trim()) {
      const valid = normalizeIndianPhone(fieldModal.value);
      if (!valid) {
        showAlert(
          'Invalid Emergency Contact',
          'Please enter a valid 10-digit emergency contact number starting with 6, 7, 8, or 9.'
        );
        return;
      }
      if (form.mobile && valid === normalizeIndianPhone(form.mobile)) {
        showAlert(
          'Invalid Emergency Contact',
          'Emergency contact number must be different from your mobile number.'
        );
        return;
      }
    }
    if (fieldModal.key) {
      updateField(fieldModal.key, fieldModal.value);
    }
    closeFieldModal();
  };

  const openDobModal = () => {
    Keyboard.dismiss();
    const now = new Date();
    let initYear = 2000;
    let initMonth = 0;
    let initDay = null;
    const iso = normalizeDateToISO(form.dob);
    if (iso) {
      const [y, m, d] = iso.split('-').map(Number);
      initYear = y;
      initMonth = m - 1;
      initDay = d;
    } else if (now.getFullYear() < 2000) {
      initYear = now.getFullYear();
    }
    dobScaleAnim.setValue(0.92);
    setDobModal({
      visible: true,
      year: initYear,
      month: initMonth,
      day: initDay,
      mode: 'days',
    });
    Animated.spring(dobScaleAnim, {
      toValue: 1,
      friction: 7,
      tension: 90,
      useNativeDriver: true,
    }).start();
  };

  const closeDobModal = () => {
    setDobModal((prev) => ({ ...prev, visible: false }));
  };

  const saveDobModal = () => {
    if (dobModal.day) {
      const dd = String(dobModal.day).padStart(2, '0');
      const mm = String(dobModal.month + 1).padStart(2, '0');
      updateField('dob', `${dd} / ${mm} / ${dobModal.year}`);
    }
    closeDobModal();
  };

  const openPicker = (title, options, onSelect) => {
    Keyboard.dismiss();
    setPicker({
      visible: true,
      title,
      options,
      onSelect,
    });
  };

  const handleCreateAccount = async () => {
    if (isSubmitting) return;

    const {
      fullName,
      dob,
      gender,
      mobile,
      email,
      bloodGroup,
      aadhar,
      address,
      emergencyContact,
      password,
      confirmPassword,
    } = form;

    const trimmedName = fullName.trim();
    const normalizedEmail = email.toLowerCase();
    const trimmedAddress = address.trim();
    const trimmedAadhar = aadhar.replace(/\s+/g, '').trim();
    const isAadharValid = /^[0-9]{12}$/.test(trimmedAadhar);
    setShowAadharError(!isAadharValid);

    const missingErrors = {
      fullName: !trimmedName,
      dob: !dob.trim(),
      gender: !gender,
      mobile: !mobile.trim(),
      email: !email,
      bloodGroup: !bloodGroup,
      aadhar: !trimmedAadhar,
      address: !trimmedAddress,
      emergencyContact: !emergencyContact.trim(),
      password: !password,
      confirmPassword: !confirmPassword,
    };

    if (Object.values(missingErrors).some(Boolean)) {
      setFieldErrors(missingErrors);
      showAlert(
        'Required Fields',
        'Please fill in all required fields marked with *.'
      );
      return;
    }

    if (!/^[A-Za-z ]+$/.test(trimmedName)) {
      setFieldErrors({ fullName: true });
      showAlert(
        'Invalid Name',
        'Name must contain only alphabetic characters and spaces.'
      );
      return;
    }

    const formattedDob = normalizeDateToISO(dob);
    if (!formattedDob) {
      setFieldErrors({ dob: true });
      showAlert(
        'Invalid Date of Birth',
        'Please enter a valid past date in DD / MM / YYYY or YYYY-MM-DD format.'
      );
      return;
    }

    const formattedMobile = normalizeIndianPhone(mobile);
    if (!formattedMobile) {
      setFieldErrors({ mobile: true });
      showAlert(
        'Invalid Mobile Number',
        'Please enter a valid 10-digit Indian mobile number.'
      );
      return;
    }

    if (!isAadharValid) {
      setFieldErrors({ aadhar: true });
      showAlert(
        'Invalid Aadhaar Number',
        'Aadhaar number must contain exactly 12 digits.'
      );
      return;
    }

    const formattedEmergency = normalizeIndianPhone(emergencyContact);
    if (!formattedEmergency) {
      setFieldErrors({ emergencyContact: true });
      showAlert(
        'Invalid Emergency Contact',
        'Please enter a valid 10-digit Indian emergency contact number.'
      );
      return;
    }

    if (formattedMobile === formattedEmergency) {
      setFieldErrors({ emergencyContact: true });
      showAlert(
        'Invalid Emergency Contact',
        'Emergency contact number must be different from your mobile number.'
      );
      return;
    }

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      setFieldErrors({ password: true });
      showAlert(
        'Weak Password',
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: true });
      showAlert(
        'Password Mismatch',
        'Password and Confirm Password do not match.'
      );
      return;
    }

    setFieldErrors({});

    setIsSubmitting(true);
    try {
      const regResult = await registerPatient({
        full_name: trimmedName,
        date_of_birth: formattedDob,
        gender,
        mobile_number: formattedMobile,
        email: normalizedEmail,
        blood_group: bloodGroup,
        aadhar_number: trimmedAadhar,
        address: trimmedAddress,
        emergency_contact_number: formattedEmergency,
        password,
        confirm_password: confirmPassword,
      });

      if (!regResult?.success) {
        showAlert(
          'Registration Failed',
          regResult?.message || 'Unable to create account.'
        );
        return;
      }

      const registeredName = regResult.patient?.full_name || trimmedName;
      const registeredId = regResult.patient?.patient_id || '';

      showAlert(
        'Registration Successful',
        `Welcome to LUX Healthcare Hospital, ${registeredName}!\n\nYou can now log in using your registered credentials.`,
        [
          {
            text: 'Continue',
            onPress: () => navigation.navigate('Login'),
          },
        ],
        registeredId
          ? { highlightLabel: 'Your Patient ID', highlightValue: registeredId }
          : undefined
      );
    } catch (error) {
      showAlert(
        'Registration Failed',
        extractApiErrorMessage(error, 'Unable to complete registration. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeConfig = fieldModal.key ? FIELD_CONFIG[fieldModal.key] : null;
  const aadharHasError =
    showAadharError &&
    !/^[0-9]{12}$/.test(form.aadhar.replace(/\s+/g, ''));
  const emailHasError = false;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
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

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.safeArea}>
              <View style={styles.topSection}>
                <Animated.View
                  style={[
                    styles.topNavRow,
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
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => navigation.goBack()}
                    style={styles.circleNavBtn}
                  >
                    <Ionicons name="chevron-back" size={20} color="#0066FF" />
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.titleSection,
                    {
                      opacity: titleAnim,
                      transform: [
                        {
                          translateY: titleAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-12, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <Text style={styles.titleText}>Patient{'\n'}Registration</Text>
                  <Text style={styles.subtitleText}>Your Health Our Priority</Text>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.bannerCard,
                    {
                      opacity: bannerAnim,
                      transform: [
                        {
                          translateY: bannerAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-14, 0],
                          }),
                        },
                        {
                          scale: bannerAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.95, 1],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <View style={styles.bannerAvatarWrap}>
                    <MaterialCommunityIcons
                      name="account-plus"
                      size={22}
                      color="#FFFFFF"
                    />
                  </View>
                  <View style={styles.bannerTextCol}>
                    <Text style={styles.bannerTitle}>
                      Create your account to book
                    </Text>
                    <Text style={styles.bannerSub}>
                      appointments and manage your health
                    </Text>
                  </View>
                </Animated.View>
              </View>

              <View style={styles.formSection}>
                <Animated.View
                  style={{
                    opacity: row1Anim,
                    transform: [
                      {
                        translateY: row1Anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [14, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFieldModal('fullName')}
                    style={[styles.fullInputCard, fieldErrors.fullName && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="person" size={18} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Full Name <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.fullName
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.fullName || 'Enter your full name'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.formRowSplit,
                    {
                      opacity: row2Anim,
                      transform: [
                        {
                          translateY: row2Anim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [14, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={openDobModal}
                    style={[styles.halfInputCard, fieldErrors.dob && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="calendar" size={17} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Date of Birth <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.dob
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.dob || 'DD / MM / YYYY'}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() =>
                      openPicker('Select Gender', GENDER_OPTIONS, (val) =>
                        updateField('gender', val)
                      )
                    }
                    style={[styles.halfInputCard, fieldErrors.gender && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons
                        name="male-female"
                        size={18}
                        color="#0066FF"
                      />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Gender <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.gender
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.gender || 'Select Gender'}
                      </Text>
                    </View>
                    <View style={styles.rightIconWrap}>
                      <Ionicons
                        name="chevron-down"
                        size={16}
                        color="#0066FF"
                      />
                    </View>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.formRowSplit,
                    {
                      opacity: row3Anim,
                      transform: [
                        {
                          translateY: row3Anim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [14, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFieldModal('mobile')}
                    style={[styles.halfInputCard, fieldErrors.mobile && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="call" size={17} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Mobile Number <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.mobile
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.mobile || 'Enter your number'}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFieldModal('email')}
                    style={[styles.halfInputCard, fieldErrors.email && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="mail" size={17} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Email Address <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.email
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.email || 'Enter email address'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.formRowSplit,
                    {
                      opacity: row4Anim,
                      transform: [
                        {
                          translateY: row4Anim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [14, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() =>
                      openPicker('Select Blood Group', BLOOD_GROUPS, (val) =>
                        updateField('bloodGroup', val)
                      )
                    }
                    style={[styles.halfInputCard, fieldErrors.bloodGroup && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="water" size={18} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Blood Group <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.bloodGroup
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.bloodGroup || 'Select Blood Group'}
                      </Text>
                    </View>
                    <View style={styles.rightIconWrap}>
                      <Ionicons
                        name="chevron-down"
                        size={16}
                        color="#0066FF"
                      />
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFieldModal('aadhar')}
                    style={[
                      styles.halfInputCard,
                      (aadharHasError || fieldErrors.aadhar) && styles.inputCardError,
                    ]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="card" size={17} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Aadhar Number <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.aadhar
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.aadhar || 'Enter 12-digit Aadhar'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={{
                    opacity: row5Anim,
                    transform: [
                      {
                        translateY: row5Anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [14, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFieldModal('address')}
                    style={[styles.fullInputCard, fieldErrors.address && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="location" size={18} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Address <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.address
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.address || 'Enter your full Address'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={{
                    opacity: row6Anim,
                    transform: [
                      {
                        translateY: row6Anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [14, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFieldModal('emergencyContact')}
                    style={[styles.fullInputCard, fieldErrors.emergencyContact && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="people" size={18} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Emergency Contact Number{' '}
                        <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.emergencyContact
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.emergencyContact || 'Enter emergency contact number'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={{
                    opacity: row7Anim,
                    transform: [
                      {
                        translateY: row7Anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [14, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFieldModal('password')}
                    style={[styles.fullInputCard, fieldErrors.password && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="lock-closed" size={17} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Password <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.password
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.password
                          ? showPassword
                            ? form.password
                            : '•'.repeat(form.password.length)
                          : 'Create a Password'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.rightIconWrap}
                    >
                      <Ionicons
                        name={showPassword ? 'eye-outline' : 'eye-off'}
                        size={19}
                        color="#0066FF"
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={{
                    opacity: row8Anim,
                    transform: [
                      {
                        translateY: row8Anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [14, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openFieldModal('confirmPassword')}
                    style={[styles.fullInputCard, fieldErrors.confirmPassword && styles.inputCardError]}
                  >
                    <View style={styles.cardIconWrap}>
                      <Ionicons name="lock-closed" size={17} color="#0066FF" />
                    </View>
                    <View style={styles.cardContentWrap}>
                      <Text style={styles.inputLabel}>
                        Confirm Password <Text style={styles.requiredStar}>*</Text>
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={
                          form.confirmPassword
                            ? styles.dropdownValueText
                            : styles.dropdownPlaceholderText
                        }
                      >
                        {form.confirmPassword
                          ? showConfirm
                            ? form.confirmPassword
                            : '•'.repeat(form.confirmPassword.length)
                          : 'Re-enter your password'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setShowConfirm(!showConfirm)}
                      style={styles.rightIconWrap}
                    >
                      <Ionicons
                        name={showConfirm ? 'eye-outline' : 'eye-off'}
                        size={19}
                        color="#0066FF"
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </Animated.View>
              </View>

              <View style={styles.bottomSection}>
                <Animated.View
                  style={[
                    styles.createBtnTouch,
                    {
                      opacity: btnAnim,
                      transform: [
                        {
                          translateY: btnAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [18, 0],
                          }),
                        },
                        {
                          scale: btnAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.94, 1],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={handleCreateAccount}
                    disabled={isSubmitting}
                  >
                    <LinearGradient
                      colors={['#0B4BD6', '#0066FF', '#2563EB']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.createBtnGrad}
                    >
                      <View style={styles.createBtnCenter}>
                        <View style={styles.createBtnIconWrap}>
                          {isSubmitting ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <MaterialCommunityIcons
                              name="account-plus"
                              size={21}
                              color="#FFFFFF"
                            />
                          )}
                        </View>
                        <Text style={styles.createBtnText}>
                          {isSubmitting ? 'Creating Account...' : 'Create Account'}
                        </Text>
                      </View>

                      <View style={styles.createBtnArrowBadge}>
                        <Ionicons
                          name="arrow-forward"
                          size={17}
                          color="#FFFFFF"
                        />
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View
                  style={[
                    styles.footerRow,
                    {
                      opacity: footerAnim,
                    },
                  ]}
                >
                  <Text style={styles.footerText}>
                    Already have an account?{' '}
                  </Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.loginLinkText}>Login</Text>
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <Modal
          visible={fieldModal.visible}
          transparent
          animationType="fade"
          onRequestClose={closeFieldModal}
        >
          <Pressable
            style={styles.inputModalOverlay}
            onPress={closeFieldModal}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.inputModalAvoid}
            >
              <Pressable style={styles.inputModalPressableWrap} onPress={() => { }}>
                <Animated.View
                  style={[
                    styles.inputModalCard,
                    { transform: [{ scale: modalScaleAnim }] },
                  ]}
                >
                  {activeConfig && (
                    <>
                      <View style={styles.inputModalHeader}>
                        <View style={styles.inputModalIconBadge}>
                          <Ionicons
                            name={activeConfig.icon}
                            size={19}
                            color="#0066FF"
                          />
                        </View>
                        <View style={styles.inputModalTitleCol}>
                          <Text style={styles.inputModalTitle}>
                            {activeConfig.title}
                          </Text>
                          <Text
                            style={[
                              styles.inputModalHint,
                              emailHasError && { color: '#DC2626' },
                            ]}
                          >
                            {emailHasError
                              ? EMAIL_ERROR_MESSAGE
                              : activeConfig.hint}
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={closeFieldModal}
                          style={styles.inputModalCloseBtn}
                        >
                          <Ionicons name="close" size={18} color="#475569" />
                        </TouchableOpacity>
                      </View>

                      <View style={styles.inputModalFieldBox}>
                        <TextInput
                          style={styles.inputModalTextInput}
                          placeholder={activeConfig.placeholder}
                          placeholderTextColor="#94A3B8"
                          value={fieldModal.value}
                          onChangeText={handleFieldModalChange}
                          autoFocus
                          keyboardType={activeConfig.keyboardType || 'default'}
                          maxLength={activeConfig.maxLength}
                          autoCapitalize={
                            activeConfig.autoCapitalize || 'sentences'
                          }
                          secureTextEntry={
                            Boolean(activeConfig.isPassword) &&
                            !fieldModal.showSecret
                          }
                          returnKeyType="done"
                          onSubmitEditing={saveFieldModal}
                        />
                        {activeConfig.isPassword && (
                          <TouchableOpacity
                            onPress={() =>
                              setFieldModal((prev) => ({
                                ...prev,
                                showSecret: !prev.showSecret,
                              }))
                            }
                            style={styles.rightIconWrap}
                          >
                            <Ionicons
                              name={
                                fieldModal.showSecret
                                  ? 'eye-outline'
                                  : 'eye-off'
                              }
                              size={19}
                              color="#0066FF"
                            />
                          </TouchableOpacity>
                        )}
                      </View>

                      <View style={styles.inputModalActions}>
                        <TouchableOpacity
                          onPress={closeFieldModal}
                          style={styles.inputModalCancelBtn}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.inputModalCancelText}>
                            Cancel
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={saveFieldModal}
                          style={styles.inputModalSaveWrap}
                          activeOpacity={0.85}
                        >
                          <LinearGradient
                            colors={['#0B4BD6', '#0066FF']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.inputModalSaveGrad}
                          >
                            <Text style={styles.inputModalSaveText}>Done</Text>
                            <Ionicons
                              name="checkmark"
                              size={16}
                              color="#FFFFFF"
                            />
                          </LinearGradient>
                        </TouchableOpacity>
                      </View>
                    </>
                  )}
                </Animated.View>
              </Pressable>
            </KeyboardAvoidingView>
          </Pressable>
        </Modal>

        <Modal
          visible={dobModal.visible}
          transparent
          animationType="fade"
          onRequestClose={closeDobModal}
        >
          <Pressable style={styles.inputModalOverlay} onPress={closeDobModal}>
            <Pressable style={styles.inputModalPressableWrap} onPress={() => { }}>
              <Animated.View
                style={[
                  styles.inputModalCard,
                  { transform: [{ scale: dobScaleAnim }] },
                ]}
              >
                <View style={styles.inputModalHeader}>
                  <View style={styles.inputModalIconBadge}>
                    <Ionicons name="calendar" size={19} color="#0066FF" />
                  </View>
                  <View style={styles.inputModalTitleCol}>
                    <Text style={styles.inputModalTitle}>Date of Birth</Text>
                    <Text style={styles.inputModalHint}>
                      {dobModal.mode === 'years'
                        ? 'Select birth year'
                        : dobModal.mode === 'months'
                          ? 'Select birth month'
                          : 'Choose month, year and date'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={closeDobModal}
                    style={styles.inputModalCloseBtn}
                  >
                    <Ionicons name="close" size={18} color="#475569" />
                  </TouchableOpacity>
                </View>

                <View style={styles.dobPreviewBar}>
                  <Text style={styles.dobPreviewLabel}>Selected Date</Text>
                  <Text style={styles.dobPreviewValue}>
                    {dobModal.day
                      ? `${String(dobModal.day).padStart(2, '0')} / ${String(
                        dobModal.month + 1
                      ).padStart(2, '0')} / ${dobModal.year}`
                      : 'DD / MM / YYYY'}
                  </Text>
                </View>

                <View style={styles.dobNavRow}>
                  <TouchableOpacity
                    onPress={() =>
                      setDobModal((prev) => {
                        if (prev.month === 0) {
                          return {
                            ...prev,
                            month: 11,
                            year: Math.max(1920, prev.year - 1),
                            day: null,
                            mode: 'days',
                          };
                        }
                        return {
                          ...prev,
                          month: prev.month - 1,
                          day: null,
                          mode: 'days',
                        };
                      })
                    }
                    style={styles.dobNavBtn}
                  >
                    <Ionicons name="chevron-back" size={18} color="#0A2540" />
                  </TouchableOpacity>

                  <View style={styles.dobPillsCenter}>
                    <TouchableOpacity
                      onPress={() =>
                        setDobModal((prev) => ({
                          ...prev,
                          mode: prev.mode === 'months' ? 'days' : 'months',
                        }))
                      }
                      style={[
                        styles.dobMonthYearBtn,
                        dobModal.mode === 'months' &&
                        styles.dobMonthYearBtnActive,
                      ]}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.dobMonthYearText,
                          dobModal.mode === 'months' &&
                          styles.dobMonthYearTextActive,
                        ]}
                      >
                        {DOB_MONTHS[dobModal.month].slice(0, 3)}
                      </Text>
                      <Ionicons
                        name={
                          dobModal.mode === 'months'
                            ? 'chevron-up'
                            : 'chevron-down'
                        }
                        size={14}
                        color={
                          dobModal.mode === 'months' ? '#FFFFFF' : '#0066FF'
                        }
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        setDobModal((prev) => ({
                          ...prev,
                          mode: prev.mode === 'years' ? 'days' : 'years',
                        }))
                      }
                      style={[
                        styles.dobMonthYearBtn,
                        dobModal.mode === 'years' &&
                        styles.dobMonthYearBtnActive,
                      ]}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.dobMonthYearText,
                          dobModal.mode === 'years' &&
                          styles.dobMonthYearTextActive,
                        ]}
                      >
                        {dobModal.year}
                      </Text>
                      <Ionicons
                        name={
                          dobModal.mode === 'years'
                            ? 'chevron-up'
                            : 'chevron-down'
                        }
                        size={14}
                        color={
                          dobModal.mode === 'years' ? '#FFFFFF' : '#0066FF'
                        }
                      />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={() =>
                      setDobModal((prev) => {
                        const maxYear = new Date().getFullYear();
                        if (prev.month === 11) {
                          if (prev.year >= maxYear) return prev;
                          return {
                            ...prev,
                            month: 0,
                            year: prev.year + 1,
                            day: null,
                            mode: 'days',
                          };
                        }
                        return {
                          ...prev,
                          month: prev.month + 1,
                          day: null,
                          mode: 'days',
                        };
                      })
                    }
                    style={styles.dobNavBtn}
                  >
                    <Ionicons name="chevron-forward" size={18} color="#0A2540" />
                  </TouchableOpacity>
                </View>

                {dobModal.mode === 'years' ? (
                  <ScrollView
                    style={styles.dobYearScroll}
                    showsVerticalScrollIndicator={false}
                  >
                    <View style={styles.dobYearGrid}>
                      {DOB_YEARS.map((yr) => {
                        const isSelected = dobModal.year === yr;
                        return (
                          <TouchableOpacity
                            key={yr}
                            style={[
                              styles.dobYearPill,
                              isSelected && styles.dobYearPillSelected,
                            ]}
                            onPress={() =>
                              setDobModal((prev) => ({
                                ...prev,
                                year: yr,
                                day: null,
                                mode: 'days',
                              }))
                            }
                          >
                            <Text
                              style={[
                                styles.dobYearText,
                                isSelected && styles.dobYearTextSelected,
                              ]}
                            >
                              {yr}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </ScrollView>
                ) : dobModal.mode === 'months' ? (
                  <View style={styles.dobMonthGrid}>
                    {DOB_MONTHS.map((mName, mIdx) => {
                      const isSelected = dobModal.month === mIdx;
                      return (
                        <TouchableOpacity
                          key={mName}
                          style={[
                            styles.dobMonthPill,
                            isSelected && styles.dobYearPillSelected,
                          ]}
                          onPress={() =>
                            setDobModal((prev) => ({
                              ...prev,
                              month: mIdx,
                              day: null,
                              mode: 'days',
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.dobYearText,
                              isSelected && styles.dobYearTextSelected,
                            ]}
                          >
                            {mName.slice(0, 3)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : (
                  <>
                    <View style={styles.dobWeekdaysRow}>
                      {DOB_WEEKDAYS.map((wd) => (
                        <View key={wd} style={styles.dobWeekdayCell}>
                          <Text style={styles.dobWeekdayText}>{wd}</Text>
                        </View>
                      ))}
                    </View>

                    <View style={styles.dobCalendarBody}>
                      {(() => {
                        const firstDay = new Date(
                          dobModal.year,
                          dobModal.month,
                          1
                        ).getDay();
                        const daysInMonth = new Date(
                          dobModal.year,
                          dobModal.month + 1,
                          0
                        ).getDate();
                        const today = new Date();
                        today.setHours(23, 59, 59, 999);

                        const allCells = [];
                        for (let i = 0; i < firstDay; i += 1) {
                          allCells.push(null);
                        }
                        for (let d = 1; d <= daysInMonth; d += 1) {
                          allCells.push(d);
                        }
                        while (allCells.length % 7 !== 0) {
                          allCells.push(null);
                        }

                        const rows = [];
                        for (let r = 0; r < allCells.length; r += 7) {
                          const week = allCells.slice(r, r + 7);
                          rows.push(
                            <View key={`week-${r}`} style={styles.dobWeekRow}>
                              {week.map((d, cIdx) => {
                                if (!d) {
                                  return (
                                    <View
                                      key={`empty-${r}-${cIdx}`}
                                      style={styles.dobDayCell}
                                    />
                                  );
                                }
                                const cellDate = new Date(
                                  dobModal.year,
                                  dobModal.month,
                                  d
                                );
                                const isFuture = cellDate > today;
                                const isSelected = dobModal.day === d;
                                return (
                                  <View
                                    key={`day-${d}`}
                                    style={styles.dobDayCell}
                                  >
                                    <TouchableOpacity
                                      disabled={isFuture}
                                      onPress={() =>
                                        setDobModal((prev) => ({
                                          ...prev,
                                          day: d,
                                        }))
                                      }
                                      style={[
                                        styles.dobDayBtn,
                                        isSelected && styles.dobDayBtnSelected,
                                      ]}
                                    >
                                      <Text
                                        style={[
                                          styles.dobDayText,
                                          isSelected &&
                                          styles.dobDayTextSelected,
                                          isFuture && styles.dobDayTextDisabled,
                                        ]}
                                      >
                                        {d}
                                      </Text>
                                    </TouchableOpacity>
                                  </View>
                                );
                              })}
                            </View>
                          );
                        }
                        return rows;
                      })()}
                    </View>
                  </>
                )}

                <View style={styles.inputModalActions}>
                  <TouchableOpacity
                    onPress={closeDobModal}
                    style={styles.inputModalCancelBtn}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.inputModalCancelText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={saveDobModal}
                    disabled={!dobModal.day}
                    style={[
                      styles.inputModalSaveWrap,
                      !dobModal.day && { opacity: 0.5 },
                    ]}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={['#0B4BD6', '#0066FF']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.inputModalSaveGrad}
                    >
                      <Text style={styles.inputModalSaveText}>Done</Text>
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </Pressable>
          </Pressable>
        </Modal>

        <Modal
          visible={picker.visible}
          transparent
          animationType="fade"
          onRequestClose={() =>
            setPicker((prev) => ({ ...prev, visible: false }))
          }
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() =>
              setPicker((prev) => ({ ...prev, visible: false }))
            }
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{picker.title}</Text>
              {picker.options.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={styles.modalItem}
                  onPress={() => {
                    picker.onSelect && picker.onSelect(item);
                    setPicker((prev) => ({ ...prev, visible: false }));
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Pressable>
        </Modal>
      </ImageBackground>
    </TouchableWithoutFeedback>
  );
}
