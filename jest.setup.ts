jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn(() => Promise.resolve()) }));
jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ granted: false }, jest.fn()],
}));

// Most screen tests start past the welcome screen; welcome.test.tsx clears this to test first launch.
// eslint-disable-next-line @typescript-eslint/no-require-imports
require('@react-native-async-storage/async-storage').setItem('kasauti.onboarded.v1', '1');
