import { Dimensions, PixelRatio } from 'react-native';

let { width, height } = Dimensions.get('window');
const update = () => {
  const dims = Dimensions.get('window');
  width = dims.width; height = dims.height;
};
Dimensions.addEventListener?.('change', update);

const guidelineBaseWidth = 414; // baseline for scale calculations

export function scale(size) {
  return (width / guidelineBaseWidth) * size;
}

export function moderateScale(size, factor = 0.5) {
  const scaled = scale(size);
  return size + (scaled - size) * factor;
}

export function font(size) {
  return PixelRatio.roundToNearestPixel(moderateScale(size));
}

export function vw(percentage) { return (width * percentage) / 100; }
export function vh(percentage) { return (height * percentage) / 100; }

export function getWindow() { return { width, height }; }

