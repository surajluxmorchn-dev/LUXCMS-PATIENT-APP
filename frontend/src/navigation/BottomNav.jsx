import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { moderateScale, SCREEN_WIDTH } from '../utils/responsive';
import styles from './BottomNav.styles';

const NAV_WIDTH = Math.min(SCREEN_WIDTH - moderateScale(28), moderateScale(430));
const NAV_HEIGHT = moderateScale(68);

const TABS = [
  { key: 'Home', label: 'Home', iconActive: 'home', iconInactive: 'home-outline' },
  { key: 'Appointments', label: 'Appointments', iconActive: 'calendar', iconInactive: 'calendar-clear-outline' },
  { key: 'Payments', label: 'Payments', iconActive: 'card', iconInactive: 'card-outline' },
  { key: 'Profile', label: 'Profile', iconActive: 'person', iconInactive: 'person-outline' },
];

export default function BottomNav({
  activeTab = 'Home',
  navigation,
  onTabChange,
  userName,
}) {
  const [containerWidth, setContainerWidth] = useState(NAV_WIDTH);
  const tabWidth = containerWidth / TABS.length;

  const initialIndex = Math.max(0, TABS.findIndex((t) => t.key === activeTab));
  const [activeKey, setActiveKey] = useState(activeTab);

  const initialX = (initialIndex + 0.5) * tabWidth;
  const [pathX, setPathX] = useState(initialX);

  const ballX = useRef(new Animated.Value(initialX)).current;
  const ballJump = useRef(new Animated.Value(0)).current;
  const ballScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const id = ballX.addListener(({ value }) => {
      setPathX(value);
    });
    return () => ballX.removeListener(id);
  }, [ballX]);

  useEffect(() => {
    const idx = TABS.findIndex((t) => t.key === activeTab);
    if (idx !== -1 && TABS[idx].key !== activeKey) {
      animateToTab(idx, TABS[idx].key, false);
    }
  }, [activeTab]);

  const handleTabPress = (tab, index) => {
    if (tab.key === activeKey) {
      if (!onTabChange && navigation) {
        if (tab.key === 'Profile') {
          navigation.navigate('Profile', { userName });
        } else if (tab.key === 'Home') {
          navigation.navigate('Dashboard', { userName });
        } else if (tab.key === 'Appointments') {
          navigation.navigate('UpcomingAppointment', { userName });
        } else if (tab.key === 'Payments') {
          navigation.navigate('MainTabs', { initialTab: 'Payments', userName });
        }
      }
      return;
    }
    animateToTab(index, tab.key, true);
  };

  const animateToTab = (index, key, shouldNavigate = true) => {
    setActiveKey(key);
    const targetX = (index + 0.5) * tabWidth;

    const DURATION = 480;
    const HALF_DURATION = DURATION * 0.5;

    Animated.parallel([
      Animated.timing(ballX, {
        toValue: targetX,
        duration: DURATION,
        easing: Easing.bezier(0.35, 0.0, 0.15, 1.0),
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.timing(ballJump, {
          toValue: -28,
          duration: HALF_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(ballJump, {
          toValue: 0,
          duration: HALF_DURATION,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
      Animated.sequence([
        Animated.timing(ballScale, {
          toValue: 1.12,
          duration: HALF_DURATION,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.timing(ballScale, {
          toValue: 1,
          duration: HALF_DURATION,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: false,
        }),
      ]),
    ]).start();

    if (shouldNavigate) {
      if (onTabChange) {
        onTabChange(key);
      } else if (navigation) {
        setTimeout(() => {
          if (key === 'Profile') {
            navigation.navigate('Profile', { userName });
          } else if (key === 'Home') {
            navigation.navigate('Dashboard', { userName });
          } else if (key === 'Appointments') {
            navigation.navigate('UpcomingAppointment', { userName });
          } else if (key === 'Payments') {
            navigation.navigate('PaymentDetails', { userName });
          }
        }, 260);
      }
    }
  };

  const onContainerLayout = (e) => {
    const w = e.nativeEvent.layout.width;
    if (w && Math.abs(w - containerWidth) > 2) {
      setContainerWidth(w);
      const newTabW = w / TABS.length;
      const curIdx = Math.max(0, TABS.findIndex((t) => t.key === activeKey));
      const newX = (curIdx + 0.5) * newTabW;
      ballX.setValue(newX);
      setPathX(newX);
    }
  };

  const W = containerWidth;
  const H = NAV_HEIGHT;
  const X = pathX;
  const curveWidth = 46;
  const depth = 35;
  const radius = 24;

  const x1 = Math.max(radius, X - curveWidth);
  const x2 = Math.min(W - radius, X + curveWidth);

  const svgPathD = `
    M 0 ${radius}
    Q 0 0 ${radius} 0
    L ${x1} 0
    C ${X - 26} 0, ${X - 24} ${depth}, ${X} ${depth}
    C ${X + 24} ${depth}, ${X + 26} 0, ${x2} 0
    L ${W - radius} 0
    Q ${W} 0 ${W} ${radius}
    L ${W} ${H - radius}
    Q ${W} ${H} ${W - radius} ${H}
    L ${radius} ${H}
    Q 0 ${H} 0 ${H - radius}
    Z
  `;

  const activeTabObj = TABS.find((t) => t.key === activeKey) || TABS[0];

  return (
    <View style={styles.wrapper}>
      <View
        style={[styles.container, { width: containerWidth }]}
        onLayout={onContainerLayout}
      >
        
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Path d={svgPathD} fill="#FFFFFF" />
        </Svg>

        
        <Animated.View
          style={[
            styles.floatingBallContainer,
            {
              transform: [
                { translateX: Animated.add(ballX, -moderateScale(23)) },
                { translateY: ballJump },
                { scale: ballScale },
              ],
            },
          ]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={['#0066FF', '#004ECC']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.floatingBall}
          >
            
            <View style={styles.ballSpecularHighlight} />
            <Ionicons
              name={activeTabObj.iconActive}
              size={20}
              color="#FFFFFF"
            />
          </LinearGradient>
        </Animated.View>

        
        <View style={styles.tabsRow}>
          {TABS.map((tab, idx) => {
            const isActive = tab.key === activeKey;

            return (
              <TouchableOpacity
                key={tab.key}
                style={styles.tabItem}
                onPress={() => handleTabPress(tab, idx)}
                activeOpacity={0.75}
              >
                
                <View style={styles.tabIconSlot}>
                  {!isActive && (
                    <Ionicons
                      name={tab.iconInactive}
                      size={22}
                      color="#64748B"
                    />
                  )}
                </View>

                
                <Text
                  style={[
                    styles.tabLabel,
                    isActive ? styles.activeTabLabel : styles.inactiveTabLabel,
                  ]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}
