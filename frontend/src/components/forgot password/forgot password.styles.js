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
    paddingBottom: moderateScale(30),
    justifyContent: 'flex-start'
  },
  content: {
    paddingTop: SCREEN_HEIGHT > 750 ? hp(36) : SCREEN_HEIGHT < 680 ? moderateScale(175) : moderateScale(210),
    paddingHorizontal: isNarrowDevice ? moderateScale(16) : moderateScale(24),
    paddingBottom: moderateScale(20),
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: fontScale(27),
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: moderateScale(8),
    letterSpacing: -0.4,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(14.5),
    lineHeight: fontScale(22),
    color: '#475569',
    textAlign: 'center',
    paddingHorizontal: moderateScale(12),
    marginBottom: moderateScale(24),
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
    marginBottom: moderateScale(20),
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
    includeFontPadding: false
  },
  framerButton: {
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: '#0066FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 5
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: moderateScale(16)
  },
  animatedWhiteFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(24),
    zIndex: 1
  },
  framerButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(16.5),
    fontWeight: '700',
    letterSpacing: 0.3,
    zIndex: 2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  framerArrowCircle: {
    position: 'absolute',
    right: moderateScale(8),
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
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
    marginTop: moderateScale(4)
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