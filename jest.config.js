module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: ['./src/test/setup.ts'],
  transformIgnorePatterns: [
    '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|@supabase|zustand|nativewind|react-native-reanimated|react-native-gesture-handler|react-native-screens|react-native-safe-area-context|react-native-url-polyfill|react-native-worklets))',
    '/node_modules/react-native-reanimated/plugin/',
  ],
  testMatch: ['**/__tests__/**/*.test.{ts,tsx}'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  moduleNameMapper: {
    '^react-native-url-polyfill/dist/polyfill$': '<rootDir>/src/test/mocks/empty.js',
  },
  transform: {
    '\\.[jt]sx?$': 'babel-jest',
  },
}
