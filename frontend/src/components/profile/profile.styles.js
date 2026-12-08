import { Platform, StyleSheet } from 'react-native';
import { fontScale, moderateScale } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: Platform.OS === 'ios' ? moderateScale(48) : moderateScale(36),
    paddingHorizontal: moderateScale(16),
    paddingBottom: Platform.OS === 'ios' ? moderateScale(114) : moderateScale(102)
  },
  content: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center'
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(14),
    paddingHorizontal: moderateScale(2)
  },
  headerGlassBtn: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  headerGlassPlaceholder: {
    width: moderateScale(40)
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: moderateScale(8)
  },
  headerMainTitle: {
    fontSize: fontScale(21),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  headerSubtitle: {
    fontSize: fontScale(12.5),
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.85)',
    fontFamily: 'PlusJakartaSans_500Medium',
    marginTop: moderateScale(2),
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  avatarSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(6),
    marginBottom: moderateScale(10)
  },
  avatarRing: {
    width: moderateScale(114),
    height: moderateScale(114),
    borderRadius: moderateScale(57),
    borderWidth: 3.5,
    borderColor: '#FFFFFF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#38BDF8',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8
  },
  avatarImg: {
    width: moderateScale(106),
    height: moderateScale(106),
    borderRadius: moderateScale(53)
  },
  cameraBadge: {
    position: 'absolute',
    bottom: moderateScale(2),
    right: moderateScale(2),
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(15),
    backgroundColor: '#0066FF',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4
  },
  identitySection: {
    alignItems: 'center',
    marginBottom: moderateScale(14)
  },
  patientName: {
    fontSize: fontScale(23),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: -0.3,
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  patientIdPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(7),
    backgroundColor: '#DBEAFE',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: moderateScale(6),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(18),
    marginTop: moderateScale(6),
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1.5
  },
  patientIdIconWrap: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  patientIdIcon: {
    includeFontPadding: false,
    textAlignVertical: 'center'
  },
  patientIdText: {
    fontSize: fontScale(12.5),
    fontWeight: '800',
    color: '#0066FF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.3,
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(16),
    paddingVertical: 0
  },
  cardsContainer: {
    width: '100%',
    gap: moderateScale(10),
    marginBottom: moderateScale(14)
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(18),
    paddingVertical: moderateScale(11),
    paddingHorizontal: moderateScale(14),
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2
  },
  cardIconBadge: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(14),
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardDivider: {
    width: 1,
    height: moderateScale(28),
    backgroundColor: '#E2E8F0',
    marginHorizontal: moderateScale(14)
  },
  cardTextCol: {
    flex: 1,
    justifyContent: 'center'
  },
  cardLabel: {
    fontSize: fontScale(12),
    fontWeight: '500',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_500Medium',
    letterSpacing: 0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  cardValue: {
    fontSize: fontScale(14.5),
    fontWeight: '800',
    color: '#0F172A',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    marginTop: moderateScale(2),
    letterSpacing: -0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  editBtnWrapper: {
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
    marginTop: moderateScale(-6),
    marginBottom: moderateScale(10)
  },
  editBtnGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(20),
    position: 'relative',
    overflow: 'hidden'
  },
  btnSpecular: {
    position: 'absolute',
    top: 1,
    left: moderateScale(24),
    right: moderateScale(24),
    height: moderateScale(9),
    borderRadius: moderateScale(4.5),
    backgroundColor: 'rgba(255, 255, 255, 0.28)'
  },
  editBtnLeftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10)
  },
  editBtnText: {
    fontSize: fontScale(15.5),
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: 'center'
  }
});
export default styles;