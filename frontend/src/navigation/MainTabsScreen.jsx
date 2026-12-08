import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Platform } from 'react-native';
import DashboardScreen from '../components/dashboard/dashboard';
import UpcomingAppointmentScreen from '../components/upcoming appointment/upcoming appointment';
import PaymentDetailsScreen from '../components/payment details/payment details';
import ProfileScreen from '../components/profile/profile';
import BottomNav from './BottomNav';

export default function MainTabsScreen({ navigation, route }) {
  const initialTab =
    route?.params?.initialTab ||
    route?.params?.tab ||
    (route?.name === 'Profile' || route?.name === 'profile' || route?.name === 'ProfileScreen' || route?.name === 'PatientProfile'
      ? 'Profile'
      : route?.name === 'UpcomingAppointment' || route?.name === 'upcoming appointment' || route?.name === 'UpcomingAppointmentScreen' || route?.name === 'MyAppointments'
        ? 'Appointments'
        : route?.name === 'PaymentDetails' || route?.name === 'payment details' || route?.name === 'PaymentDetailsScreen' || route?.name === 'MakePayment'
          ? 'Payments'
          : 'Home');

  const [activeTab, setActiveTab] = useState(initialTab);
  const [isNavbarVisible, setIsNavbarVisible] = useState(initialTab !== 'Home');
  const navAnim = useRef(new Animated.Value(initialTab === 'Home' ? 0 : 1)).current;

  useEffect(() => {
    if (route?.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    } else if (route?.params?.tab) {
      setActiveTab(route.params.tab);
    }
  }, [route?.params?.initialTab, route?.params?.tab]);

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
  };

  const handleAnimationComplete = () => {
    setIsNavbarVisible(true);
    Animated.spring(navAnim, {
      toValue: 1,
      friction: 7,
      tension: 40,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentArea}>
        {activeTab === 'Home' && (
          <DashboardScreen
            navigation={navigation}
            route={route}
            embedded
            onSwitchTab={handleTabChange}
            onAnimationComplete={handleAnimationComplete}
          />
        )}
        {activeTab === 'Appointments' && (
          <UpcomingAppointmentScreen
            navigation={navigation}
            route={route}
            embedded
            onSwitchTab={handleTabChange}
          />
        )}
        {activeTab === 'Payments' && (
          <PaymentDetailsScreen
            navigation={navigation}
            route={route}
            embedded
            onSwitchTab={handleTabChange}
          />
        )}
        {activeTab === 'Profile' && (
          <ProfileScreen
            navigation={navigation}
            route={route}
            embedded
            onSwitchTab={handleTabChange}
          />
        )}
      </View>

      {isNavbarVisible && (
        <Animated.View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            opacity: navAnim,
            transform: [
              {
                translateY: navAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [90, 0],
                }),
              },
            ],
          }}
        >
          <BottomNav
            activeTab={activeTab}
            onTabChange={handleTabChange}
            navigation={navigation}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF3FE',
    position: 'relative',
  },
  contentArea: {
    flex: 1,
  },
});
