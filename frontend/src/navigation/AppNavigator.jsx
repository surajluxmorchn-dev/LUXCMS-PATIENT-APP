import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Keyboard, Platform, StyleSheet, View } from 'react-native';

import HomeScreen from '../components/Home screen/home screen';
import LoginScreen from '../components/login/login';
import ForgotPasswordScreen from '../components/forgot password/forgot password';
import OtpScreen from '../components/otp screen/otp screen';
import NewPasswordScreen from '../components/new password/new password';
import PasswordSuccessScreen from '../components/password success/password success';
import RegistrationScreen from '../components/registration/registration';
import ProfileScreen from '../components/profile/profile';
import DashboardScreen from '../components/dashboard/dashboard';
import BookAppointmentHomeScreen from '../components/book appointment - home/book appointment - home';
import HealthIssueSelectionScreen from '../components/health issue selection/health issue selection';
import DepartmentSelectionScreen from '../components/department selection/department selection';
import DoctorSelectionScreen from '../components/doctor selection/doctor selection';
import DoctorProfileScreen from '../components/doctor profile/doctor profile';
import AppointmentDateScreen from '../components/appointment date/appointment date';
import TimeSlotScreen from '../components/time slot/time slot';
import AppointmentDetailsBeforeConfirmationScreen from '../components/appointment details - before confirmation/appointment details - before confirmation';
import ReviewAppointmentScreen from '../components/review appointment/review appointment';
import PaymentDetailsScreen from '../components/payment details/payment details';
import PaymentSuccessScreen from '../components/payment success/payment success';
import PaymentConfirmScreen from '../components/payment confirm/payment confirm';
import UpcomingAppointmentScreen from '../components/upcoming appointment/upcoming appointment';
import AppointmentDetailsAfterConfirmationScreen from '../components/appointment details - after confirmation/appointment details - after confirmation';
import RescheduleAppointmentScreen from '../components/reschedule appointment/reschedule appointment';
import CancelAppointmentScreen from '../components/cancel appointment/cancel appointment';
import EditPatientDetailsScreen from '../components/edit patient details/edit patient details';
import PrescriptionScreen from '../components/prescription/prescription';
import QueueStatusScreen from '../components/queue status/queue status';
import QueueDetailsScreen from '../components/queue details/queue details';
import ReviewScreen from '../components/review/review';
import ClinicalDetailsScreen from '../components/clinical details/clinical details';
import PrescribedMedicinesScreen from '../components/prescribed medicines/prescribed medicines';
import MedicalRecordsScreen from '../components/medical records/medical records';
import LabReportsScreen from '../components/lab reports/lab reports';
import MedicalHistoryScreen from '../components/medical history/medical history';
import MedicinePaymentScreen from '../components/medicine payment/medicine payment';
import MedicinePaymentSuccessScreen from '../components/medicine payment success/medicine payment success';
import FeedbackThankYouScreen from '../components/feedback thank you/feedback thank you';
import FollowUpScreen from '../components/follow up/follow up';
import OrderTrackingScreen from '../components/order tracking/order tracking';
import PrescriptionRefillScreen from '../components/prescription refill/prescription refill';
import BottomNav from './BottomNav';
import { StyledAlertHost } from '../components/api/alertHelper';

const Stack = createNativeStackNavigator();

const AUTH_ROUTES = [
  'home screen', 'Home', 'HomeScreen',
  'login', 'Login', 'LoginScreen',
  'forgot password', 'ForgotPassword', 'ForgotPasswordScreen',
  'otp screen', 'Otp', 'OtpScreen', 'OtpVerification',
  'new password', 'NewPassword', 'NewPasswordScreen', 'CreateNewPassword',
  'password success', 'PasswordSuccess', 'PasswordSuccessScreen',
  'registration', 'Registration', 'RegistrationScreen', 'PatientRegistration',
];

const getActiveTab = (routeName, routeParams = {}) => {
  if (!routeName) return 'Home';
  const name = routeName.toLowerCase();
  if (name.includes('doctor')) return 'Home';
  if ((name.includes('profile') || name.includes('patient details')) && !name.includes('doctor')) return 'Profile';
  if (
    name.includes('upcoming') ||
    name === 'myappointments' ||
    name.includes('reschedule') ||
    name.includes('cancel') ||
    name.includes('after confirmation') ||
    name.includes('afterconfirmation')
  ) {
    return 'Appointments';
  }
  if (
    name.includes('payment') &&
    !name.includes('medicine') &&
    !name.includes('success') &&
    !name.includes('confirm') &&
    !routeParams?.doctor &&
    !routeParams?.appointmentId
  ) {
    return 'Payments';
  }
  return 'Home';
};

export default function AppNavigator() {
  const navigationRef = useNavigationContainerRef();
  const [currentRoute, setCurrentRoute] = useState('home screen');
  const [currentRouteParams, setCurrentRouteParams] = useState({});
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setIsKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setIsKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const updateCurrentRoute = () => {
    const route = navigationRef.getCurrentRoute();
    if (route?.name) {
      setCurrentRoute(route.name);
      setCurrentRouteParams(route.params || {});
    }
  };

  const isAuthRoute = AUTH_ROUTES.includes(currentRoute);
  const showBottomNav = !isAuthRoute && !isKeyboardVisible;
  const activeTab = getActiveTab(currentRoute, currentRouteParams);

  return (
    <View style={styles.rootContainer}>
      <NavigationContainer
        ref={navigationRef}
        onReady={updateCurrentRoute}
        onStateChange={updateCurrentRoute}
      >
        <Stack.Navigator
          initialRouteName="home screen"
          screenOptions={{
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: '#EAF3FE' },
            headerShown: false,
          }}
        >
          <Stack.Screen name="home screen" component={HomeScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="HomeScreen" component={HomeScreen} />

          <Stack.Screen name="login" component={LoginScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="LoginScreen" component={LoginScreen} />

          <Stack.Screen name="forgot password" component={ForgotPasswordScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ForgotPasswordScreen" component={ForgotPasswordScreen} />

          <Stack.Screen name="otp screen" component={OtpScreen} />
          <Stack.Screen name="Otp" component={OtpScreen} />
          <Stack.Screen name="OtpScreen" component={OtpScreen} />
          <Stack.Screen name="OtpVerification" component={OtpScreen} />

          <Stack.Screen name="new password" component={NewPasswordScreen} />
          <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
          <Stack.Screen name="NewPasswordScreen" component={NewPasswordScreen} />
          <Stack.Screen name="CreateNewPassword" component={NewPasswordScreen} />

          <Stack.Screen name="password success" component={PasswordSuccessScreen} />
          <Stack.Screen name="PasswordSuccess" component={PasswordSuccessScreen} />
          <Stack.Screen name="PasswordSuccessScreen" component={PasswordSuccessScreen} />

          <Stack.Screen name="registration" component={RegistrationScreen} />
          <Stack.Screen name="Registration" component={RegistrationScreen} />
          <Stack.Screen name="RegistrationScreen" component={RegistrationScreen} />
          <Stack.Screen name="PatientRegistration" component={RegistrationScreen} />

          <Stack.Screen name="MainTabs" component={DashboardScreen} />

          <Stack.Screen name="profile" component={ProfileScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
          <Stack.Screen name="PatientProfile" component={ProfileScreen} />

          <Stack.Screen name="dashboard" component={DashboardScreen} />
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="DashboardScreen" component={DashboardScreen} />
          <Stack.Screen name="PatientHome" component={DashboardScreen} />

          <Stack.Screen name="book appointment - home" component={BookAppointmentHomeScreen} options={{ animation: 'fade' }} />
          <Stack.Screen name="BookAppointmentHome" component={BookAppointmentHomeScreen} options={{ animation: 'fade' }} />
          <Stack.Screen name="BookAppointmentHomeScreen" component={BookAppointmentHomeScreen} options={{ animation: 'fade' }} />
          <Stack.Screen name="HospitalDetail" component={BookAppointmentHomeScreen} options={{ animation: 'fade' }} />

          <Stack.Screen name="health issue selection" component={HealthIssueSelectionScreen} />
          <Stack.Screen name="HealthIssueSelection" component={HealthIssueSelectionScreen} />
          <Stack.Screen name="HealthIssueSelectionScreen" component={HealthIssueSelectionScreen} />
          <Stack.Screen name="SelectHealthIssue" component={HealthIssueSelectionScreen} />

          <Stack.Screen name="department selection" component={DepartmentSelectionScreen} />
          <Stack.Screen name="DepartmentSelection" component={DepartmentSelectionScreen} />
          <Stack.Screen name="DepartmentSelectionScreen" component={DepartmentSelectionScreen} />
          <Stack.Screen name="SelectDepartment" component={DepartmentSelectionScreen} />

          <Stack.Screen name="doctor selection" component={DoctorSelectionScreen} />
          <Stack.Screen name="DoctorSelection" component={DoctorSelectionScreen} />
          <Stack.Screen name="DoctorSelectionScreen" component={DoctorSelectionScreen} />
          <Stack.Screen name="SelectDoctor" component={DoctorSelectionScreen} />

          <Stack.Screen name="doctor profile" component={DoctorProfileScreen} />
          <Stack.Screen name="DoctorProfile" component={DoctorProfileScreen} />
          <Stack.Screen name="DoctorProfileScreen" component={DoctorProfileScreen} />

          <Stack.Screen name="appointment date" component={AppointmentDateScreen} />
          <Stack.Screen name="AppointmentDate" component={AppointmentDateScreen} />
          <Stack.Screen name="AppointmentDateScreen" component={AppointmentDateScreen} />
          <Stack.Screen name="SelectAppointmentDate" component={AppointmentDateScreen} />

          <Stack.Screen name="time slot" component={TimeSlotScreen} />
          <Stack.Screen name="TimeSlot" component={TimeSlotScreen} />
          <Stack.Screen name="TimeSlotScreen" component={TimeSlotScreen} />
          <Stack.Screen name="SelectTimeSlot" component={TimeSlotScreen} />

          <Stack.Screen
            name="appointment details - before confirmation"
            component={AppointmentDetailsBeforeConfirmationScreen}
          />
          <Stack.Screen
            name="AppointmentDetailsBeforeConfirmation"
            component={AppointmentDetailsBeforeConfirmationScreen}
          />
          <Stack.Screen
            name="AppointmentDetailsBeforeConfirmationScreen"
            component={AppointmentDetailsBeforeConfirmationScreen}
          />
          <Stack.Screen
            name="AppointmentDetails"
            component={AppointmentDetailsBeforeConfirmationScreen}
          />

          <Stack.Screen name="review appointment" component={ReviewAppointmentScreen} />
          <Stack.Screen name="ReviewAppointment" component={ReviewAppointmentScreen} />
          <Stack.Screen name="ReviewAppointmentScreen" component={ReviewAppointmentScreen} />

          <Stack.Screen name="payment details" component={PaymentDetailsScreen} />
          <Stack.Screen name="PaymentDetails" component={PaymentDetailsScreen} />
          <Stack.Screen name="PaymentDetailsScreen" component={PaymentDetailsScreen} />
          <Stack.Screen name="MakePayment" component={PaymentDetailsScreen} />

          <Stack.Screen name="payment success" component={PaymentSuccessScreen} />
          <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
          <Stack.Screen name="PaymentSuccessScreen" component={PaymentSuccessScreen} />

          <Stack.Screen name="payment confirm" component={PaymentConfirmScreen} />
          <Stack.Screen name="PaymentConfirm" component={PaymentConfirmScreen} />
          <Stack.Screen name="PaymentConfirmScreen" component={PaymentConfirmScreen} />
          <Stack.Screen name="AppointmentConfirmation" component={PaymentConfirmScreen} />

          <Stack.Screen
            name="upcoming appointment"
            component={UpcomingAppointmentScreen}
          />
          <Stack.Screen
            name="UpcomingAppointment"
            component={UpcomingAppointmentScreen}
          />
          <Stack.Screen
            name="UpcomingAppointmentScreen"
            component={UpcomingAppointmentScreen}
          />
          <Stack.Screen
            name="MyAppointments"
            component={UpcomingAppointmentScreen}
          />

          <Stack.Screen
            name="appointment details - after confirmation"
            component={AppointmentDetailsAfterConfirmationScreen}
          />
          <Stack.Screen
            name="AppointmentDetailsAfterConfirmation"
            component={AppointmentDetailsAfterConfirmationScreen}
          />
          <Stack.Screen
            name="AppointmentDetailsAfterConfirmationScreen"
            component={AppointmentDetailsAfterConfirmationScreen}
          />

          <Stack.Screen name="reschedule appointment" component={RescheduleAppointmentScreen} />
          <Stack.Screen name="RescheduleAppointment" component={RescheduleAppointmentScreen} />
          <Stack.Screen name="RescheduleAppointmentScreen" component={RescheduleAppointmentScreen} />

          <Stack.Screen name="cancel appointment" component={CancelAppointmentScreen} />
          <Stack.Screen name="CancelAppointment" component={CancelAppointmentScreen} />
          <Stack.Screen name="CancelAppointmentScreen" component={CancelAppointmentScreen} />

          <Stack.Screen name="edit patient details" component={EditPatientDetailsScreen} />
          <Stack.Screen name="EditPatientDetails" component={EditPatientDetailsScreen} />
          <Stack.Screen name="EditPatientDetailsScreen" component={EditPatientDetailsScreen} />
          <Stack.Screen name="edit profile" component={EditPatientDetailsScreen} />
          <Stack.Screen name="EditProfile" component={EditPatientDetailsScreen} />

          <Stack.Screen name="prescription" component={PrescriptionScreen} />
          <Stack.Screen name="Prescription" component={PrescriptionScreen} />
          <Stack.Screen name="PrescriptionScreen" component={PrescriptionScreen} />

          <Stack.Screen name="queue status" component={QueueStatusScreen} />
          <Stack.Screen name="QueueStatus" component={QueueStatusScreen} />
          <Stack.Screen name="QueueStatusScreen" component={QueueStatusScreen} />
          <Stack.Screen name="live queue status" component={QueueStatusScreen} />
          <Stack.Screen name="LiveQueueStatus" component={QueueStatusScreen} />

          <Stack.Screen name="queue details" component={QueueDetailsScreen} />
          <Stack.Screen name="QueueDetails" component={QueueDetailsScreen} />
          <Stack.Screen name="QueueDetailsScreen" component={QueueDetailsScreen} />

          <Stack.Screen name="ReviewScreen" component={ReviewScreen} />
          <Stack.Screen name="Review" component={ReviewScreen} />
          <Stack.Screen name="review" component={ReviewScreen} />
          <Stack.Screen name="PatientReview" component={ReviewScreen} />

          <Stack.Screen name="clinical details" component={ClinicalDetailsScreen} />
          <Stack.Screen name="ClinicalDetails" component={ClinicalDetailsScreen} />
          <Stack.Screen name="ClinicalDetailsScreen" component={ClinicalDetailsScreen} />
          <Stack.Screen name="PrescribedMedicines" component={PrescribedMedicinesScreen} />
          <Stack.Screen name="PrescribedMedicinesScreen" component={PrescribedMedicinesScreen} />
          <Stack.Screen name="prescribed medicines" component={PrescribedMedicinesScreen} />
          <Stack.Screen name="MedicalRecords" component={MedicalRecordsScreen} />
          <Stack.Screen name="MedicalRecordsScreen" component={MedicalRecordsScreen} />
          <Stack.Screen name="medical records" component={MedicalRecordsScreen} />
          <Stack.Screen name="LabReports" component={LabReportsScreen} />
          <Stack.Screen name="LabReportsScreen" component={LabReportsScreen} />
          <Stack.Screen name="lab reports" component={LabReportsScreen} />
          <Stack.Screen name="MedicalHistory" component={MedicalHistoryScreen} />
          <Stack.Screen name="MedicalHistoryScreen" component={MedicalHistoryScreen} />
          <Stack.Screen name="medical history" component={MedicalHistoryScreen} />
          <Stack.Screen name="MedicinePayment" component={MedicinePaymentScreen} />
          <Stack.Screen name="MedicinePaymentScreen" component={MedicinePaymentScreen} />
          <Stack.Screen name="medicine payment" component={MedicinePaymentScreen} />
          <Stack.Screen name="MedicinePaymentSuccess" component={MedicinePaymentSuccessScreen} />
          <Stack.Screen name="MedicinePaymentSuccessScreen" component={MedicinePaymentSuccessScreen} />
          <Stack.Screen name="medicine payment success" component={MedicinePaymentSuccessScreen} />
          <Stack.Screen name="FeedbackThankYou" component={FeedbackThankYouScreen} />
          <Stack.Screen name="FeedbackThankYouScreen" component={FeedbackThankYouScreen} />
          <Stack.Screen name="feedback thank you" component={FeedbackThankYouScreen} />
          <Stack.Screen name="FollowUp" component={FollowUpScreen} />
          <Stack.Screen name="FollowUpScreen" component={FollowUpScreen} />
          <Stack.Screen name="follow up" component={FollowUpScreen} />
          <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
          <Stack.Screen name="OrderTrackingScreen" component={OrderTrackingScreen} />
          <Stack.Screen name="order tracking" component={OrderTrackingScreen} />
          <Stack.Screen name="PrescriptionRefill" component={PrescriptionRefillScreen} />
          <Stack.Screen name="PrescriptionRefillScreen" component={PrescriptionRefillScreen} />
          <Stack.Screen name="prescription refill" component={PrescriptionRefillScreen} />
        </Stack.Navigator>
      </NavigationContainer>

      {showBottomNav && (
        <BottomNav
          activeTab={activeTab}
          navigation={navigationRef}
        />
      )}
      <StyledAlertHost />
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#EAF3FE',
  },
});
