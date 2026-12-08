import { StyleSheet } from 'react-native';
import { fontScale, hp, moderateScale } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(28),
    justifyContent: 'center'
  },
  content: {
    paddingTop: hp(20),
    paddingHorizontal: moderateScale(22),
    paddingBottom: moderateScale(20),
    width: '100%',
    alignSelf: 'center'
  },
  badgeWrapper: {
    alignItems: 'center',
    marginBottom: moderateScale(10)
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(20),
    gap: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2
  },
  headerBadgeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(11),
    fontWeight: '700',
    color: '#0066FF',
    letterSpacing: 0.8,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: fontScale(29),
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 8,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(15),
    fontWeight: '500',
    lineHeight: fontScale(22),
    color: '#475569',
    textAlign: 'center',
    marginBottom: moderateScale(24),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  inputBox: {
    marginBottom: moderateScale(14),
    height: moderateScale(52),
    borderRadius: moderateScale(14),
    backgroundColor: '#FFFFFF',
    paddingHorizontal: moderateScale(16),
    flexDirection: 'row',
    alignItems: 'center',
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
    height: '100%',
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
  eyeIconWrapper: {
    width: moderateScale(24),
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: moderateScale(8)
  },
  rowBetween: {
    marginTop: 2,
    marginBottom: moderateScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    width: '100%'
  },
  rememberTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    paddingVertical: 4
  },
  checkbox: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(4),
    borderWidth: 1.2,
    borderColor: '#93C5FD',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF'
  },
  checkboxChecked: {
    backgroundColor: '#0066FF',
    borderColor: '#0066FF'
  },
  rememberText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(14),
    color: '#475569',
    includeFontPadding: false,
    textAlignVertical: 'center'
  },
  forgotTouch: {
    paddingVertical: 4
  },
  forgotText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(14),
    color: '#0066FF',
    fontWeight: '700',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  primaryButton: {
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
      height: 5
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5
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
  primaryButtonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(16.5),
    fontWeight: '700',
    letterSpacing: 0.4,
    zIndex: 2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  framerArrowCircle: {
    position: 'absolute',
    right: 8,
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
  dividerRow: {
    marginVertical: moderateScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#94A3B8'
  },
  dividerText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(14.5),
    color: '#475569',
    fontWeight: '500',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  googleButton: {
    height: moderateScale(50),
    borderRadius: moderateScale(14),
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  googleButtonText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: fontScale(15.5),
    color: '#0F172A',
    fontWeight: '600',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  googleIcon: {
    width: moderateScale(22),
    height: moderateScale(22)
  },
  registerSection: {
    marginTop: moderateScale(22),
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4
  },
  registerPromptText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(15),
    fontWeight: '500',
    lineHeight: fontScale(22),
    color: '#475569',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  registerLinkWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4
  },
  registerLink: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(15),
    fontWeight: '700',
    color: '#0066FF',
    textDecorationLine: 'underline',
    letterSpacing: 0.2,
    lineHeight: fontScale(20),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  registerArrowWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2.5
  }
});
export default styles;