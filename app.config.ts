import { ExpoConfig, ConfigContext } from 'expo/config'

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Graplr',
  slug: 'graplr',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0A0A0A',
  },
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.graplr.app',
    infoPlist: {
      NSCameraUsageDescription: 'Graplr needs access to your camera to take profile photos.',
      NSPhotoLibraryUsageDescription: 'Graplr needs access to your photo library to select a profile picture.',
      NSLocationWhenInUseUsageDescription: 'Graplr needs your location to find training partners near you.',
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundColor: '#0A0A0A',
    },
    package: 'com.graplr.app',
    permissions: [
      'CAMERA',
      'READ_EXTERNAL_STORAGE',
      'ACCESS_FINE_LOCATION',
      'ACCESS_COARSE_LOCATION',
    ],
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: ['expo-router', 'expo-location', 'expo-image-picker', 'expo-notifications'],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    eas: {
      projectId: 'your-eas-project-id',
    },
  },
  scheme: 'graplr',
})
