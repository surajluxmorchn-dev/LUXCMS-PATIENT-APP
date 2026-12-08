import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  scrollContent: {
    paddingHorizontal: isNarrowDevice ? moderateScale(14) : moderateScale(20),
    paddingTop: Platform.OS === 'ios' ? isSmallDevice ? moderateScale(60) : moderateScale(88) : isSmallDevice ? moderateScale(48) : moderateScale(72),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(24) : moderateScale(16),
    justifyContent: 'space-between',
    minHeight: '100%',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  mainContent: {
    flex: 1
  },
  topBadgeSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(8),
    marginBottom: moderateScale(16),
    position: 'relative'
  },
  glowAura: {
    position: 'absolute',
    width: moderateScale(148),
    height: moderateScale(148),
    borderRadius: moderateScale(74),
    backgroundColor: 'rgba(34, 197, 94, 0.22)'
  },
  particlesContainer: {
    position: 'absolute',
    width: moderateScale(180),
    height: moderateScale(180),
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none'
  },
  particleDot: {
    position: 'absolute',
    borderRadius: 999
  },
  particle1: {
    top: moderateScale(4),
    left: moderateScale(24),
    width: moderateScale(15),
    height: moderateScale(15),
    backgroundColor: '#86EFAC',
    opacity: 0.85
  },
  particle2: {
    top: moderateScale(8),
    right: moderateScale(26),
    width: moderateScale(13),
    height: moderateScale(13),
    backgroundColor: '#4ADE80',
    opacity: 0.85
  },
  particle3: {
    bottom: moderateScale(24),
    left: moderateScale(14),
    width: moderateScale(9),
    height: moderateScale(9),
    backgroundColor: '#34D399',
    opacity: 0.75
  },
  particle4: {
    bottom: moderateScale(26),
    right: moderateScale(20),
    width: moderateScale(11),
    height: moderateScale(11),
    backgroundColor: '#86EFAC',
    opacity: 0.75
  },
  particle5: {
    top: moderateScale(60),
    left: moderateScale(4),
    width: moderateScale(7),
    height: moderateScale(7),
    backgroundColor: '#A7F3D0',
    opacity: 0.7
  },
  particle6: {
    top: moderateScale(54),
    right: moderateScale(6),
    width: moderateScale(9),
    height: moderateScale(9),
    backgroundColor: '#4ADE80',
    opacity: 0.7
  },
  greenSuccessCircle: {
    width: moderateScale(118),
    height: moderateScale(118),
    borderRadius: moderateScale(59),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#16A34A',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
    borderWidth: 3.5,
    borderColor: '#FFFFFF',
    position: 'relative'
  },
  circleSpecular: {
    position: 'absolute',
    top: 3,
    left: moderateScale(20),
    right: moderateScale(20),
    height: moderateScale(16),
    borderRadius: moderateScale(8),
    backgroundColor: 'rgba(255, 255, 255, 0.28)'
  },
  shieldIconContainer: {
    width: moderateScale(54),
    height: moderateScale(54),
    alignItems: 'center',
    justifyContent: 'center'
  },
  titleBlock: {
    alignItems: 'center',
    marginTop: moderateScale(12)
  },
  mainTitle: {
    fontSize: fontScale(22),
    fontWeight: '800',
    color: '#16A34A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  subtitle: {
    fontSize: fontScale(13),
    fontWeight: '600',
    color: '#22C55E',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    marginTop: moderateScale(3),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bookingCard: {
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(9),
    paddingHorizontal: moderateScale(13),
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(11),
    marginBottom: moderateScale(14),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    shadowColor: '#16A34A',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
    overflow: 'hidden'
  },
  bookingIconBadge: {
    width: moderateScale(38),
    height: moderateScale(34),
    borderRadius: moderateScale(11),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#16A34A',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.28,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
    overflow: 'hidden'
  },
  badgeSpecular: {
    position: 'absolute',
    top: 1,
    left: 4,
    right: 4,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(255, 255, 255, 0.45)'
  },
  bookingDivider: {
    width: 1.2,
    height: moderateScale(24),
    backgroundColor: '#BBF7D0'
  },
  bookingTextCol: {
    flex: 1,
    justifyContent: 'center',
    gap: 1.5
  },
  bookingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(5)
  },
  bookingDot: {
    width: moderateScale(5),
    height: moderateScale(5),
    borderRadius: moderateScale(2.5),
    backgroundColor: '#16A34A'
  },
  bookingLabel: {
    fontSize: fontScale(10),
    fontWeight: '800',
    color: '#15803D',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bookingIdValue: {
    fontSize: fontScale(15),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.4,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bookingCopyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
    paddingVertical: moderateScale(5),
    paddingHorizontal: moderateScale(9),
    borderRadius: moderateScale(8),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    shadowColor: '#16A34A',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1
  },
  bookingCopyText: {
    fontSize: fontScale(11),
    fontWeight: '700',
    color: '#16A34A',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  doctorCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: moderateScale(18),
    padding: moderateScale(13),
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(13),
    marginBottom: moderateScale(24),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3
  },
  doctorAvatarWrap: {
    width: moderateScale(64),
    height: moderateScale(64),
    borderRadius: moderateScale(16),
    overflow: 'hidden',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE'
  },
  doctorAvatar: {
    width: '100%',
    height: '100%'
  },
  doctorInfoCol: {
    flex: 1,
    justifyContent: 'center'
  },
  doctorName: {
    fontSize: fontScale(15.5),
    fontWeight: '800',
    color: '#1E293B',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  specialtyBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(3),
    borderRadius: moderateScale(6),
    alignSelf: 'flex-start',
    marginTop: moderateScale(4)
  },
  specialtyBadgeText: {
    fontSize: fontScale(11),
    fontWeight: '700',
    color: '#4F46E5',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  qualificationText: {
    fontSize: fontScale(11.5),
    fontWeight: '500',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    marginTop: moderateScale(3),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  sectionBlock: {
    marginBottom: moderateScale(18)
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    marginBottom: moderateScale(10),
    paddingLeft: moderateScale(2)
  },
  sectionIconWrap: {
    width: moderateScale(22),
    height: moderateScale(22),
    alignItems: 'center',
    justifyContent: 'center'
  },
  sectionHeaderTitle: {
    fontSize: fontScale(14),
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  scheduleThreeCol: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(13),
    paddingHorizontal: moderateScale(14),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2
  },
  scheduleCol: {
    flex: 1
  },
  scheduleColCenter: {
    flex: 1,
    alignItems: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#F1F5F9',
    paddingHorizontal: moderateScale(4)
  },
  scheduleColRight: {
    flex: 1.1,
    alignItems: 'flex-end'
  },
  scheduleLabel: {
    fontSize: fontScale(11),
    fontWeight: '500',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  scheduleValue: {
    fontSize: fontScale(13),
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'PlusJakartaSans_700Bold',
    marginTop: moderateScale(3),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  scheduleValueBooking: {
    fontSize: fontScale(12.5),
    fontWeight: '800',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    marginTop: moderateScale(3),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  locationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(14),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2
  },
  hospitalNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6)
  },
  bulletDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: '#0066FF'
  },
  hospitalNameText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#1E293B',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  hospitalAddressText: {
    fontSize: fontScale(11.5),
    fontWeight: '500',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    lineHeight: fontScale(16.5),
    marginTop: moderateScale(4),
    paddingLeft: moderateScale(12),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bottomSection: {
    paddingTop: moderateScale(8),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(98) : moderateScale(86)
  },
  viewAppointmentBtn: {
    width: '100%',
    height: moderateScale(50),
    borderRadius: moderateScale(16),
    backgroundColor: '#0066FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 5
    },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden'
  },
  btnSpecular: {
    position: 'absolute',
    top: 1,
    left: moderateScale(20),
    right: moderateScale(20),
    height: moderateScale(9),
    borderRadius: moderateScale(4.5),
    backgroundColor: 'rgba(255, 255, 255, 0.32)'
  },
  viewAppointmentBtnText: {
    color: '#FFFFFF',
    fontSize: fontScale(15.5),
    fontWeight: '800',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  }
});
export default styles;