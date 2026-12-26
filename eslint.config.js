// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // The rules engine stays pure TypeScript, so it can run anywhere (web, tests, a future SDK).
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-*', 'react-native', 'react-native-*', '@react-native/*', '@react-native-*/*'],
              message: 'src/core must not import React or React Native.',
            },
            {
              group: ['expo', 'expo-*', '@expo/*'],
              message: 'src/core must not import Expo modules.',
            },
            {
              group: ['@/*'],
              message: 'src/core must not import app code (@/ui, @/state, @/app). Use relative imports inside core.',
            },
          ],
        },
      ],
    },
  },
]);
