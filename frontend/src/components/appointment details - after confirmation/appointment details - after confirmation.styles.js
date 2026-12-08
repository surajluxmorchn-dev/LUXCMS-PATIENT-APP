import { StyleSheet } from 'react-native';
import { fontScale, hp, isNarrowDevice, isSmallDevice, moderateScale, scale, SCREEN_HEIGHT, SCREEN_WIDTH, wp } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  keyboardView: {
    flex: 1
  },
  content: {
    paddingTop: hp(10),
    paddingHorizontal: moderateScale(20),
    paddingBottom: moderateScale(32),
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center'
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(28)
  },
  backBtn: {
    padding: moderateScale(4)
  },
  titleWrapper: {
    flex: 1,
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: fontScale(23),
    fontWeight: '700',
    color: '#0F172A',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  placeholder: {
    width: moderateScale(34)
  },
  detailsCard: {
    gap: moderateScale(18),
    marginBottom: moderateScale(28),
    paddingHorizontal: moderateScale(2),
    marginTop: moderateScale(14)
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  detailLabel: {
    width: moderateScale(135),
    fontSize: fontScale(16.5),
    color: '#0F172A',
    fontWeight: '600',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  colon: {
    fontSize: fontScale(16.5),
    color: '#0F172A',
    fontWeight: '700',
    marginRight: moderateScale(14),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  detailValue: {
    flex: 1,
    fontSize: fontScale(16.5),
    color: '#0F172A',
    fontWeight: '700',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  healthIssueSection: {
    marginBottom: moderateScale(26)
  },
  sectionLabel: {
    fontSize: fontScale(18),
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: moderateScale(10),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  issueInput: {
    backgroundColor: '#BED8FB',
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    height: moderateScale(100),
    fontSize: fontScale(16),
    color: '#0F172A',
    fontWeight: '500',
    lineHeight: fontScale(22),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  continueButton: {
    height: moderateScale(52),
    borderRadius: moderateScale(26),
    backgroundColor: '#2F36C6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(6)
  },
  continueButtonText: {
    fontSize: fontScale(18),
    fontWeight: '700',
    color: '#FFFFFF',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  doctorProfileSection: {
    alignItems: 'center',
    marginTop: moderateScale(6),
    marginBottom: moderateScale(24)
  },
  doctorLargeAvatar: {
    width: moderateScale(88),
    height: moderateScale(88),
    borderRadius: moderateScale(44),
    borderWidth: 2.5,
    borderColor: '#B8CEF0',
    marginBottom: moderateScale(10)
  },
  doctorLargeName: {
    fontSize: fontScale(21),
    fontWeight: '700',
    color: '#0F172A',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  doctorLargeSpecialty: {
    fontSize: fontScale(15.5),
    fontWeight: '500',
    color: '#64748B',
    marginTop: moderateScale(3),
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  paymentValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12)
  },
  paidLabel: {
    fontSize: fontScale(15),
    fontWeight: '600',
    color: '#16A34A',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  paidAmount: {
    fontSize: fontScale(16.5),
    fontWeight: '700',
    color: '#0F172A',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  statusBadge: {
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(14),
    borderRadius: moderateScale(12),
    alignSelf: 'flex-start'
  },
  statusBadgeConfirmed: {
    backgroundColor: '#DCFCE7'
  },
  statusBadgeCompleted: {
    backgroundColor: '#E0F2FE'
  },
  statusBadgeCanceled: {
    backgroundColor: '#FEE2E2'
  },
  statusBadgeText: {
    fontSize: fontScale(14),
    fontWeight: '700',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  statusBadgeTextConfirmed: {
    color: '#16A34A'
  },
  statusBadgeTextCompleted: {
    color: '#0284C7'
  },
  statusBadgeTextCanceled: {
    color: '#DC2626'
  },
  addToCalendarButton: {
    height: moderateScale(54),
    borderRadius: moderateScale(14),
    backgroundColor: '#2F36C6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(30),
    shadowColor: '#2F36C6',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4
  },
  addToCalendarButtonText: {
    fontSize: fontScale(18),
    fontWeight: '700',
    color: '#FFFFFF',
    includeFontPadding: false,
    textAlignVertical: "center"
  }
});
export default styles;