import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center'
  },
  fixedScreen: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    paddingTop: Platform.OS === 'ios' ? isSmallDevice ? moderateScale(62) : moderateScale(92) : isSmallDevice ? moderateScale(52) : moderateScale(80),
    paddingHorizontal: isNarrowDevice ? moderateScale(12) : moderateScale(18),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(24) : moderateScale(18),
    justifyContent: 'space-between'
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: isSmallDevice ? moderateScale(14) : moderateScale(22),
    paddingHorizontal: moderateScale(2)
  },
  backBtn: {
    width: moderateScale(38),
    height: moderateScale(38),
    borderRadius: moderateScale(19),
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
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
    width: moderateScale(38)
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6),
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignSelf: 'center',
    marginBottom: moderateScale(22),
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1
  },
  dateText: {
    fontSize: fontScale(12),
    fontWeight: '700',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  sectionsWrap: {
    flex: 1,
    marginTop: moderateScale(12)
  },
  sectionsScrollContent: {
    paddingBottom: Platform.OS === 'ios' ? moderateScale(104) : moderateScale(94),
    gap: moderateScale(18)
  },
  sectionBlock: {
    gap: moderateScale(10)
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    paddingLeft: moderateScale(2)
  },
  sectionIconBadge: {
    width: moderateScale(26),
    height: moderateScale(26),
    borderRadius: moderateScale(13),
    alignItems: 'center',
    justifyContent: 'center'
  },
  sectionLabel: {
    fontSize: fontScale(14.5),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(19)
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: moderateScale(10)
  },
  slotPill: {
    width: '48.5%',
    height: isSmallDevice ? moderateScale(44) : moderateScale(50),
    borderRadius: moderateScale(14),
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(8),
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1.5
  },
  slotPillSelected: {
    backgroundColor: '#0066FF',
    borderColor: '#0066FF',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4
  },
  slotText: {
    fontSize: isNarrowDevice ? fontScale(12.5) : fontScale(14),
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: -0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  slotTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bottomDock: {
    width: '100%',
    alignItems: 'center',
    marginTop: isSmallDevice ? moderateScale(10) : moderateScale(16),
    paddingBottom: isSmallDevice ? moderateScale(12) : moderateScale(18)
  },
  ctaButton: {
    width: '84%',
    maxWidth: moderateScale(300),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    overflow: 'hidden',
    position: 'relative',
    alignSelf: 'center',
    backgroundColor: '#0066FF',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4
  },
  ctaGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: moderateScale(16),
    gap: moderateScale(8)
  },
  animatedWhiteFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(22),
    zIndex: 1
  },
  ctaButtonText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: 0.1,
    zIndex: 2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  ctaArrowCircle: {
    position: 'absolute',
    right: moderateScale(12),
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  }
});
export default styles;