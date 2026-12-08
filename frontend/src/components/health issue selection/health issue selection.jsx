import { Feather, FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ImageBackground,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { extractApiErrorMessage, getHealthIssues, showAlert } from '../api';
import styles from './health issue selection.styles';

const CLINICAL_CONFIG = {
  general_health: { lib: 'mci', name: 'stethoscope', color: '#0066FF', bg: '#EFF6FF', border: '#DBEAFE' },
  cardiology: { lib: 'mci', name: 'heart-pulse', color: '#E11D48', bg: '#FFF1F2', border: '#FFE4E6' },
  diabetes: { lib: 'mci', name: 'water-percent', color: '#7C3AED', bg: '#F5F3FF', border: '#EDE9FE' },
  orthopedics: { lib: 'fa5', name: 'bone', color: '#D97706', bg: '#FFFBEB', border: '#FEF3C7' },
  pediatrics: { lib: 'fa5', name: 'baby', color: '#059669', bg: '#ECFDF5', border: '#D1FAE5' },
  gynecology: { lib: 'mci', name: 'human-female', color: '#DB2777', bg: '#FDF2F8', border: '#FCE7F3' },
  dermatology: { lib: 'mci', name: 'face-woman-shimmer', color: '#EA580C', bg: '#FFF7ED', border: '#FFEDD5' },
  ent: { lib: 'mci', name: 'ear-hearing', color: '#0891B2', bg: '#ECFEFF', border: '#CFFAFE' },
  neurology: { lib: 'fa5', name: 'brain', color: '#6366F1', bg: '#EEF2FF', border: '#E0E7FF' },
  ophthalmology: { lib: 'fa5', name: 'eye', color: '#0284C7', bg: '#F0F9FF', border: '#E0F2FE' },
  dental: { lib: 'fa5', name: 'tooth', color: '#0D9488', bg: '#F0FDFA', border: '#CCFBF1' },
  pulmonology: { lib: 'mci', name: 'lungs', color: '#4F46E5', bg: '#EEF2FF', border: '#E0E7FF' },
  psychiatry: { lib: 'mci', name: 'head-heart-outline', color: '#9333EA', bg: '#FAF5FF', border: '#F3E8FF' },
  gastroenterology: { lib: 'mci', name: 'stomach', color: '#CA8A04', bg: '#FEFCE8', border: '#FEF08A' },
  nephrology: { lib: 'mci', name: 'water', color: '#2563EB', bg: '#EFF6FF', border: '#DBEAFE' },
  oncology: { lib: 'mci', name: 'ribbon', color: '#EC4899', bg: '#FDF2F8', border: '#FCE7F3' },
};

const getClinicalStyle = (title = '') => {
  const lower = String(title).toLowerCase();
  if (lower.includes('cardio') || lower.includes('heart') || lower.includes('chest')) return CLINICAL_CONFIG.cardiology;
  if (lower.includes('diabet') || lower.includes('sugar') || lower.includes('endocrin')) return CLINICAL_CONFIG.diabetes;
  if (lower.includes('ortho') || lower.includes('bone') || lower.includes('joint')) return CLINICAL_CONFIG.orthopedics;
  if (lower.includes('pediat') || lower.includes('child') || lower.includes('baby')) return CLINICAL_CONFIG.pediatrics;
  if (lower.includes('gynec') || lower.includes('women')) return CLINICAL_CONFIG.gynecology;
  if (lower.includes('derma') || lower.includes('skin') || lower.includes('hair')) return CLINICAL_CONFIG.dermatology;
  if (lower.includes('dent') || lower.includes('tooth')) return CLINICAL_CONFIG.dental;
  if (lower.includes('psych') || lower.includes('mental')) return CLINICAL_CONFIG.psychiatry;
  if (/\bent\b/.test(lower) || /\bear\b/.test(lower) || lower.includes('nose') || lower.includes('throat')) return CLINICAL_CONFIG.ent;
  if (lower.includes('neuro') || lower.includes('brain') || lower.includes('nerve') || lower.includes('headache') || lower.includes('migraine')) return CLINICAL_CONFIG.neurology;
  if (lower.includes('ophth') || /\beye\b/.test(lower) || lower.includes('vision')) return CLINICAL_CONFIG.ophthalmology;
  if (lower.includes('pulmo') || lower.includes('lung') || lower.includes('breath')) return CLINICAL_CONFIG.pulmonology;
  if (lower.includes('gastro') || lower.includes('stomach') || lower.includes('digest')) return CLINICAL_CONFIG.gastroenterology;
  if (lower.includes('nephro') || lower.includes('kidney')) return CLINICAL_CONFIG.nephrology;
  if (lower.includes('onco') || lower.includes('cancer')) return CLINICAL_CONFIG.oncology;
  return CLINICAL_CONFIG.general_health;
};

export default function HealthIssueSelectionScreen({ navigation, route }) {
  const userName = route?.params?.userName || 'Patient';
  const hospitalId = route?.params?.hospitalId || '';
  const hospitalName = route?.params?.hospitalName || '';
  const [issues, setIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchIssues = async () => {
      setIsLoading(true);
      try {
        const data = await getHealthIssues();
        if (!isMounted) return;
        const list = Array.isArray(data)
          ? data
          : data?.health_issues || data?.issues || data?.results || data?.data || [];
        const mapped = Array.isArray(list)
          ? list.map((item, idx) => ({
              id: item.issue_id || String(idx + 1),
              issue_id: item.issue_id || '',
              title: item.name || 'Health Issue',
              desc: item.description || '',
            }))
          : [];
        setIssues(mapped);
      } catch (error) {
        if (isMounted) {
          showAlert(
            'Unable to Load Health Issues',
            extractApiErrorMessage(error, 'Could not fetch health issues from the server.')
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchIssues();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredIssues = searchQuery.trim()
    ? issues.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.desc.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : showAll || issues.length <= 9
    ? issues
    : issues.slice(0, 9);

  const renderIconBadge = (item) => {
    const cfg = getClinicalStyle(item.title);

    return (
      <View
        style={[
          styles.cardIconBox,
          { backgroundColor: cfg.bg, borderColor: cfg.border },
        ]}
      >
        {cfg.lib === 'fa5' ? (
          <FontAwesome5 name={cfg.name} size={22} color={cfg.color} />
        ) : (
          <MaterialCommunityIcons name={cfg.name} size={25} color={cfg.color} />
        )}
      </View>
    );
  };

  const renderItem = ({ item }) => {
    const isSelected = selectedId === item.id;

    return (
      <TouchableOpacity
        style={[styles.card, isSelected && styles.selectedCard]}
        onPress={() => {
          setSelectedId(item.id);
          navigation.navigate('department selection', {
            userName,
            hospitalId,
            hospitalName,
            healthIssue: item.title,
            healthIssueId: item.issue_id,
          });
        }}
        activeOpacity={0.82}
      >
        {renderIconBadge(item)}

        <View style={styles.cardBottomRow}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={styles.cardArrowWrap}>
            <Feather
              name="arrow-right"
              size={11}
              color="#0066FF"
              style={styles.cardArrowIcon}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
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
        </View>

        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>Select Your Health Issue</Text>
          <Text style={styles.headerSubtitle}>
            Choose from common health concerns{'\n'}or explore categories
          </Text>
        </View>

        <View style={styles.searchBar}>
          <Feather
            name="search"
            size={18}
            color="#0066FF"
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Search health issue..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          <TouchableOpacity style={styles.filterBtn} activeOpacity={0.7}>
            <Ionicons name="options-outline" size={19} color="#0066FF" />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0066FF" />
          </View>
        ) : (
          <FlatList
            data={filteredIssues}
            renderItem={renderItem}
            keyExtractor={(item) => String(item.id)}
            numColumns={3}
            columnWrapperStyle={styles.columnWrapper}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <Text style={{ color: '#64748B', fontSize: 14 }}>
                  No health issues found.
                </Text>
              </View>
            }
            ListFooterComponent={
              !searchQuery.trim() && issues.length > 9 ? (
                <TouchableOpacity
                  style={styles.viewMoreButtonWrapper}
                  onPress={() => setShowAll((prev) => !prev)}
                  activeOpacity={0.88}
                >
                  <LinearGradient
                    colors={['#0047BA', '#0066FF']}
                    style={styles.viewMoreGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <View style={styles.stethBadge}>
                      <MaterialCommunityIcons
                        name="stethoscope"
                        size={20}
                        color="#FFFFFF"
                      />
                    </View>
                    <Text style={styles.viewMoreText}>
                      {showAll ? 'Show Less Categories' : 'View More Health Issues'}
                    </Text>
                    <View style={styles.viewMoreArrowBadge}>
                      <Feather name="arrow-right" size={15} color="#FFFFFF" />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ) : null
            }
          />
        )}
      </View>
    </ImageBackground>
  );
}
