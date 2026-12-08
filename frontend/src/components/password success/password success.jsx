import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ImageBackground,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import styles from './password success.styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SPARKLE_DOTS = [
  { x: -55, y: -48, size: 8, color: '#3B82F6' },
  { x: 50, y: -52, size: 7, color: '#10B981' },
  { x: -68, y: -10, size: 6, color: '#06B6D4' },
  { x: 68, y: -15, size: 7, color: '#3B82F6' },
  { x: -62, y: 32, size: 10, color: '#3B82F6' },
  { x: 62, y: 28, size: 6, color: '#06B6D4' },
  { x: -28, y: -68, size: 7, color: '#10B981' },
  { x: 26, y: -68, size: 6, color: '#60A5FA' },
  { x: -10, y: 72, size: 7, color: '#10B981' },
  { x: 38, y: 64, size: 8, color: '#3B82F6' },
];

export default function PasswordSuccessScreen({ navigation }) {

  const badgeScale = useRef(new Animated.Value(0)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const dotsAnim = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(0)).current;


  const fillAnim = useRef(new Animated.Value(0)).current;
  const [isButtonAnimating, setIsButtonAnimating] = useState(false);

  useEffect(() => {

    Animated.parallel([

      Animated.spring(badgeScale, {
        toValue: 1,
        friction: 4.5,
        tension: 65,
        useNativeDriver: Platform.OS !== 'web',
      }),

      Animated.timing(rippleAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: Platform.OS !== 'web',
      }),

      Animated.sequence([
        Animated.delay(160),
        Animated.spring(checkScale, {
          toValue: 1,
          friction: 3.8,
          tension: 80,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),

      Animated.sequence([
        Animated.delay(120),
        Animated.spring(dotsAnim, {
          toValue: 1,
          friction: 5,
          tension: 50,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
      Animated.timing(textFade, {
        toValue: 1,
        duration: 450,
        delay: 260,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, []);

  const handleContinue = () => {
    if (isButtonAnimating) return;
    setIsButtonAnimating(true);

    Animated.timing(fillAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start(() => {
      navigation.navigate('Login');
      fillAnim.setValue(0);
      setIsButtonAnimating(false);
    });
  };

  const fillTranslateX = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_WIDTH, 0],
  });

  const textColor = fillAnim.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: ['#FFFFFF', '#FFFFFF', '#0066FF'],
  });

  const iconRotate = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const iconScale = fillAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.15, 1],
  });

  const rippleScale1 = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1.55],
  });

  const rippleOpacity1 = rippleAnim.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0.8, 0.4, 0],
  });

  const rippleScale2 = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 1.35],
  });

  const rippleOpacity2 = rippleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.6, 0.3, 0],
  });

  const textTranslateY = textFade.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  return (
    <ImageBackground
      source={require('../../assets/images/password-success-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.content}>
        <View style={styles.animationContainer}>
          <Animated.View
            style={[
              styles.rippleRing1,
              {
                transform: [{ scale: rippleScale1 }],
                opacity: rippleOpacity1,
              },
            ]}
          />

          <Animated.View
            style={[
              styles.rippleRing2,
              {
                transform: [{ scale: rippleScale2 }],
                opacity: rippleOpacity2,
              },
            ]}
          />

          {SPARKLE_DOTS.map((dot, index) => {
            const dotTranslateX = dotsAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, dot.x],
            });
            const dotTranslateY = dotsAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, dot.y],
            });
            const dotScale = dotsAnim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 1.25, 1],
            });
            const dotOpacity = dotsAnim.interpolate({
              inputRange: [0, 0.2, 1],
              outputRange: [0, 1, 0.9],
            });

            return (
              <Animated.View
                key={index}
                style={[
                  styles.sparkleDot,
                  {
                    width: dot.size,
                    height: dot.size,
                    backgroundColor: dot.color,
                    transform: [
                      { translateX: dotTranslateX },
                      { translateY: dotTranslateY },
                      { scale: dotScale },
                    ],
                    opacity: dotOpacity,
                  },
                ]}
              />
            );
          })}

          <Animated.View
            style={[
              {
                transform: [{ scale: badgeScale }],
              },
            ]}
          >
            <LinearGradient
              colors={['#34D399', '#10B981', '#059669']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 0.9, y: 0.9 }}
              style={styles.badgeCircle}
            >
              <Animated.View
                style={[
                  styles.checkWrapper,
                  {
                    transform: [
                      { scale: checkScale },
                      {
                        rotate: checkScale.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['-18deg', '0deg'],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Ionicons name="checkmark" size={64} color="#FFFFFF" />
              </Animated.View>
            </LinearGradient>
          </Animated.View>
        </View>

        <Animated.View
          style={{
            alignItems: 'center',
            opacity: textFade,
            transform: [{ translateY: textTranslateY }],
            width: '100%',
          }}
        >
          <Text style={styles.title}>
            Password Reset{'\n'}Successfully!
          </Text>
          <Text style={styles.subtitle}>
            Your password has been{'\n'}updated successfully.
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.framerButton}
              onPress={handleContinue}
              activeOpacity={0.9}
            >
              <Animated.View
                style={[
                  styles.animatedWhiteFill,
                  { transform: [{ translateX: fillTranslateX }] },
                ]}
              />
              <Animated.Text
                style={[styles.framerButtonText, { color: textColor }]}
              >
                Continue
              </Animated.Text>
              <Animated.View
                style={[
                  styles.framerArrowCircle,
                  {
                    transform: [
                      { rotate: iconRotate },
                      { scale: iconScale },
                    ],
                  },
                ]}
              >
                <Feather name="arrow-right" size={18} color="#0066FF" />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </ImageBackground>
  );
}
