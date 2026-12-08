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
  scrollContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: isNarrowDevice ? moderateScale(12) : moderateScale(16),
    paddingTop: isSmallDevice ? moderateScale(8) : moderateScale(14),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(110) : moderateScale(100),
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(22),
    shadowColor: '#002B7A',
    shadowOffset: {
      width: 0,
      height: 8
    },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: moderateScale(8)
  },
  hospitalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    backgroundColor: '#0A2540'
  },
  hospitalBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    flex: 1
  },
  hospitalIconCircle: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(14),
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  hospitalBrandText: {
    fontSize: fontScale(13),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.2,
    flex: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  doctorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(16),
    paddingBottom: moderateScale(14)
  },
  avatarRing: {
    width: moderateScale(66),
    height: moderateScale(66),
    borderRadius: moderateScale(33),
    borderWidth: 2,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginRight: moderateScale(14)
  },
  doctorAvatar: {
    width: moderateScale(58),
    height: moderateScale(58),
    borderRadius: moderateScale(29),
    backgroundColor: '#E2E8F0'
  },
  doctorCheckBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    backgroundColor: '#0066FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.8,
    borderColor: '#FFFFFF'
  },
  doctorInfoCol: {
    flex: 1
  },
  doctorName: {
    fontSize: fontScale(17),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  specialtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(3)
  },
  specialtyPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(2),
    borderRadius: moderateScale(6),
    marginRight: moderateScale(6)
  },
  specialtyText: {
    fontSize: fontScale(11),
    fontWeight: '700',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  qualificationText: {
    fontSize: fontScale(11),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(5),
    gap: moderateScale(4)
  },
  ratingNumber: {
    fontSize: fontScale(11.5),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  ratingCount: {
    fontSize: fontScale(11),
    fontWeight: '500',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#EEF2F6',
    marginHorizontal: moderateScale(16)
  },
  cardBody: {
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(14),
    paddingBottom: moderateScale(16)
  },
  sectionTag: {
    fontSize: fontScale(11),
    fontWeight: '800',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: moderateScale(10),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  scheduleDuoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
    marginBottom: moderateScale(14)
  },
  scheduleTile: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(10),
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    alignItems: 'center'
  },
  tileIconCircle: {
    width: moderateScale(34),
    height: moderateScale(34),
    borderRadius: moderateScale(17),
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(6)
  },
  tileTitle: {
    fontSize: fontScale(13),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  tileSub: {
    fontSize: fontScale(11),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    marginTop: moderateScale(2),
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  patientStrip: {
    backgroundColor: '#F8FAFC',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(11),
    paddingHorizontal: moderateScale(12),
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: moderateScale(14)
  },
  patientHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  patientNameCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8)
  },
  patientAvatarMini: {
    width: moderateScale(26),
    height: moderateScale(26),
    borderRadius: moderateScale(13),
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  patientNameText: {
    fontSize: fontScale(13.5),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  patientIdPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(3),
    borderRadius: moderateScale(6),
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  patientIdText: {
    fontSize: fontScale(10.5),
    fontWeight: '800',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  issueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: moderateScale(8),
    paddingTop: moderateScale(8),
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6'
  },
  issueTag: {
    fontSize: fontScale(11),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    marginRight: moderateScale(6),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  issueValue: {
    fontSize: fontScale(11.5),
    fontWeight: '700',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_700Bold',
    flex: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bookingChargeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(8),
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  bookingChargeLabel: {
    fontSize: fontScale(13),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bookingChargeValue: {
    fontSize: fontScale(13),
    fontWeight: '800',
    color: '#10B981',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  ctaContainer: {
    width: '100%',
    paddingBottom: moderateScale(4)
  },
  confirmButtonWrap: {
    width: '100%',
    height: moderateScale(52),
    borderRadius: moderateScale(26),
    overflow: 'hidden',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: moderateScale(6)
  },
  confirmGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(20)
  },
  confirmButtonText: {
    fontSize: fontScale(15.5),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.2,
    marginRight: moderateScale(12),
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(20)
  },
  arrowCircleIcon: {
    includeFontPadding: false,
    textAlignVertical: "center",
    marginTop: Platform.OS === 'android' ? 1.5 : 1
  },
  arrowCircle: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(15),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(6),
    paddingBottom: moderateScale(2)
  },
  securityText: {
    fontSize: fontScale(11),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  }
});
export default styles;