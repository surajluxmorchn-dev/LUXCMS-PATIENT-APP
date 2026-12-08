import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  content: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? isSmallDevice ? moderateScale(40) : moderateScale(48) : isSmallDevice ? moderateScale(28) : moderateScale(36),
    paddingHorizontal: isNarrowDevice ? moderateScale(12) : moderateScale(16),
    paddingBottom: moderateScale(16),
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(6),
    paddingHorizontal: moderateScale(4)
  },
  backBtn: {
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: moderateScale(21),
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)'
  },
  titleWrapper: {
    flex: 1,
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: fontScale(20),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  placeholder: {
    width: moderateScale(42)
  },
  headerSubtitle: {
    fontSize: fontScale(12),
    color: '#475569',
    fontFamily: 'PlusJakartaSans_500Medium',
    textAlign: 'center',
    marginBottom: moderateScale(18),
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  scrollContainer: {
    flex: 1,
    width: '100%'
  },
  scrollContentContainer: {
    paddingHorizontal: moderateScale(4),
    paddingTop: moderateScale(4)
  },
  cardSlot: {
    width: '100%',
    position: 'relative'
  },
  cardWrapper: {
    width: '100%',
    borderRadius: moderateScale(24),
    position: 'relative'
  },
  cardShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0F172A',
    borderRadius: moderateScale(24)
  },
  card: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(24),
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 12
    },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8
  },
  selectedCard: {
    borderColor: '#0066FF',
    shadowColor: '#0066FF',
    shadowOpacity: 0.26,
    shadowRadius: 22,
    elevation: 10
  },
  imageContainer: {
    height: moderateScale(168),
    width: '100%',
    position: 'relative',
    backgroundColor: '#E2E8F0'
  },
  cardImage: {
    width: '100%',
    height: '100%'
  },
  imageGradientOverlay: {
    ...StyleSheet.absoluteFillObject
  },
  floatingIconBadge: {
    position: 'absolute',
    bottom: moderateScale(12),
    left: moderateScale(18),
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(16),
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 4
  },
  cardBody: {
    flex: 1,
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(16),
    paddingBottom: moderateScale(20),
    justifyContent: 'space-between'
  },
  departmentTitle: {
    fontSize: fontScale(19),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    marginBottom: moderateScale(6),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  departmentDescription: {
    fontSize: fontScale(13),
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    lineHeight: fontScale(19),
    marginBottom: moderateScale(16),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  selectBtn: {
    height: moderateScale(48),
    backgroundColor: '#0066FF',
    borderRadius: moderateScale(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(8),
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5
  },
  selectBtnText: {
    color: '#FFFFFF',
    fontSize: fontScale(14.5),
    fontWeight: '800',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(18)
  },
  selectBtnArrow: {
    includeFontPadding: false,
    textAlignVertical: "center",
    marginTop: Platform.OS === 'android' ? 2 : 1
  }
});
export default styles;