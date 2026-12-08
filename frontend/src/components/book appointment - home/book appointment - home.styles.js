import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isSmallDevice, moderateScale } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  topHeaderBar: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? moderateScale(50) : moderateScale(38),
    left: moderateScale(18),
    right: moderateScale(18),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20
  },
  backBtn: {
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: moderateScale(21),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0047AB',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  badge247: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0066FF',
    borderRadius: moderateScale(18),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(7),
    gap: 7,
    shadowColor: '#0047AB',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4
  },
  badge247IconWrap: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  badge247TextCol: {
    justifyContent: 'center'
  },
  badge247Title: {
    fontSize: fontScale(12),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    lineHeight: fontScale(15),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  badge247Sub: {
    fontSize: fontScale(10),
    fontWeight: '600',
    color: '#E2E8F0',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    lineHeight: fontScale(12),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  cardContentContainer: {
    position: 'absolute',
    top: hp(42),
    bottom: isSmallDevice ? hp(16) : hp(19),
    left: moderateScale(18),
    right: moderateScale(18),
    justifyContent: 'space-between',
    zIndex: 10
  },
  contentTop: {
    width: '100%',
    paddingTop: moderateScale(36)
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  titleColumn: {
    flex: 1,
    justifyContent: 'center'
  },
  hospitalName: {
    fontSize: fontScale(23),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  ratingColumn: {
    alignItems: 'center'
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    paddingVertical: moderateScale(5),
    paddingHorizontal: moderateScale(11),
    borderRadius: moderateScale(14),
    borderWidth: 1,
    borderColor: '#FDE68A'
  },
  ratingScore: {
    fontSize: fontScale(16),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  reviewsCountText: {
    fontSize: fontScale(11),
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    fontWeight: '500',
    marginTop: 3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginTop: moderateScale(12),
    marginBottom: moderateScale(14)
  },
  infoList: {
    gap: moderateScale(13)
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  infoIconWrap: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  infoText: {
    fontSize: fontScale(14.5),
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'PlusJakartaSans_700Bold',
    flex: 1,
    lineHeight: fontScale(20),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1
  },
  infoTextMuted: {
    fontSize: fontScale(14.5),
    fontWeight: '600',
    color: '#334155',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  hoursDotSeparator: {
    width: 3.5,
    height: 14,
    borderRadius: 2,
    backgroundColor: '#16A34A',
    marginHorizontal: 3
  },
  open24HoursText: {
    fontSize: fontScale(14.5),
    fontWeight: '800',
    color: '#16A34A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: moderateScale(8),
    marginBottom: moderateScale(6)
  },
  viewMapButton: {
    flex: 0.88,
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#0066FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(8),
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3
  },
  mapIconBadge: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4
  },
  viewMapText: {
    fontSize: fontScale(12.5),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.2,
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(16),
    flex: 1
  },
  bookAppointmentButton: {
    flex: 1.25,
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    overflow: 'hidden',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6
  },
  bookGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(8)
  },
  bookIconBadge: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4
  },
  bookButtonText: {
    fontSize: fontScale(13),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.2,
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(16),
    flex: 1
  },
  arrowCircleBadge: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4
  }
});
export default styles;