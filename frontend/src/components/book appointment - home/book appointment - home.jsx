import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  ImageBackground,
  Linking,
  Platform,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUser } from '../../db';
import { showAlert } from '../api';
import styles from './book appointment - home.styles';

const HOSPITAL_DISPLAY = {
  name: 'LUX Healthcare Hospital',
  address: '23, Lake View Road, Adyar, Chennai - 600020',
  phone: '+91 44 2441 8899',
  hours: 'Monday – Sunday  Open 24 Hours',
  rating: 4.8,
  reviewsCount: '12.5K',
};

export default function BookAppointmentHomeScreen({ navigation, route }) {
  const { userData } = useUser();
  const userName = route?.params?.userName || userData?.fullName || 'Patient';
  const hospital = route?.params?.hospital || HOSPITAL_DISPLAY;

  const headerY = useRef(new Animated.Value(-30)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;

  const cardY = useRef(new Animated.Value(90)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.96)).current;

  const infoRowAnims = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  const buttonPop = useRef(new Animated.Value(0.92)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  const playEntrance = () => {
    headerY.setValue(-30);
    headerOpacity.setValue(0);
    cardY.setValue(90);
    cardOpacity.setValue(0);
    cardScale.setValue(0.96);
    infoRowAnims.forEach((anim) => anim.setValue(0));
    buttonPop.setValue(0.92);
    buttonOpacity.setValue(0);

    Animated.parallel([
      Animated.timing(headerY, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: Platform.OS !== 'web',
      }),

      Animated.spring(cardY, {
        toValue: 0,
        friction: 8,
        tension: 65,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 8,
        tension: 65,
        useNativeDriver: Platform.OS !== 'web',
      }),

      Animated.stagger(
        35,
        infoRowAnims.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            friction: 7,
            tension: 65,
            useNativeDriver: Platform.OS !== 'web',
          })
        )
      ),

      Animated.spring(buttonPop, {
        toValue: 1,
        friction: 7,
        tension: 70,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(buttonOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  };

  useEffect(() => {
    playEntrance();
  }, []);

  const handleOpenMap = () => {
    const addressQuery = encodeURIComponent(
      `${hospital.name || 'Central Multi-Speciality Hospital'}, ${hospital.address || 'Chennai'}`
    );
    const url = Platform.select({
      ios: `maps:0,0?q=${addressQuery}`,
      android: `geo:0,0?q=${addressQuery}`,
      default: `https://www.google.com/maps/search/?api=1&query=${addressQuery}`,
    });

    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Linking.openURL(
            `https://www.google.com/maps/search/?api=1&query=${addressQuery}`
          );
        }
      })
      .catch(() => {
        showAlert(
          'Hospital Location',
          `${hospital.name}\n${hospital.address}\nPhone: ${hospital.phone}`
        );
      });
  };

  const handleBookAppointment = () => {
    navigation.navigate('HealthIssueSelection', {
      userName,
      hospitalName: hospital.name,
    });
  };

  return (
    <ImageBackground
      source={require('../../assets/images/central-hospital-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <Animated.View
        style={[
          styles.topHeaderBar,
          {
            opacity: headerOpacity,
            transform: [{ translateY: headerY }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
        >
          <Feather name="chevron-left" size={22} color="#0066FF" />
        </TouchableOpacity>

        <View style={styles.badge247}>
          <View style={styles.badge247IconWrap}>
            <Feather name="clock" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.badge247TextCol}>
            <Text style={styles.badge247Title}>24x7</Text>
            <Text style={styles.badge247Sub}>Open</Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.cardContentContainer,
          {
            opacity: cardOpacity,
            transform: [
              { translateY: cardY },
              { scale: cardScale },
            ],
          },
        ]}
      >
        <View style={styles.contentTop}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.titleColumn}>
              <Text style={styles.hospitalName}>Hospital</Text>
            </View>

            <View style={styles.ratingColumn}>
              <View style={styles.ratingPill}>
                <Ionicons name="star" size={15} color="#F59E0B" />
                <Text style={styles.ratingScore}>{hospital.rating || '4.8'}</Text>
              </View>
              <Text style={styles.reviewsCountText}>
                ({hospital.reviewsCount || '12.5K'} Reviews)
              </Text>
            </View>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.infoList}>
            <Animated.View
              style={[
                styles.infoRow,
                {
                  opacity: infoRowAnims[0],
                  transform: [
                    {
                      translateX: infoRowAnims[0].interpolate({
                        inputRange: [0, 1],
                        outputRange: [-24, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.infoIconWrap}>
                <Ionicons name="location-sharp" size={22} color="#0052CC" />
              </View>
              <Text style={styles.infoText}>
                {hospital.address || '123 Health Avenue, Chennai - 600001'}
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.infoRow,
                {
                  opacity: infoRowAnims[1],
                  transform: [
                    {
                      translateX: infoRowAnims[1].interpolate({
                        inputRange: [0, 1],
                        outputRange: [-24, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.infoIconWrap}>
                <Ionicons name="call" size={20} color="#0052CC" />
              </View>
              <Text style={styles.infoText}>
                {hospital.phone || '+91 44 1234 5678'}
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.infoRow,
                {
                  opacity: infoRowAnims[2],
                  transform: [
                    {
                      translateX: infoRowAnims[2].interpolate({
                        inputRange: [0, 1],
                        outputRange: [-24, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.infoIconWrap}>
                <Ionicons name="time-outline" size={22} color="#0052CC" />
              </View>
              <View style={styles.hoursRow}>
                <Text style={styles.infoTextMuted}>Monday – Sunday</Text>
                <View style={styles.hoursDotSeparator} />
                <Text style={styles.open24HoursText}>Open 24 Hours</Text>
              </View>
            </Animated.View>
          </View>
        </View>

        <Animated.View
          style={[
            styles.actionsRow,
            {
              opacity: buttonOpacity,
              transform: [{ scale: buttonPop }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.viewMapButton}
            onPress={handleOpenMap}
            activeOpacity={0.82}
          >
            <View style={styles.mapIconBadge}>
              <MaterialCommunityIcons
                name="map-marker-radius"
                size={18}
                color="#0066FF"
              />
            </View>
            <Text style={styles.viewMapText}>View on Map</Text>
            <Feather name="chevron-right" size={14} color="#64748B" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bookAppointmentButton}
            onPress={handleBookAppointment}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={['#0047AB', '#0066FF', '#0099FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.9 }}
              style={styles.bookGradient}
            >
              <View style={styles.bookIconBadge}>
                <MaterialCommunityIcons
                  name="calendar-check"
                  size={17}
                  color="#FFFFFF"
                />
              </View>
              <Text style={styles.bookButtonText} numberOfLines={1}>
                Book Appointment
              </Text>
              <View style={styles.arrowCircleBadge}>
                <Feather name="arrow-right" size={13} color="#0066FF" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </ImageBackground>
  );
}
