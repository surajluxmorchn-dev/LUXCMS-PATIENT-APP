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
    paddingTop: SCREEN_HEIGHT > 750 ? hp(35) : SCREEN_HEIGHT < 680 ? moderateScale(170) : moderateScale(205),
    paddingHorizontal: isNarrowDevice ? moderateScale(16) : moderateScale(22),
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
    marginBottom: moderateScale(6),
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
    marginBottom: moderateScale(14),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(8),
    marginBottom: moderateScale(20),
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    alignSelf: 'center',
    paddingVertical: moderateScale(7),
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(14),
    borderWidth: 1,
    borderColor: 'rgba(0, 102, 255, 0.12)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2
  },
  emailIconCircle: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    backgroundColor: '#0066FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  contactText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(14.5),
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  editTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: moderateScale(6),
    paddingLeft: moderateScale(8),
    borderLeftWidth: 1,
    borderLeftColor: '#BFDBFE'
  },
  editText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(13.5),
    color: '#0066FF',
    fontWeight: '700',
    textDecorationLine: 'underline',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(2),
    marginBottom: moderateScale(20)
  },
  otpBox: {
    width: Math.min(moderateScale(48), Math.max(moderateScale(38), Math.floor((SCREEN_WIDTH - (isNarrowDevice ? moderateScale(48) : moderateScale(64))) / 6))),
    height: Math.min(moderateScale(54), Math.max(moderateScale(44), Math.floor(Math.min(moderateScale(48), Math.max(moderateScale(38), Math.floor((SCREEN_WIDTH - (isNarrowDevice ? moderateScale(48) : moderateScale(64))) / 6))) * 1.12))),
    borderRadius: moderateScale(12),
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    fontSize: isNarrowDevice ? fontScale(18) : fontScale(22),
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    paddingHorizontal: 0,
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  otpBoxFilled: {
    borderColor: '#0066FF',
    backgroundColor: '#F0F7FF'
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(6),
    marginBottom: moderateScale(24)
  },
  resendLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(14.5),
    color: '#475569',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  resendTimer: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(14.5),
    fontWeight: '700',
    color: '#0066FF',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  resendTimerActive: {
    textDecorationLine: 'underline'
  },
  framerButton: {
    height: moderateScale(52),
    borderRadius: moderateScale(26),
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
    marginBottom: moderateScale(10)
  },
  animatedWhiteFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(26),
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
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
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