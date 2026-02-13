// @ts-check
import eslint from '@eslint/js';
import tsParser from '@typescript-eslint/parser';
import { defineConfig } from 'eslint/config';
import pluginImport from 'eslint-plugin-import';
import jsonc from 'eslint-plugin-jsonc';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import pluginPromise from 'eslint-plugin-promise';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import pluginYml from 'eslint-plugin-yml';
import globals from 'globals';
import jsoncParser from 'jsonc-eslint-parser';
import tseslint from 'typescript-eslint';

export default defineConfig([
  // GLOBAL BASICS
  eslint.configs.recommended,
  prettierRecommended,

  // MJS / CONFIG FILES (Relaxed)
  {
    files: ['**/*.mjs', 'eslint.config.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },

    plugins: {
      'simple-import-sort': simpleImportSort,
      import: pluginImport,
    },
    rules: {
      'no-console': 'off',
      'simple-import-sort/imports': 'error',
      'import/no-unresolved': 'off', // MJS usually has issues with resolution in lint
    },
  },

  // STRICT TS / TSX (Type-Checked)
  {
    files: ['**/*.{ts,tsx}'],
    // This spread ONLY applies to the files defined in this block
    extends: [...tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
    plugins: {
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports,
      import: pluginImport,
      promise: /** @type {any} */ (pluginPromise),
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.base.json',
        },
      },
    },
    rules: {
      ...pluginPromise.configs.recommended.rules,
      ...pluginImport.flatConfigs.recommended.rules,

      // Strict TS Rules
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      // Sorting & Cleanliness
      'simple-import-sort/imports': 'error',
      'unused-imports/no-unused-imports': 'error',

      // Formatting Overrides
      'prettier/prettier': ['error', { endOfLine: 'auto' }],
      quotes: ['error', 'single'],
    },
  },

  // JSON / YAML (Stay the same)
  {
    files: ['**/*.json', '**/*.jsonc'],
    languageOptions: { parser: jsoncParser },
    plugins: { jsonc: /** @type {any} */ (jsonc) },
    rules: {
      .../** @type {any} */ (jsonc.configs['flat/recommended-with-json'][1].rules),
    },
  },
  ...pluginYml.configs['flat/recommended'],

  {
    files: ['**/*.spec.ts', '**/*.test.ts'],
    rules: {
      '@typescript-eslint/unbound-method': 'off',
    },
  },

  {
    ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**'],
  },
]);
