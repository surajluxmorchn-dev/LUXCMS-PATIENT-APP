import {
  Feather,
  FontAwesome5,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  ImageBackground,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  extractApiErrorMessage,
  getDepartments,
  getDepartmentVisual,
  showAlert,
} from '../api';
import styles from './department selection.styles';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const ITEM_HEIGHT = 430;
const ITEM_DISTANCE = 28;
const ITEM_SCALE = 0.05;
const BASE_SCALE = 0.86;
const DIM_AMOUNT = 0.16;

const STEP = ITEM_HEIGHT + ITEM_DISTANCE;
const SNAP_STEP = STEP;

const ISSUE_TO_DEPARTMENT_KEYWORDS = [
  { match: ['cardio', 'heart', 'chest', /\bbp\b/, 'hypertension'], dept: ['cardio'] },
  { match: ['general', 'fever', 'cold', 'diabet', 'sugar'], dept: ['general'] },
  { match: ['neuro', 'headache', 'migraine', 'brain', 'nerve'], dept: ['neuro'] },
  { match: ['ortho', 'bone', 'joint', 'knee', 'spine', 'physio'], dept: ['ortho', 'physio'] },
  { match: ['derma', 'skin', 'hair'], dept: ['derma'] },
  { match: ['pediat', 'child', 'baby'], dept: ['pediat'] },
  { match: ['gastro', 'stomach', 'digest'], dept: ['gastro'] },
  { match: ['gynec', 'women'], dept: ['gynec'] },
  { match: ['ophth', /\beye\b/, 'vision'], dept: ['ophth'] },
  { match: [/\bent\b/, /\bear\b/, 'nose', 'throat'], dept: [/\bent\b/] },
  { match: ['pulmo', 'breath', 'lung'], dept: ['pulmo'] },
  { match: ['psych', 'mental'], dept: ['psych', 'mental'] },
  { match: ['dent', 'tooth', 'teeth'], dept: ['dent'] },
  { match: ['nephro', 'kidney'], dept: ['nephro'] },
];

const hasKeyword = (text, kw) =>
  kw instanceof RegExp ? kw.test(text) : text.includes(kw);

const matchesHealthIssue = (deptName = '', issue = '') => {
  const lowerDept = String(deptName).toLowerCase();
  const lowerIssue = String(issue).toLowerCase().trim();
  if (!lowerIssue) return false;
  if (lowerDept.includes(lowerIssue) || lowerIssue.includes(lowerDept)) return true;
  return ISSUE_TO_DEPARTMENT_KEYWORDS.some(
    (rule) =>
      rule.match.some((kw) => hasKeyword(lowerIssue, kw)) &&
      rule.dept.some((kw) => hasKeyword(lowerDept, kw))
  );
};

export default function DepartmentSelectionScreen({ navigation, route }) {
  const userName = route?.params?.userName || 'Patient';
  const hospitalId = route?.params?.hospitalId || '';
  const hospitalName = route?.params?.hospitalName || '';
  const healthIssue = route?.params?.healthIssue || '';
  const healthIssueId = route?.params?.healthIssueId || '';
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [viewportHeight, setViewportHeight] = useState(SCREEN_HEIGHT * 0.72);

  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let isMounted = true;
    const fetchDepts = async () => {
      setIsLoading(true);
      try {
        const data = await getDepartments();
        if (!isMounted) return;
        const mapped = Array.isArray(data)
          ? data
              .filter((item) => item?.is_active !== false)
              .map((item, idx) => {
                const visual = getDepartmentVisual(item.name);
                return {
                  id: item.department_id || String(idx + 1),
                  department_id: item.department_id || '',
                  title: item.name || 'Department',
                  description:
                    item.description ||
                    'Comprehensive medical consultations, specialized physician check-ups, and dedicated clinical care.',
                  image: visual.image,
                  iconLib: visual.iconLib,
                  iconName: visual.iconName,
                  isRecommended: matchesHealthIssue(item.name, healthIssue),
                };
              })
              .sort((a, b) => Number(b.isRecommended) - Number(a.isRecommended))
          : [];
        setDepartments(mapped);
      } catch (error) {
        if (isMounted) {
          showAlert(
            'Unable to Load Departments',
            extractApiErrorMessage(error, 'Could not fetch departments from the server.')
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchDepts();
    return () => {
      isMounted = false;
    };
  }, []);

  const totalCards = departments.length;

  const handleSelect = (item) => {
    setSelectedId(item.id);
    navigation.navigate('DoctorSelection', {
      userName,
      hospitalId,
      hospitalName,
      department: item.title.replace('\n', ' '),
      departmentId: item.department_id,
      healthIssue,
      healthIssueId,
    });
  };

  const renderIcon = (item) => {
    if (item.iconLib === 'mci') {
      return (
        <MaterialCommunityIcons
          name={item.iconName}
          size={24}
          color="#0066FF"
        />
      );
    }
    return <FontAwesome5 name={item.iconName} size={22} color="#0066FF" />;
  };

  return (
    <ImageBackground
      source={require('../../assets/images/health-issues-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.content}>
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={22} color="#0066FF" />
          </TouchableOpacity>

          <View style={styles.titleWrapper}>
            <Text style={styles.headerTitle}>Select Department</Text>
          </View>

          <View style={styles.placeholder} />
        </View>

        <Text style={styles.headerSubtitle}>
          Scroll to browse departments • Tap to select
        </Text>

        {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0066FF" />
          </View>
        ) : departments.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: '#64748B', fontSize: 15 }}>
              No active departments available.
            </Text>
          </View>
        ) : (
          <Animated.ScrollView
            style={styles.scrollContainer}
            onLayout={(e) => {
              const h = e?.nativeEvent?.layout?.height;
              if (h && h > ITEM_HEIGHT) {
                setViewportHeight(h);
              }
            }}
            contentContainerStyle={[
              styles.scrollContentContainer,
              {
                paddingTop: Math.max(4, (viewportHeight - ITEM_HEIGHT) * 0.12),
                paddingBottom: Math.max(24, (viewportHeight - ITEM_HEIGHT) * 0.88),
              },
            ]}
            showsVerticalScrollIndicator={false}
            snapToInterval={SNAP_STEP}
            decelerationRate="fast"
            snapToAlignment="start"
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: scrollY } } }],
              { useNativeDriver: Platform.OS !== 'web' }
            )}
          >
            {departments.map((item, index) => {
              const isSelected = selectedId === item.id;
              const pinScroll = index * SNAP_STEP;
              const maxScroll = Math.max(1, totalCards) * SNAP_STEP;

              const translateY = scrollY.interpolate({
                inputRange: [-100, 0, pinScroll, pinScroll + 1, maxScroll + 500],
                outputRange: [0, 0, 0, 1, maxScroll + 500 - pinScroll],
                extrapolate: 'clamp',
              });

              const scaleInputRange = [0, pinScroll];
              const scaleOutputRange = [1, 1];
              const dimInputRange = [0, pinScroll];
              const dimOutputRange = [0, 0];

              for (let j = index + 1; j < totalCards; j++) {
                const coverScroll = j * SNAP_STEP;
                const depth = j - index;
                const targetScale = Math.max(BASE_SCALE, 1 - depth * ITEM_SCALE);
                const targetDim = Math.min(0.45, depth * DIM_AMOUNT);

                scaleInputRange.push(coverScroll);
                scaleOutputRange.push(targetScale);

                dimInputRange.push(coverScroll);
                dimOutputRange.push(targetDim);
              }

              scaleInputRange.push(maxScroll + 500);
              scaleOutputRange.push(scaleOutputRange[scaleOutputRange.length - 1]);
              dimInputRange.push(maxScroll + 500);
              dimOutputRange.push(dimOutputRange[dimOutputRange.length - 1]);

              const scale = scrollY.interpolate({
                inputRange: scaleInputRange,
                outputRange: scaleOutputRange,
                extrapolate: 'clamp',
              });

              const dimOpacity = scrollY.interpolate({
                inputRange: dimInputRange,
                outputRange: dimOutputRange,
                extrapolate: 'clamp',
              });

              return (
                <View
                  key={String(item.id)}
                  style={[
                    styles.cardSlot,
                    {
                      height: ITEM_HEIGHT,
                      marginBottom: ITEM_DISTANCE,
                      zIndex: index + 1,
                    },
                  ]}
                >
                  <Animated.View
                    style={[
                      styles.cardWrapper,
                      {
                        height: ITEM_HEIGHT,
                        transform: [{ translateY }, { scale }],
                      },
                    ]}
                  >
                    <TouchableOpacity
                      style={[
                        styles.card,
                        isSelected && styles.selectedCard,
                      ]}
                      onPress={() => handleSelect(item)}
                      activeOpacity={0.92}
                    >
                      <View style={styles.imageContainer}>
                        <Image
                          source={item.image}
                          style={styles.cardImage}
                          resizeMode="cover"
                        />
                        <LinearGradient
                          colors={['rgba(0,0,0,0.02)', 'rgba(0,0,0,0.35)']}
                          style={styles.imageGradientOverlay}
                        />

                        <View style={styles.floatingIconBadge}>
                          {renderIcon(item)}
                        </View>
                      </View>

                      <View style={styles.cardBody}>
                        <Text style={styles.departmentTitle} numberOfLines={1}>
                          {item.title.replace('\n', ' ')}
                        </Text>
                        <Text style={styles.departmentDescription} numberOfLines={2}>
                          {item.description}
                        </Text>

                        <TouchableOpacity
                          style={styles.selectBtn}
                          onPress={() => handleSelect(item)}
                          activeOpacity={0.85}
                        >
                          <Text style={styles.selectBtnText}>Select</Text>
                          <Feather
                            name="arrow-right"
                            size={16}
                            color="#FFFFFF"
                            style={styles.selectBtnArrow}
                          />
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>

                    <Animated.View
                      pointerEvents="none"
                      style={[
                        styles.cardShade,
                        {
                          opacity: dimOpacity,
                        },
                      ]}
                    />
                  </Animated.View>
                </View>
              );
            })}
          </Animated.ScrollView>
        )}
      </View>
    </ImageBackground>
  );
}
