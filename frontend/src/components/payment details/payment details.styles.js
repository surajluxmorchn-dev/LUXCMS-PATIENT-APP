import { Platform, StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: isNarrowDevice ? moderateScale(12) : moderateScale(18),
    paddingTop: isSmallDevice ? moderateScale(18) : moderateScale(26),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(96) : moderateScale(84),
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  topHeaderRow: {
    paddingTop: Platform.OS === 'ios' ? isSmallDevice ? moderateScale(44) : moderateScale(52) : isSmallDevice ? moderateScale(32) : moderateScale(40),
    paddingHorizontal: moderateScale(20),
    paddingBottom: moderateScale(8),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    zIndex: 20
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
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)'
  },
  headerTitle: {
    fontSize: isNarrowDevice ? fontScale(17.5) : fontScale(19),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  headerRightPlaceholder: {
    width: moderateScale(38)
  },
  contentWrap: {
    width: '100%',
    gap: isSmallDevice ? moderateScale(10) : moderateScale(13),
    marginBottom: moderateScale(16)
  },
  billCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(4)
  },
  billLabel: {
    fontSize: fontScale(13.5),
    fontWeight: '600',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  billValue: {
    fontSize: fontScale(14.5),
    fontWeight: '700',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  billDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: moderateScale(4)
  },
  totalPayableBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(11),
    paddingHorizontal: moderateScale(16),
    marginTop: moderateScale(8)
  },
  totalLabel: {
    fontSize: fontScale(14.5),
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  totalValue: {
    fontSize: fontScale(18),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  methodsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: moderateScale(20),
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    gap: moderateScale(8)
  },
  methodSectionTitle: {
    fontSize: fontScale(14),
    fontWeight: '800',
    color: '#0A2540',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    marginBottom: moderateScale(2),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  methodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12),
    paddingVertical: moderateScale(9),
    paddingHorizontal: moderateScale(10),
    borderRadius: moderateScale(14),
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  methodOptionSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0066FF'
  },
  methodIconBadge: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(10),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  methodTextWrap: {
    flex: 1
  },
  methodLabel: {
    fontSize: fontScale(13.5),
    fontWeight: '600',
    color: '#475569',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  methodLabelSelected: {
    color: '#0A2540',
    fontWeight: '700',
    fontFamily: 'PlusJakartaSans_700Bold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  popularBadge: {
    backgroundColor: '#0066FF',
    paddingHorizontal: moderateScale(7),
    paddingVertical: moderateScale(2.5),
    borderRadius: moderateScale(6),
    marginRight: moderateScale(6)
  },
  popularBadgeText: {
    color: '#FFFFFF',
    fontSize: fontScale(9.5),
    fontWeight: '800',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  radioOuter: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    borderWidth: 1.8,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center'
  },
  radioOuterSelected: {
    borderColor: '#0066FF'
  },
  radioInner: {
    width: moderateScale(9),
    height: moderateScale(9),
    borderRadius: moderateScale(4.5),
    backgroundColor: '#0066FF'
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    gap: moderateScale(8),
    marginTop: -moderateScale(6),
    marginBottom: moderateScale(14)
  },
  payButtonWrapper: {
    width: '100%',
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    overflow: 'hidden',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 6
  },
  payButton: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(8)
  },
  payButtonText: {
    fontSize: fontScale(15.5),
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  secureBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(5)
  },
  secureBadgeText: {
    fontSize: fontScale(11),
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    includeFontPadding: false,
    textAlignVertical: "center"
  }
});
export default styles;