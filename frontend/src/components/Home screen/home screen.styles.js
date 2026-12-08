import { StyleSheet } from 'react-native';
import { fontScale, hp, moderateScale } from '../../utils/responsive';
const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#EAF3FE'
  },
  bgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.25)'
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingBottom: moderateScale(68)
  },
  cardContainer: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: moderateScale(14),
    marginTop: hp(28),
    zIndex: 10
  },
  featureCard: {
    height: moderateScale(114),
    marginHorizontal: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: moderateScale(22),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(8),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 8
    },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6
  },
  featureItemWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%'
  },
  featureDivider: {
    width: 1,
    height: moderateScale(50),
    backgroundColor: 'rgba(15, 23, 42, 0.08)'
  },
  featureItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(5),
    paddingHorizontal: 2
  },
  featureIconBadge: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    position: 'relative',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3
  },
  activeDotIndicator: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    borderWidth: 1.5,
    borderColor: '#FFFFFF'
  },
  featureLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(12),
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: fontScale(16),
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  textContainer: {
    marginTop: moderateScale(14),
    paddingHorizontal: 2,
    alignItems: 'center',
    width: '100%'
  },
  mainTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: fontScale(15.5),
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.4,
    marginBottom: 4,
    maxWidth: '100%',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  subText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(14),
    fontWeight: '500',
    lineHeight: fontScale(21),
    color: '#64748B',
    textAlign: 'center',
    letterSpacing: 0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  framerButton: {
    marginTop: moderateScale(18),
    marginHorizontal: moderateScale(14),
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
  accountRow: {
    marginTop: moderateScale(18),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  accountText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: fontScale(15),
    fontWeight: '600',
    color: '#1E293B',
    letterSpacing: 0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  loginButton: {
    marginTop: 4,
    alignSelf: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12
  },
  loginText: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: fontScale(17.5),
    fontWeight: '800',
    color: '#0066FF',
    letterSpacing: 0.8,
    includeFontPadding: false,
    textAlignVertical: "center"
  }
});
export default styles;