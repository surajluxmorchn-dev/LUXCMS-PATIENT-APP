import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  extractApiErrorMessage,
  getDoctors,
  mapBackendDoctor,
  showAlert,
} from '../api';
import styles from './doctor selection.styles';

const getDoctorExp = (doctor) => {
  if (doctor?.experience_years !== undefined && doctor?.experience_years !== null) {
    return `${doctor.experience_years}+ Yrs`;
  }
  const qualification = doctor?.qualification || '';
  const match = qualification.match(/(\d+\+?\s*years?|\d+\+?\s*yrs)/i);
  if (match) {
    return match[0].replace(/years?/i, 'Yrs').replace(/yrs/i, 'Yrs').replace(/\s+/g, ' ');
  }
  return '5+ Yrs';
};

function AnimatedBookButton({ onSelect }) {
  const fillAnim = useRef(new Animated.Value(0)).current;
  const [isAnimating, setIsAnimating] = useState(false);

  const handlePress = () => {
    if (isAnimating) return;
    setIsAnimating(true);

    Animated.timing(fillAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: false,
    }).start(() => {
      onSelect();
      setTimeout(() => {
        fillAnim.setValue(0);
        setIsAnimating(false);
      }, 500);
    });
  };

  const fillTranslateX = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [140, 0],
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
    outputRange: [1, 1.18, 1],
  });

  return (
    <TouchableOpacity
      style={styles.bookActionBtn}
      onPress={handlePress}
      activeOpacity={0.88}
    >
      <LinearGradient
        colors={['#0066FF', '#004ECC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.bookBtnGradient}
      >
        <Animated.View
          style={[
            styles.animatedWhiteFill,
            {
              transform: [{ translateX: fillTranslateX }],
            },
          ]}
        />
        <Animated.Text style={[styles.bookBtnText, { color: textColor }]}>
          Book Now
        </Animated.Text>
        <Animated.View
          style={[
            styles.bookArrowCircle,
            {
              transform: [
                { rotate: iconRotate },
                { scale: iconScale },
              ],
            },
          ]}
        >
          <Feather name="arrow-up-right" size={11} color="#0066FF" />
        </Animated.View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const SPECIALTY_KEYWORDS = [
  ['cardio', 'heart', 'chest'],
  ['general', 'physician', 'fever', 'diabet'],
  ['neuro', 'brain', 'headache', 'migraine'],
  ['ortho', 'bone', 'joint'],
  ['derma', 'skin', 'hair'],
  ['pediat', 'child', 'baby'],
  ['gastro', 'stomach', 'digest'],
  ['gynec', 'women'],
  ['ophth', 'eye', 'vision'],
  ['ent', 'ear', 'nose', 'throat'],
  ['pulmo', 'lung', 'breath'],
  ['psych', 'mental'],
  ['nephro', 'kidney'],
];

const matchesSelectedDepartment = (doc, departmentId, departmentName, healthIssue) => {
  if (doc?.is_active === false) return false;
  if (departmentId && doc?.department_id) {
    return doc.department_id === departmentId;
  }
  const target = String(departmentName || healthIssue || '').toLowerCase().trim();
  if (!target) return true;
  const docText = `${doc?.department || ''} ${doc?.specialization || ''} ${doc?.specialty || ''}`.toLowerCase();
  if (docText.includes(target) || target.includes(String(doc?.department || '').toLowerCase())) {
    return true;
  }
  return SPECIALTY_KEYWORDS.some(
    (group) =>
      group.some((kw) => target.includes(kw)) &&
      group.some((kw) => docText.includes(kw))
  );
};

export default function DoctorSelectionScreen({ navigation, route }) {
  const departmentId = route?.params?.departmentId || '';
  const departmentName = route?.params?.department || '';
  const healthIssue = route?.params?.healthIssue || '';
  const hospitalId = route?.params?.hospitalId || '';
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchDoctorsList = async () => {
      setIsLoading(true);
      try {
        const data = await getDoctors(
          departmentId || undefined,
          hospitalId || undefined
        );
        if (!isMounted) return;
        const mapped = Array.isArray(data)
          ? data
              .filter((doc) =>
                matchesSelectedDepartment(doc, departmentId, departmentName, healthIssue)
              )
              .map((doc, idx) => mapBackendDoctor(doc, departmentName, idx))
          : [];
        setDoctors(mapped);
      } catch (error) {
        if (isMounted) {
          showAlert(
            'Unable to Load Doctors',
            extractApiErrorMessage(error, 'Could not fetch doctors from the server.')
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchDoctorsList();
    return () => {
      isMounted = false;
    };
  }, [departmentId, departmentName, healthIssue, hospitalId]);

  const displayedDoctors =
    activeTab === 'available'
      ? doctors.filter((d) => d.availableToday)
      : doctors;

  const handleSelectDoctor = (doctor) => {
    setSelectedDoctorId(doctor.id);
    navigation.navigate('DoctorProfile', {
      userName: route?.params?.userName,
      doctor,
      department: departmentName || doctor.department,
      departmentId: doctor.department_id || departmentId,
      healthIssue: route?.params?.healthIssue,
      healthIssueId: route?.params?.healthIssueId,
    });
  };

  const renderDoctorCard = ({ item }) => {
    const isSelected = selectedDoctorId === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.glassCard,
          isSelected && styles.glassCardSelected,
        ]}
        onPress={() => handleSelectDoctor(item)}
        activeOpacity={0.88}
      >
        <LinearGradient
          colors={[
            'rgba(255, 255, 255, 0.95)',
            'rgba(255, 255, 255, 0.35)',
            'rgba(224, 242, 254, 0.65)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.glassSheenOverlay}
        />

        <View style={styles.glassTopRimHighlight} />

        <View style={styles.cardTopRow}>
          <View style={styles.expBadge}>
            <Feather name="award" size={11.5} color="#0066FF" style={styles.expIcon} />
            <Text style={styles.expBadgeText}>
              {getDoctorExp(item)}
            </Text>
          </View>

          <View style={styles.modernRatingBadge}>
            <Ionicons name="star" size={11.5} color="#F59E0B" style={styles.starIcon} />
            <Text style={styles.modernRatingText}>{item.rating || '4.9'}</Text>
          </View>
        </View>

        <View style={styles.avatarWrapper}>
          <View style={styles.avatarGlassRing}>
            <Image
              source={item.image}
              style={styles.avatarImage}
              resizeMode="cover"
            />
          </View>
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark" size={9} color="#FFFFFF" />
          </View>
        </View>

        <View style={styles.doctorInfoCol}>
          <Text style={styles.doctorName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.specialtyText} numberOfLines={1}>
            {item.specialty}
          </Text>
        </View>

        <AnimatedBookButton onSelect={() => handleSelectDoctor(item)} />
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground
      source={require('../../assets/images/doctor-selection-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.screenWrapper}>
        <View style={styles.topRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={22} color="#0066FF" />
          </TouchableOpacity>

          <View style={styles.titleWrapper}>
            <Text style={styles.headerTitle}>Select Doctor</Text>
          </View>

          <View style={styles.placeholder} />
        </View>

        <View style={styles.filterTabsRow}>
          <TouchableOpacity
            style={[
              styles.filterTabBtn,
              activeTab === 'all' && styles.filterTabBtnActive,
            ]}
            onPress={() => setActiveTab('all')}
            activeOpacity={0.8}
          >
            {activeTab === 'all' ? (
              <LinearGradient
                colors={['#0066FF', '#004ECC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.activeTabGradient}
              >
                <Feather name="users" size={14} color="#FFFFFF" />
                <Text style={styles.activeTabText}>All Doctors</Text>
                <View style={styles.tabCountBadge}>
                  <Text style={styles.tabCountText}>{doctors.length}</Text>
                </View>
              </LinearGradient>
            ) : (
              <View style={styles.inactiveTabInner}>
                <Feather name="users" size={14} color="#64748B" />
                <Text style={styles.inactiveTabText}>All Doctors</Text>
                <View style={styles.tabCountBadgeInactive}>
                  <Text style={styles.tabCountTextInactive}>{doctors.length}</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterTabBtn,
              activeTab === 'available' && styles.filterTabBtnActive,
            ]}
            onPress={() => setActiveTab('available')}
            activeOpacity={0.8}
          >
            {activeTab === 'available' ? (
              <LinearGradient
                colors={['#0066FF', '#004ECC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.activeTabGradient}
              >
                <View style={styles.livePulseDot} />
                <Text style={styles.activeTabText}>Available Today</Text>
                <View style={styles.tabCountBadge}>
                  <Text style={styles.tabCountText}>
                    {doctors.filter((d) => d.availableToday).length}
                  </Text>
                </View>
              </LinearGradient>
            ) : (
              <View style={styles.inactiveTabInner}>
                <View style={styles.inactivePulseDot} />
                <Text style={styles.inactiveTabText}>Available Today</Text>
                <View style={styles.tabCountBadgeInactive}>
                  <Text style={styles.tabCountTextInactive}>
                    {doctors.filter((d) => d.availableToday).length}
                  </Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0066FF" />
          </View>
        ) : (
          <FlatList
            data={displayedDoctors}
            renderItem={renderDoctorCard}
            keyExtractor={(item) => String(item.id)}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={{ paddingVertical: 48, alignItems: 'center' }}>
                <Text style={{ color: '#64748B', fontSize: 14 }}>
                  No doctors available in this department.
                </Text>
              </View>
            }
          />
        )}
      </View>
    </ImageBackground>
  );
}
