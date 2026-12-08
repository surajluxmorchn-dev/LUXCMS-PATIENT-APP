import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center'
  },
  fixedScreen: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    paddingTop: Platform.OS === 'ios' ? isSmallDevice ? moderateScale(48) : moderateScale(68) : isSmallDevice ? moderateScale(38) : moderateScale(54),
    paddingHorizontal: isNarrowDevice ? moderateScale(12) : moderateScale(16),
    paddingBottom: moderateScale(16),
    justifyContent: 'flex-start'
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: isSmallDevice ? moderateScale(10) : moderateScale(16),
    paddingHorizontal: moderateScale(2)
  },
  backBtn: {
    width: moderateScale(38),
    height: moderateScale(38),
    borderRadius: moderateScale(19),
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.85)'
  },
  titleWrapper: {
    flex: 1,
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: fontScale(18),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  headerDoctorSubtitle: {
    fontSize: fontScale(12.5),
    fontWeight: '700',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_700Bold',
    marginTop: moderateScale(2),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  placeholder: {
    width: moderateScale(38)
  },
  contentWrap: {
    flex: 1,
    justifyContent: 'flex-start',
    marginTop: moderateScale(4)
  },
  horizonSection: {
    marginTop: moderateScale(4),
    marginBottom: moderateScale(12)
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(6),
    paddingHorizontal: moderateScale(2)
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6)
  },
  sectionTitle: {
    fontSize: fontScale(13),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  sectionHint: {
    fontSize: fontScale(11),
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  horizonStrip: {
    paddingHorizontal: moderateScale(2),
    paddingBottom: moderateScale(2),
    gap: moderateScale(8)
  },
  horizonCard: {
    width: moderateScale(52),
    height: moderateScale(60),
    borderRadius: moderateScale(14),
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(3),
    paddingVertical: moderateScale(6),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2
  },
  horizonCardSelected: {
    backgroundColor: '#0066FF',
    borderColor: '#0066FF',
    shadowColor: '#0066FF',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5
  },
  horizonCardDisabled: {
    backgroundColor: 'rgba(248, 250, 252, 0.7)',
    borderColor: 'rgba(226, 232, 240, 0.6)'
  },
  horizonDayLabel: {
    fontSize: fontScale(9),
    fontWeight: '700',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: 0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  horizonDayLabelSelected: {
    color: 'rgba(255, 255, 255, 0.9)'
  },
  horizonDateNumber: {
    fontSize: fontScale(16),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  horizonDateNumberSelected: {
    color: '#FFFFFF'
  },
  horizonTextDisabled: {
    color: '#CBD5E1'
  },
  calendarCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: moderateScale(22),
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(12),
    paddingBottom: moderateScale(14),
    marginTop: moderateScale(8),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3
  },
  calendarHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(10)
  },
  monthPillContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(4),
    paddingVertical: moderateScale(2),
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  monthNavBtn: {
    width: moderateScale(28),
    height: moderateScale(28),
    alignItems: 'center',
    justifyContent: 'center'
  },
  monthNavChevron: {
    includeFontPadding: false,
    textAlignVertical: "center",
    marginTop: Platform.OS === 'android' ? 1.5 : 1
  },
  monthTitleWrapper: {
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center'
  },
  monthTitleText: {
    fontSize: fontScale(14),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  weekdaysHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(8),
    paddingBottom: moderateScale(6),
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  weekdayText: {
    fontSize: fontScale(10.5),
    fontWeight: '700',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  sundayHeaderText: {
    color: '#94A3B8'
  },
  daysMatrix: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    rowGap: moderateScale(6)
  },
  daySlot: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  regularDayBadge: {
    width: moderateScale(34),
    height: moderateScale(34),
    borderRadius: moderateScale(11),
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  regularDayNumber: {
    fontSize: fontScale(13),
    fontWeight: '700',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  sundayDayBadge: {
    backgroundColor: '#F8FAFC',
    borderColor: 'transparent',
    opacity: 0.45
  },
  sundayDayNumber: {
    color: '#94A3B8',
    fontWeight: '600'
  },
  selectedDayBadge: {
    width: moderateScale(34),
    height: moderateScale(34),
    borderRadius: moderateScale(11),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4
  },
  selectedDayNumber: {
    fontSize: fontScale(13.5),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bottomDock: {
    width: '100%',
    alignItems: 'center',
    marginTop: moderateScale(18),
    paddingBottom: moderateScale(8)
  },
  ctaButton: {
    width: '84%',
    maxWidth: moderateScale(310),
    height: moderateScale(45),
    borderRadius: moderateScale(22.5),
    overflow: 'hidden',
    alignSelf: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4
  },
  ctaButtonDisabled: {
    shadowOpacity: 0,
    elevation: 0
  },
  ctaGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(8),
    paddingHorizontal: moderateScale(16)
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: fontScale(14),
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: 0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  ctaArrowCircle: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center'
  }
});
export default styles;