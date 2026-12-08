import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#EAF3FE'
  },
  floatingBackButton: {
    position: 'absolute',
    left: moderateScale(20),
    zIndex: 50,
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    backgroundColor: '#FFFFFF',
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
    borderColor: 'rgba(255, 255, 255, 0.9)'
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(32),
    justifyContent: isSmallDevice ? 'flex-start' : 'center'
  },
  content: {
    paddingTop: SCREEN_HEIGHT > 750 ? hp(28) : SCREEN_HEIGHT < 680 ? moderateScale(130) : moderateScale(170),
    paddingHorizontal: isNarrowDevice ? moderateScale(16) : moderateScale(24),
    paddingBottom: moderateScale(20),
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: fontScale(28),
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: moderateScale(4),
    letterSpacing: -0.5,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(14.5),
    lineHeight: fontScale(22),
    color: '#475569',
    textAlign: 'center',
    marginBottom: moderateScale(16),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  inputBox: {
    height: moderateScale(50),
    borderRadius: moderateScale(14),
    backgroundColor: '#FFFFFF',
    paddingHorizontal: moderateScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(12),
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2
  },
  inputIconWrapper: {
    width: moderateScale(24),
    height: moderateScale(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(10)
  },
  input: {
    fontFamily: 'PlusJakartaSans_500Medium',
    flex: 1,
    height: '100%',
    fontSize: fontScale(15),
    color: '#0F172A',
    paddingVertical: 0,
    textAlignVertical: 'center',
    letterSpacing: 0.5,
    includeFontPadding: false
  },
  eyeIconWrapper: {
    width: moderateScale(24),
    height: moderateScale(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: moderateScale(8)
  },
  strengthContainer: {
    marginTop: moderateScale(2),
    marginBottom: moderateScale(14),
    paddingHorizontal: moderateScale(6)
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(6)
  },
  strengthLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(12.5),
    color: '#64748B',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  strengthValue: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(12.5),
    fontWeight: '700',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  barsRow: {
    flexDirection: 'row',
    gap: moderateScale(6),
    marginBottom: moderateScale(8)
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0'
  },
  rulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: moderateScale(8),
    columnGap: moderateScale(8),
    backgroundColor: '#E8F5E9',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    borderWidth: 1,
    borderColor: '#C8E6C9'
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6),
    width: '48%'
  },
  ruleText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(12),
    color: '#4B5563',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  ruleTextActive: {
    color: '#1B5E20',
    fontFamily: 'PlusJakartaSans_700Bold',
    fontWeight: '700',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  framerButton: {
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: '#0066FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.32,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: moderateScale(6)
  },
  animatedWhiteFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(25),
    zIndex: 1
  },
  framerButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(17),
    fontWeight: '700',
    letterSpacing: 0.3,
    zIndex: 2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  framerArrowCircle: {
    position: 'absolute',
    right: moderateScale(8),
    width: moderateScale(34),
    height: moderateScale(34),
    borderRadius: moderateScale(17),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  backToLoginTouch: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(7),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(20),
    marginTop: moderateScale(2)
  },
  backArrowWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1.5
  },
  backToLoginText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(15),
    fontWeight: '700',
    color: '#0066FF',
    textDecorationLine: 'underline',
    letterSpacing: 0.2,
    lineHeight: fontScale(20),
    includeFontPadding: false,
    textAlignVertical: "center"
  }
});
export default styles;