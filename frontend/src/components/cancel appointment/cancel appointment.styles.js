import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative'
  },
  bgAnimationsLayer: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none'
  },
  calendarIllustrationOverlay: {
    position: 'absolute',
    top: moderateScale(35),
    right: moderateScale(14),
    width: moderateScale(110),
    height: moderateScale(110)
  },
  redXPulseGlow: {
    position: 'absolute',
    top: moderateScale(90),
    right: moderateScale(74),
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    backgroundColor: 'rgba(239, 68, 68, 0.25)'
  },
  topHeartPulse: {
    position: 'absolute',
    top: moderateScale(24),
    right: moderateScale(28),
    width: moderateScale(26),
    height: moderateScale(26),
    alignItems: 'center',
    justifyContent: 'center'
  },
  bottomHeartPulse: {
    position: 'absolute',
    bottom: moderateScale(24),
    right: moderateScale(36),
    width: moderateScale(30),
    height: moderateScale(30),
    alignItems: 'center',
    justifyContent: 'center'
  },
  ecgLineGlow: {
    position: 'absolute',
    top: moderateScale(86),
    left: moderateScale(14),
    width: moderateScale(100),
    height: moderateScale(28),
    opacity: 0.8
  },
  plusIconTop1: {
    position: 'absolute',
    top: moderateScale(68),
    left: moderateScale(120),
    opacity: 0.8
  },
  plusIconTop2: {
    position: 'absolute',
    top: moderateScale(36),
    left: moderateScale(146),
    opacity: 0.7
  },
  bottomWaveDecor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: moderateScale(45)
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: isSmallDevice ? moderateScale(138) : Platform.OS === 'ios' ? moderateScale(176) : moderateScale(164),
    paddingHorizontal: isNarrowDevice ? moderateScale(14) : moderateScale(18),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(92) : moderateScale(80),
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  content: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-between'
  },
  mainContentWrap: {
    flex: 1,
    justifyContent: 'flex-start'
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: moderateScale(10)
  },
  backBtn: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)'
  },
  titleBlock: {
    marginBottom: moderateScale(10)
  },
  mainTitle: {
    fontSize: fontScale(23),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    lineHeight: fontScale(27),
    letterSpacing: -0.4,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  subtitle: {
    fontSize: fontScale(12.5),
    fontWeight: '500',
    color: '#475569',
    fontFamily: 'PlusJakartaSans_500Medium',
    marginTop: moderateScale(4),
    lineHeight: fontScale(16),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  titleAccentBar: {
    width: moderateScale(32),
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#0066FF',
    marginTop: moderateScale(6)
  },
  bookingCard: {
    borderRadius: moderateScale(16),
    paddingVertical: moderateScale(9),
    paddingHorizontal: moderateScale(13),
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(11),
    marginBottom: moderateScale(12),
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
    position: 'relative',
    overflow: 'hidden'
  },
  cardTopSpecular: {
    position: 'absolute',
    top: 0,
    left: moderateScale(14),
    right: moderateScale(14),
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 1
  },
  bookingIconBadge: {
    width: moderateScale(40),
    height: moderateScale(36),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.42,
    shadowRadius: 6,
    elevation: 5,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)'
  },
  badgeSpecular: {
    position: 'absolute',
    top: 1,
    left: 4,
    right: 4,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.48)'
  },
  bookingDivider: {
    width: 1.5,
    height: moderateScale(26),
    backgroundColor: 'rgba(147, 197, 253, 0.7)'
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
    backgroundColor: '#0066FF'
  },
  bookingLabel: {
    fontSize: fontScale(10),
    fontWeight: '800',
    color: '#475569',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  bookingIdValue: {
    fontSize: fontScale(15),
    fontWeight: '800',
    color: '#0A2540',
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
    borderRadius: moderateScale(9),
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 1.5
    },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2
  },
  bookingCopyText: {
    fontSize: fontScale(11),
    fontWeight: '700',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  reasonSection: {
    marginBottom: moderateScale(12)
  },
  reasonHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    paddingLeft: moderateScale(2),
    marginBottom: moderateScale(9)
  },
  reasonHeaderBadge: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(7),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2
  },
  reasonSectionTitle: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  dropdownPillBtn: {
    height: moderateScale(40),
    borderRadius: moderateScale(12),
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(14),
    borderWidth: 1.2,
    borderColor: '#BFDBFE',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: moderateScale(10)
  },
  dropdownBtnText: {
    fontSize: fontScale(13),
    fontWeight: '600',
    color: '#1E293B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  reasonCard: {
    backgroundColor: 'rgba(235, 245, 255, 0.88)',
    borderRadius: moderateScale(15),
    padding: moderateScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: moderateScale(10)
  },
  reasonOptionsCol: {
    flex: 1,
    gap: moderateScale(8)
  },
  reasonOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    paddingVertical: 1
  },
  reasonCircleCheck: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1.2,
    borderColor: '#93C5FD'
  },
  reasonCircleSelected: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 1.5
    },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 3,
    overflow: 'hidden'
  },
  reasonOptionText: {
    fontSize: fontScale(12.5),
    fontWeight: '600',
    color: '#334155',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  reasonOptionTextSelected: {
    color: '#0A2540',
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  miniCalendarContainer: {
    width: moderateScale(66),
    height: moderateScale(66),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: moderateScale(6),
    position: 'relative'
  },
  binderRing1: {
    position: 'absolute',
    top: 0,
    left: moderateScale(20),
    width: 4,
    height: 8,
    borderRadius: 2,
    backgroundColor: '#94A3B8',
    zIndex: 10
  },
  binderRing2: {
    position: 'absolute',
    top: 0,
    right: moderateScale(20),
    width: 4,
    height: 8,
    borderRadius: 2,
    backgroundColor: '#94A3B8',
    zIndex: 10
  },
  miniCalendarCard: {
    width: moderateScale(54),
    height: moderateScale(54),
    borderRadius: moderateScale(11),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
    overflow: 'hidden'
  },
  miniCalendarHeader: {
    width: '100%',
    height: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center'
  },
  miniCalendarHeaderText: {
    fontSize: fontScale(7.5),
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  miniCalendarBody: {
    flex: 1,
    width: '100%',
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center'
  },
  miniGridRow: {
    flexDirection: 'row',
    gap: moderateScale(3.5),
    marginVertical: 1
  },
  miniGridDot: {
    width: moderateScale(5.5),
    height: moderateScale(5.5),
    borderRadius: 1.5
  },
  miniClockBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.8,
    borderColor: '#FFFFFF',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
    overflow: 'hidden'
  },
  warningCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: moderateScale(13),
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
    borderWidth: 1,
    borderColor: '#FDE68A',
    shadowColor: '#F59E0B',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: moderateScale(10),
    position: 'relative'
  },
  warningIconCircle: {
    width: moderateScale(26),
    height: moderateScale(26),
    borderRadius: moderateScale(13),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F59E0B',
    shadowOffset: {
      width: 0,
      height: 1.5
    },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 2,
    overflow: 'hidden'
  },
  warningTextWrap: {
    flex: 1
  },
  warningNoticeText: {
    fontSize: fontScale(11.5),
    fontWeight: '500',
    color: '#92400E',
    fontFamily: 'PlusJakartaSans_500Medium',
    lineHeight: fontScale(15),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  warningSparkles: {
    position: 'absolute',
    top: 4,
    right: 8
  },
  bottomSection: {
    width: '100%',
    paddingTop: moderateScale(6),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(16) : moderateScale(10),
    marginBottom: moderateScale(18)
  },
  swipeTrackWrapper: {
    width: '100%',
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    shadowColor: '#DC2626',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6
  },
  swipeTrack: {
    flex: 1,
    borderRadius: moderateScale(25),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.45)'
  },
  swipeProgressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: moderateScale(25),
    overflow: 'hidden'
  },
  swipeLabelRow: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: moderateScale(48),
    right: moderateScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(6)
  },
  swipeLabelText: {
    fontSize: fontScale(14),
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: 0.3,
    includeFontPadding: false,
    textAlignVertical: "center",
    lineHeight: fontScale(18)
  },
  chevronsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 0
  },
  chevronsIcon: {
    includeFontPadding: false,
    textAlignVertical: "center",
    alignSelf: 'center'
  },
  swipeThumb: {
    position: 'absolute',
    left: moderateScale(4),
    top: (moderateScale(50) - moderateScale(42)) / 2,
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: moderateScale(21),
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },
  swipeThumbGradient: {
    width: '100%',
    height: '100%',
    borderRadius: moderateScale(21),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF'
  },
  cancelButtonWrapper: {
    width: '100%',
    alignItems: 'center',
    position: 'relative'
  },
  cancelButton: {
    width: '100%',
    height: moderateScale(48),
    borderRadius: moderateScale(24),
    backgroundColor: '#EF4444',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(14),
    shadowColor: '#DC2626',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.38,
    shadowRadius: 10,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden'
  },
  cancelBtnSpecular: {
    position: 'absolute',
    top: 1,
    left: moderateScale(16),
    right: moderateScale(16),
    height: moderateScale(10),
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.28)'
  },
  cancelIconBadge: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(14),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.18,
    shadowRadius: 3,
    elevation: 3
  },
  cancelBtnDivider: {
    width: 1.2,
    height: moderateScale(20),
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    marginHorizontal: moderateScale(10)
  },
  cancelButtonText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: fontScale(14.5),
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  cancelChevronBadge: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)'
  },
  touchRipple: {
    position: 'absolute',
    right: moderateScale(14),
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)'
  },
  fingerTouchIndicator: {
    position: 'absolute',
    right: -2,
    bottom: -16,
    width: moderateScale(38),
    height: moderateScale(38),
    pointerEvents: 'none'
  },
  modalBackdrop: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(22)
  },
  modalCard: {
    width: '100%',
    maxWidth: moderateScale(330),
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(24),
    paddingVertical: moderateScale(22),
    paddingHorizontal: moderateScale(20),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12
    },
    shadowOpacity: 0.28,
    shadowRadius: 24,
    elevation: 12,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.95)'
  },
  modalIconCircle: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(28),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(14),
    shadowColor: '#EF4444',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3
  },
  modalTitle: {
    fontSize: fontScale(18),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    marginBottom: moderateScale(8),
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  modalMessage: {
    fontSize: fontScale(13),
    fontWeight: '500',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    textAlign: 'center',
    lineHeight: fontScale(18.5),
    marginBottom: moderateScale(18),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  modalBookingHighlight: {
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  modalInputWrap: {
    width: '100%',
    marginBottom: moderateScale(16),
    gap: moderateScale(6)
  },
  modalInputInstruction: {
    fontSize: fontScale(12.5),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  modalKeywordHighlight: {
    fontWeight: '800',
    color: '#DC2626',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  modalConfirmInput: {
    width: '100%',
    height: moderateScale(42),
    borderRadius: moderateScale(12),
    backgroundColor: '#F8FAFC',
    borderWidth: 1.2,
    borderColor: '#E2E8F0',
    paddingHorizontal: moderateScale(14),
    fontSize: fontScale(14),
    fontWeight: '700',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_700Bold',
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  modalConfirmInputValid: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
    color: '#DC2626'
  },
  modalActionsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12)
  },
  modalCancelBtn: {
    flex: 1,
    height: moderateScale(42),
    borderRadius: moderateScale(13),
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  modalCancelText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#475569',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  modalConfirmBtn: {
    flex: 1,
    height: moderateScale(42),
    borderRadius: moderateScale(13),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#EF4444',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
    overflow: 'hidden'
  },
  modalConfirmBtnDisabled: {
    shadowOpacity: 0,
    elevation: 0
  },
  modalConfirmGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalConfirmText: {
    fontSize: fontScale(13.5),
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  modalConfirmTextDisabled: {
    color: '#94A3B8'
  }
});
export default styles;