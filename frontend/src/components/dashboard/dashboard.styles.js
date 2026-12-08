import { Platform, StyleSheet } from 'react-native';
import { fontScale, moderateScale } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  scrollArea: {
    flex: 1
  },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? moderateScale(50) : moderateScale(38),
    paddingHorizontal: moderateScale(16),
    paddingBottom: Platform.OS === 'ios' ? 104 : 96,
    width: '100%',
    alignSelf: 'center'
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(28),
    paddingHorizontal: 4
  },
  headerProfileArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center'
  },
  headerNotifBtn: {
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: moderateScale(21),
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
    marginLeft: moderateScale(10)
  },
  headerNotifBadge: {
    position: 'absolute',
    top: moderateScale(4),
    right: moderateScale(4),
    minWidth: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(8),
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF'
  },
  headerNotifBadgeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(9),
    color: '#FFFFFF',
    lineHeight: fontScale(11)
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: moderateScale(14)
  },
  avatar: {
    width: moderateScale(54),
    height: moderateScale(54),
    borderRadius: moderateScale(27),
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 4
  },
  onlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: moderateScale(6),
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF'
  },
  userTextContainer: {
    justifyContent: 'center'
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  greetingHello: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(19),
    color: '#0F172A',
    letterSpacing: -0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  greetingName: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: fontScale(19),
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  greetingWave: {
    fontSize: fontScale(18),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  subGreeting: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(13.5),
    color: '#64748B',
    marginTop: 3,
    letterSpacing: 0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    rowGap: moderateScale(16),
    marginBottom: moderateScale(16)
  },
  cardWrapper: {
    width: '48.2%'
  },
  card: {
    width: '100%',
    minHeight: moderateScale(162),
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: moderateScale(22),
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    padding: moderateScale(13),
    justifyContent: 'space-between',
    position: 'relative',
    shadowColor: '#0047AB',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4
  },
  cardIconBox: {
    width: moderateScale(54),
    height: moderateScale(54),
    borderRadius: moderateScale(17),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1.2,
    shadowColor: '#0047AB',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
    marginBottom: 8
  },
  iconHalo: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 30,
    height: 30,
    borderRadius: 15
  },
  iconSparkle: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    opacity: 0.7
  },
  cardContentWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 14,
    marginVertical: 4
  },
  cardTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(14.5),
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: fontScale(19),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  cardSubtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(11.5),
    fontWeight: '500',
    color: '#64748B',
    marginTop: 3,
    lineHeight: fontScale(14.5),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  cardArrowBtn: {
    position: 'absolute',
    bottom: 11,
    right: 11,
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1
  },
  centerRevealContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  ballContainer: {
    width: moderateScale(76),
    height: moderateScale(76),
    borderRadius: moderateScale(38),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  ballGlowRing: {
    position: 'absolute',
    width: moderateScale(92),
    height: moderateScale(92),
    borderRadius: moderateScale(46),
    backgroundColor: 'rgba(0, 102, 255, 0.25)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 0
    },
    shadowOpacity: 0.8,
    shadowRadius: 24,
    elevation: 10
  },
  ballSphere: {
    width: moderateScale(76),
    height: moderateScale(76),
    borderRadius: moderateScale(38),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#93C5FD'
  },
  specularReflection: {
    position: 'absolute',
    top: 6,
    left: 12,
    width: 22,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    transform: [{
      rotate: '-30deg'
    }]
  },
  portalCore: {
    width: moderateScale(26),
    height: moderateScale(26),
    borderRadius: moderateScale(13),
    backgroundColor: '#FFFFFF',
    shadowColor: '#60A5FA',
    shadowOffset: {
      width: 0,
      height: 0
    },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 6
  }
});
export default styles;