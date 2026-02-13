import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const baseConfig = require('../../jest.config.base.json');

/** @type {import('jest').Config} */
export default {
  ...baseConfig,
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  coverageDirectory: '../coverage',
};
