import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center'
  },
  screenWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    paddingTop: Platform.OS === 'ios' ? isSmallDevice ? moderateScale(38) : moderateScale(44) : isSmallDevice ? moderateScale(28) : moderateScale(36),
    paddingHorizontal: isNarrowDevice ? moderateScale(12) : moderateScale(16),
    paddingBottom: moderateScale(16)
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(12),
    paddingHorizontal: moderateScale(2)
  },
  backBtn: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)'
  },
  titleWrapper: {
    flex: 1,
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: fontScale(18),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  placeholder: {
    width: moderateScale(40)
  },
  filterTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
    marginBottom: moderateScale(14),
    paddingHorizontal: moderateScale(2)
  },
  filterTabBtn: {
    flex: 1,
    height: moderateScale(42),
    borderRadius: moderateScale(14),
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3
  },
  filterTabBtnActive: {
    borderColor: '#0066FF',
    shadowColor: '#0066FF',
    shadowOpacity: 0.32,
    shadowRadius: 10,
    elevation: 5
  },
  activeTabGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(6),
    paddingHorizontal: moderateScale(8)
  },
  activeTabText: {
    fontSize: fontScale(12),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(16)
  },
  tabCountBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(1.5),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center'
  },
  tabCountText: {
    fontSize: fontScale(10),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(13)
  },
  inactiveTabInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(6),
    paddingHorizontal: moderateScale(8)
  },
  inactiveTabText: {
    fontSize: fontScale(12),
    fontWeight: '700',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(16)
  },
  tabCountBadgeInactive: {
    backgroundColor: 'rgba(15, 23, 42, 0.08)',
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(1.5),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center'
  },
  tabCountTextInactive: {
    fontSize: fontScale(10),
    fontWeight: '800',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(13)
  },
  livePulseDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: '#10B981'
  },
  inactivePulseDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: '#10B981'
  },
  listContent: {
    paddingBottom: moderateScale(24),
    paddingHorizontal: moderateScale(2)
  },
  columnWrapper: {
    justifyContent: 'space-between',
    gap: moderateScale(12),
    marginBottom: moderateScale(12)
  },
  glassCard: {
    flex: 1,
    maxWidth: '48.5%',
    backgroundColor: 'rgba(255, 255, 255, 0.84)',
    borderRadius: moderateScale(22),
    padding: moderateScale(12),
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#38BDF8',
    shadowOffset: {
      width: 0,
      height: 8
    },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden'
  },
  glassCardSelected: {
    borderColor: '#0066FF',
    shadowColor: '#0066FF',
    shadowOpacity: 0.38,
    shadowRadius: 20,
    elevation: 9
  },
  glassSheenOverlay: {
    ...StyleSheet.absoluteFillObject
  },
  glassTopRimHighlight: {
    position: 'absolute',
    top: 0,
    left: moderateScale(12),
    right: moderateScale(12),
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 1
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(8)
  },
  expBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: moderateScale(22),
    paddingHorizontal: moderateScale(7),
    borderRadius: moderateScale(11),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
    gap: moderateScale(3.5)
  },
  expIcon: {
    alignSelf: 'center',
    includeFontPadding: false,
    marginTop: Platform.OS === 'android' ? 0.5 : 0
  },
  expBadgeText: {
    fontSize: fontScale(10.5),
    fontWeight: '800',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.1,
    lineHeight: fontScale(14),
    includeFontPadding: false,
    textAlignVertical: 'center'
  },
  modernRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: moderateScale(22),
    paddingHorizontal: moderateScale(7),
    borderRadius: moderateScale(11),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#F59E0B',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 1,
    gap: moderateScale(3.5)
  },
  starIcon: {
    alignSelf: 'center',
    includeFontPadding: false,
    marginTop: Platform.OS === 'android' ? 0.5 : 0
  },
  modernRatingText: {
    fontSize: fontScale(10.5),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    lineHeight: fontScale(14),
    includeFontPadding: false,
    textAlignVertical: 'center'
  },
  avatarWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(8),
    position: 'relative'
  },
  avatarGlassRing: {
    padding: 3,
    borderRadius: moderateScale(24),
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2
  },
  avatarImage: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(20),
    backgroundColor: '#E2E8F0'
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: '27%',
    width: moderateScale(17),
    height: moderateScale(17),
    borderRadius: moderateScale(8.5),
    backgroundColor: '#0066FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF'
  },
  doctorInfoCol: {
    alignItems: 'center',
    marginBottom: moderateScale(8),
    paddingHorizontal: moderateScale(2)
  },
  doctorName: {
    fontSize: fontScale(13),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    textAlign: 'center',
    letterSpacing: -0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  specialtyText: {
    fontSize: fontScale(10.5),
    fontWeight: '700',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_700Bold',
    textAlign: 'center',
    marginTop: moderateScale(2),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bookActionBtn: {
    alignSelf: 'center',
    width: '88%',
    height: moderateScale(31),
    borderRadius: moderateScale(15.5),
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0066FF',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2.5
    },
    shadowOpacity: 0.26,
    shadowRadius: 6,
    elevation: 3,
    marginTop: moderateScale(2)
  },
  bookBtnGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: moderateScale(8),
    gap: moderateScale(5)
  },
  animatedWhiteFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(15.5),
    zIndex: 1
  },
  bookBtnText: {
    fontSize: fontScale(10.5),
    fontWeight: '800',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.2,
    zIndex: 2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bookArrowCircle: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2
  }
});
export default styles;