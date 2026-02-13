import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const baseConfig = require('../../jest.config.base.json');

export default {
  ...baseConfig,
  rootDir: 'src',
  testRegex: '.*\\.spec\\.tsx$',
  coverageDirectory: '../coverage',
  testEnvironment: 'jest-environment-jsdom',
  transform: {
    '^.+\\.(t|j)sx?$': [
      '@swc/jest',
      {
        jsc: {
          transform: {
            react: {
              runtime: 'automatic',
            },
          },
        },
      },
    ],
  },
  collectCoverageFrom: [
    ...baseConfig.collectCoverageFrom,
    '**/*.(t|j)sx',
    '!**/proxy.ts',
    '!**/page.tsx',
    '!**/route.tsx',
    '!**/layout.tsx',
    '!**/not-found.tsx',
    '!**/_components/layout/*.tsx',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
};
