import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

const effectiveWidth = Math.min(SCREEN_WIDTH, 480);

export const wp = (percentage) => {
  return Math.round((percentage * SCREEN_WIDTH) / 100);
};

export const hp = (percentage) => {
  return Math.round((percentage * SCREEN_HEIGHT) / 100);
};

export const scale = (size) => {
  return Math.round((effectiveWidth / BASE_WIDTH) * size);
};

export const verticalScale = (size) => {
  return Math.round((SCREEN_HEIGHT / BASE_HEIGHT) * size);
};

export const moderateScale = (size, factor = 0.5) => {
  return Math.round(size + (scale(size) - size) * factor);
};

export const fontScale = (size) => {
  const scaled = size * (effectiveWidth / BASE_WIDTH);
  return Math.round(PixelRatio.roundToNearestPixel(size + (scaled - size) * 0.35));
};

export const isSmallDevice = SCREEN_HEIGHT < 700;
export const isNarrowDevice = SCREEN_WIDTH < 360;
export const isMediumDevice = SCREEN_HEIGHT >= 700 && SCREEN_HEIGHT < 850;
export const isLargeDevice = SCREEN_WIDTH >= 410;
export const isTablet = SCREEN_WIDTH >= 600;

export const spacing = {
  xs: moderateScale(4),
  sm: moderateScale(8),
  md: moderateScale(12),
  lg: moderateScale(16),
  xl: moderateScale(20),
  xxl: moderateScale(24),
  xxxl: moderateScale(32),
};

export { SCREEN_WIDTH, SCREEN_HEIGHT };
