// Minimal reanimated mock
module.exports = {
  default: {
    call: () => {},
    createAnimatedComponent: (component) => component,
    addWhitelistedUIProps: () => {},
    addWhitelistedNativeProps: () => {},
  },
  useSharedValue: (value) => ({ value }),
  useAnimatedStyle: (fn) => fn(),
  useAnimatedGestureHandler: () => ({}),
  withTiming: (value) => value,
  withSpring: (value) => value,
  withDecay: (config) => 0,
  withDelay: (_, animation) => animation,
  withSequence: (...animations) => animations[0],
  withRepeat: (animation) => animation,
  cancelAnimation: () => {},
  Easing: {
    linear: (x) => x,
    ease: (x) => x,
    in: () => (x) => x,
    out: () => (x) => x,
    inOut: () => (x) => x,
  },
  runOnUI: (fn) => fn,
  runOnJS: (fn) => fn,
}
