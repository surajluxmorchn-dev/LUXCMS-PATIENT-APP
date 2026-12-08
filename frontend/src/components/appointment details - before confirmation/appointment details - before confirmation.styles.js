import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  topHeaderRow: {
    paddingTop: Platform.OS === 'ios' ? isSmallDevice ? moderateScale(42) : moderateScale(52) : isSmallDevice ? moderateScale(32) : moderateScale(42),
    paddingHorizontal: isNarrowDevice ? moderateScale(14) : moderateScale(20),
    paddingBottom: moderateScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    zIndex: 20
  },
  backBtn: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0047AB',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4
  },
  headerTextWrap: {
    marginLeft: moderateScale(14),
    flex: 1
  },
  headerTitle: {
    fontSize: isNarrowDevice ? fontScale(19) : fontScale(21),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  headerSubtitle: {
    fontSize: fontScale(12.5),
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'PlusJakartaSans_500Medium',
    marginTop: moderateScale(2),
    letterSpacing: -0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  keyboardView: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: isNarrowDevice ? moderateScale(12) : moderateScale(16),
    paddingTop: Platform.OS === 'ios' ? isSmallDevice ? moderateScale(56) : moderateScale(66) : isSmallDevice ? moderateScale(48) : moderateScale(58),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(44) : moderateScale(32),
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  glassCard: {
    marginTop: moderateScale(22),
    backgroundColor: 'rgba(255, 255, 255, 0.44)',
    borderRadius: moderateScale(30),
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    padding: moderateScale(16),
    paddingTop: moderateScale(18),
    paddingBottom: moderateScale(20),
    shadowColor: '#002B7A',
    shadowOffset: {
      width: 0,
      height: 10
    },
    shadowOpacity: 0.16,
    shadowRadius: 22,
    elevation: 8,
    ...(Platform.OS === 'web' ? {
      backdropFilter: 'blur(16px)'
    } : {})
  },
  patientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(14),
    paddingHorizontal: moderateScale(4)
  },
  patientAvatarRing: {
    width: moderateScale(66),
    height: moderateScale(66),
    borderRadius: moderateScale(33),
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.85)'
  },
  patientAvatarBadge: {
    width: moderateScale(54),
    height: moderateScale(54),
    borderRadius: moderateScale(27),
    backgroundColor: '#0066FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  patientTextCol: {
    marginLeft: moderateScale(14),
    flex: 1
  },
  fieldLabel: {
    fontSize: fontScale(12),
    fontWeight: '500',
    color: '#47678E',
    fontFamily: 'PlusJakartaSans_500Medium',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  patientNameText: {
    fontSize: fontScale(17),
    fontWeight: '800',
    color: '#08214D',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.2,
    marginTop: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  patientIdText: {
    fontSize: fontScale(15),
    fontWeight: '800',
    color: '#08214D',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.1,
    marginTop: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12),
    marginBottom: moderateScale(10)
  },
  statBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: moderateScale(20),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    ...(Platform.OS === 'web' ? {
      backdropFilter: 'blur(12px)'
    } : {})
  },
  statIconBadge: {
    width: moderateScale(38),
    height: moderateScale(38),
    borderRadius: moderateScale(19),
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: moderateScale(10),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 1)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2
  },
  statTextCol: {
    flex: 1
  },
  statValueText: {
    fontSize: fontScale(16),
    fontWeight: '800',
    color: '#08214D',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    marginTop: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  detailCardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    borderRadius: moderateScale(20),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    marginBottom: moderateScale(10),
    ...(Platform.OS === 'web' ? {
      backdropFilter: 'blur(12px)'
    } : {})
  },
  doctorAvatarWrap: {
    position: 'relative',
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24)
  },
  doctorAvatarImage: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: '#DCE8F8'
  },
  pillTextCol: {
    flex: 1,
    marginLeft: moderateScale(12)
  },
  doctorNameText: {
    fontSize: fontScale(15.5),
    fontWeight: '800',
    color: '#08214D',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.2,
    marginTop: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  departmentText: {
    fontSize: fontScale(13),
    fontWeight: '600',
    color: '#1B3B6F',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    marginTop: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bluePillIconCircle: {
    width: moderateScale(38),
    height: moderateScale(38),
    borderRadius: moderateScale(19),
    backgroundColor: '#0066FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2
  },
  pillValueBold: {
    fontSize: fontScale(14.5),
    fontWeight: '800',
    color: '#08214D',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    marginTop: 2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  healthIssueInput: {
    fontSize: fontScale(14.5),
    fontWeight: '700',
    color: '#08214D',
    fontFamily: 'PlusJakartaSans_700Bold',
    paddingVertical: 2,
    paddingHorizontal: 0,
    marginTop: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  continueButtonWrapper: {
    width: '100%',
    height: moderateScale(52),
    borderRadius: moderateScale(26),
    overflow: 'hidden',
    shadowColor: '#002B7A',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 6,
    marginTop: moderateScale(6)
  },
  continueButton: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(8)
  },
  continueButtonText: {
    fontSize: fontScale(16),
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: 0.3,
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(20)
  },
  continueButtonArrow: {
    includeFontPadding: false,
    textAlignVertical: "center",
    alignSelf: 'center',
    marginTop: 0
  }
});
export default styles;