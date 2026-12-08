import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#EAF3FE'
  },
  content: {
    flex: 1,
    paddingTop: SCREEN_HEIGHT > 750 ? hp(15) : SCREEN_HEIGHT < 680 ? moderateScale(50) : moderateScale(75),
    paddingHorizontal: isNarrowDevice ? moderateScale(16) : moderateScale(24),
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  animationContainer: {
    width: moderateScale(200),
    height: moderateScale(200),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: moderateScale(8)
  },
  rippleRing1: {
    position: 'absolute',
    width: moderateScale(130),
    height: moderateScale(130),
    borderRadius: moderateScale(65),
    backgroundColor: 'rgba(16, 185, 129, 0.25)'
  },
  rippleRing2: {
    position: 'absolute',
    width: moderateScale(160),
    height: moderateScale(160),
    borderRadius: moderateScale(80),
    borderWidth: 2,
    borderColor: 'rgba(16, 185, 129, 0.35)'
  },
  sparkleDot: {
    position: 'absolute',
    borderRadius: 999
  },
  badgeCircle: {
    width: moderateScale(110),
    height: moderateScale(110),
    borderRadius: moderateScale(55),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: {
      width: 0,
      height: 10
    },
    shadowOpacity: 0.38,
    shadowRadius: 18,
    elevation: 8,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.65)'
  },
  checkWrapper: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: fontScale(27),
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginTop: moderateScale(24),
    letterSpacing: -0.4,
    lineHeight: fontScale(34),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(15),
    lineHeight: fontScale(23),
    color: '#475569',
    textAlign: 'center',
    marginTop: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  buttonContainer: {
    width: '100%',
    marginTop: isSmallDevice ? moderateScale(20) : moderateScale(36)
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
    elevation: 5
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
  }
});
export default styles;