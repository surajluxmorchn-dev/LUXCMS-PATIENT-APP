import { Platform, StyleSheet } from 'react-native';
import { fontScale, moderateScale } from '../utils/responsive';
const NAV_HEIGHT = moderateScale(68);
const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: Platform.OS === 'ios' ? moderateScale(20) : moderateScale(12),
    zIndex: 100
  },
  container: {
    height: NAV_HEIGHT,
    position: 'relative',
    overflow: 'visible',
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 10
  },
  floatingBallContainer: {
    position: 'absolute',
    top: -moderateScale(16),
    left: 0,
    width: moderateScale(46),
    height: moderateScale(46),
    zIndex: 20,
    shadowColor: '#0066FF',
    shadowOffset: {
      width: 0,
      height: 6
    },
    shadowOpacity: 0.38,
    shadowRadius: 10,
    elevation: 10
  },
  floatingBall: {
    width: moderateScale(46),
    height: moderateScale(46),
    borderRadius: moderateScale(23),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden'
  },
  ballSpecularHighlight: {
    position: 'absolute',
    top: 2,
    left: 7,
    right: 7,
    height: moderateScale(11),
    borderRadius: moderateScale(5.5),
    backgroundColor: 'rgba(255, 255, 255, 0.35)'
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: NAV_HEIGHT,
    zIndex: 10
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: moderateScale(8)
  },
  tabIconSlot: {
    height: moderateScale(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(4)
  },
  tabLabel: {
    fontSize: fontScale(10.5),
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  activeTabLabel: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontWeight: '800',
    color: '#0066FF',
    includeFontPadding: false,
    textAlignVertical: "center"
  },
  inactiveTabLabel: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontWeight: '600',
    color: '#64748B',
    includeFontPadding: false,
    textAlignVertical: "center"
  }
});
export default styles;