import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 96,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0047AB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  heroSection: {
    marginBottom: 24,
    maxWidth: SCREEN_WIDTH * 0.75,
  },
  heroTitleDark: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0A2540',
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  heroTitleBlue: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0066FF',
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  swooshWrap: {
    marginTop: -2,
    overflow: 'hidden',
  },
  cardsList: {
    marginBottom: 16,
  },
  cardOuter: {
    marginBottom: 13,
    borderRadius: 20,
    shadowColor: '#0047AB',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.95)',
  },
  cardIndicator: {
    width: 3.5,
    height: 38,
    borderRadius: 2,
    marginRight: 10,
  },
  cardIconWrap: {
    width: 54,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  cardIconImg: {
    width: 52,
    height: 52,
    resizeMode: 'contain',
  },
  cardTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#0A2540',
    letterSpacing: -0.2,
    marginBottom: 3,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  cardArrowCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
});

export default styles;