import { Platform, StyleSheet } from 'react-native';
import { fontScale, moderateScale, scale } from '../../utils/responsive';
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  content: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? moderateScale(48) : moderateScale(38),
    paddingHorizontal: moderateScale(16),
    paddingBottom: moderateScale(20),
    width: '100%',
    alignSelf: 'center'
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(8)
  },
  backBtn: {
    width: moderateScale(42),
    height: moderateScale(42),
    borderRadius: moderateScale(21),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 3
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },
  headerTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: fontScale(22),
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.3,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  headerSubtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(13.5),
    fontWeight: '500',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: fontScale(19),
    letterSpacing: 0.1,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: moderateScale(24),
    paddingHorizontal: moderateScale(14),
    height: moderateScale(48),
    marginBottom: moderateScale(16),
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2
  },
  searchIcon: {
    marginRight: 8
  },
  searchInput: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: fontScale(14),
    color: '#0F172A',
    paddingVertical: 0,
    height: '100%',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  filterBtn: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    marginLeft: 6
  },
  listContent: {
    paddingBottom: moderateScale(24)
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: moderateScale(12)
  },
  card: {
    width: '31.4%',
    minHeight: moderateScale(126),
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: moderateScale(22),
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: moderateScale(10),
    paddingHorizontal: 4,
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 4
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3
  },
  selectedCard: {
    borderColor: '#0066FF',
    backgroundColor: '#FFFFFF',
    shadowOpacity: 0.22
  },
  cardIconBox: {
    width: moderateScale(56),
    height: moderateScale(56),
    borderRadius: moderateScale(16),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
    marginTop: 2,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.95)',
    overflow: 'hidden'
  },
  card3DIcon: {
    width: moderateScale(50),
    height: moderateScale(50)
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(4),
    width: '100%',
    paddingHorizontal: 2,
    marginBottom: 2
  },
  cardTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(12),
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    flexShrink: 1,
    letterSpacing: 0.1,
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: fontScale(15)
  },
  cardArrowWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Platform.OS === 'android' ? 2 : 1,
  },
  cardArrowIcon: {
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  viewMoreButtonWrapper: {
    marginTop: moderateScale(10),
    marginBottom: moderateScale(16),
    borderRadius: moderateScale(27),
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5
  },
  viewMoreGradient: {
    height: moderateScale(54),
    borderRadius: moderateScale(27),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(12)
  },
  stethBadge: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  viewMoreText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: fontScale(14.5),
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  viewMoreArrowBadge: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center'
  }
});
export default styles;