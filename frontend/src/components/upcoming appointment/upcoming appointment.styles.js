import { Platform, StyleSheet } from 'react-native';
import { fontScale, moderateScale } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  content: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? moderateScale(50) : moderateScale(38),
    paddingHorizontal: moderateScale(16),
    width: '100%',
    alignSelf: 'center'
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },
  headerCircleBtn: {
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: moderateScale(21),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0047AB',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  headerPlaceholder: {
    width: moderateScale(42),
    height: moderateScale(42)
  },
  headerTitle: {
    fontSize: fontScale(20),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.2,
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  tabsWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(24),
    padding: 3,
    marginBottom: moderateScale(16),
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    shadowColor: '#0047AB',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    height: moderateScale(48)
  },
  tabButton: {
    flex: 1,
    height: '100%',
    borderRadius: 21,
    justifyContent: 'center'
  },
  tabButtonActive: {
    flex: 1.35,
    borderRadius: 21,
    overflow: 'hidden',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2
  },
  activeTabGradient: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    paddingHorizontal: 6
  },
  inactiveTabContent: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4
  },
  tabIcon: {
    marginRight: 4,
    alignSelf: 'center'
  },
  tabText: {
    fontSize: fontScale(11.5),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(15)
  },
  activeTabText: {
    fontSize: fontScale(11.5),
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(15)
  },
  inactiveTabText: {
    fontSize: fontScale(11.5),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(15)
  },
  tabCountBadge: {
    minWidth: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    marginLeft: 3
  },
  tabCountText: {
    fontSize: fontScale(9.5),
    fontWeight: '800',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  tabDivider: {
    width: 1.2,
    height: 20,
    backgroundColor: '#CBD5E1'
  },
  listContent: {
    paddingBottom: Platform.OS === 'ios' ? 104 : 96
  },
  appointmentCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: moderateScale(24),
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(16),
    marginBottom: moderateScale(16),
    borderWidth: 2,
    borderColor: '#CBD5E1',
    shadowColor: '#002B7A',
    shadowOffset: {
      width: 0,
      height: 8
    },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  avatarOuterRing: {
    width: moderateScale(66),
    height: moderateScale(66),
    borderRadius: moderateScale(33),
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  doctorAvatar: {
    width: moderateScale(58),
    height: moderateScale(58),
    borderRadius: moderateScale(29),
    backgroundColor: '#E2E8F0'
  },
  avatarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    backgroundColor: '#0066FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.8,
    borderColor: '#FFFFFF'
  },
  doctorDetailsCol: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center'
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
  doctorSpecialty: {
    fontSize: fontScale(12),
    fontWeight: '500',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    marginTop: 2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12
  },
  statusBadgeUpcoming: {
    backgroundColor: '#DCFCE7'
  },
  statusBadgeCompleted: {
    backgroundColor: '#EFF6FF'
  },
  statusBadgeCanceled: {
    backgroundColor: '#FEE2E2'
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3
  },
  statusDotUpcoming: {
    backgroundColor: '#16A34A'
  },
  statusDotCompleted: {
    backgroundColor: '#0066FF'
  },
  statusDotCanceled: {
    backgroundColor: '#DC2626'
  },
  statusText: {
    fontSize: fontScale(11),
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  statusTextUpcoming: {
    color: '#16A34A'
  },
  statusTextCompleted: {
    color: '#0066FF'
  },
  statusTextCanceled: {
    color: '#DC2626'
  },
  scheduleGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(8),
    marginTop: moderateScale(13),
    borderWidth: 1.2,
    borderColor: '#CBD5E1'
  },
  scheduleDateCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1.25,
    overflow: 'hidden'
  },
  scheduleTimeCol: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 0.95
  },
  scheduleHospitalCol: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1.15,
    overflow: 'hidden'
  },
  scheduleColIcon: {
    marginRight: moderateScale(4),
    alignSelf: 'center'
  },
  scheduleDivider: {
    width: 1,
    height: moderateScale(26),
    backgroundColor: '#CBD5E1',
    marginHorizontal: moderateScale(4)
  },
  scheduleTextWrap: {
    justifyContent: 'center',
    flexShrink: 1
  },
  dateBold: {
    fontSize: fontScale(11),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    lineHeight: fontScale(14),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  dayLight: {
    fontSize: fontScale(9.5),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    lineHeight: fontScale(12),
    marginTop: 1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  timeBold: {
    fontSize: fontScale(11),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    lineHeight: fontScale(14),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  hospitalBold: {
    fontSize: fontScale(10.5),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    lineHeight: fontScale(14),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#EFF6FF',
    borderRadius: 13,
    paddingVertical: 7,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#DBEAFE'
  },
  statusBannerText: {
    fontSize: fontScale(12),
    fontWeight: '700',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12
  },
  rescheduleBtnWrap: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 3
  },
  rescheduleBtn: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  rescheduleIcon: {
    marginRight: 6
  },
  rescheduleBtnText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: 'center'
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#FCA5A5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelIcon: {
    marginRight: 6
  },
  cancelBtnText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#EF4444',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: 'center'
  },
  completedBottomBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCFCE7',
    borderWidth: 1.2,
    borderColor: '#BBF7D0',
    borderRadius: 22,
    height: 44,
    marginTop: 12
  },
  completedBottomText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#16A34A',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(18)
  },
  canceledBottomBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1.2,
    borderColor: '#FECACA',
    borderRadius: 22,
    height: 44,
    marginTop: 12
  },
  canceledBottomText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#DC2626',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(18)
  },
  bottomStatusIcon: {
    marginRight: 6,
    alignSelf: 'center',
    marginTop: Platform.OS === 'android' ? 0.5 : 0
  },
  viewDetailsBtn: {
    marginTop: 12,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  viewDetailsBtnText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  emptyText: {
    fontSize: fontScale(14),
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    includeFontPadding: false,
    textAlignVertical: "center"
  }
});
export default styles;