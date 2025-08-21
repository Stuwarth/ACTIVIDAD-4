// Central export for Lottie animations
export const animations = {
  canceled: require('./canceled.json'),
  pending: require('./pending.json'),
  completed: require('./completed.json'),
};

export function getAnimation(name) {
  return animations[name] || animations.canceled;
}
