import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginImport from 'eslint-plugin-import';

export default [
  { ignores: ['node_modules/**', 'dist/**', 'build/**', '.next/**', 'coverage/**', 'frontend/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: [
      'backend/**/*.{ts,js}',
      'mitm/**/*.{ts,js}',
      'jobs/**/*.{ts,js}',
      'shared/**/*.{ts,js}',
    ],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    plugins: { '@typescript-eslint': tseslint.plugin, import: pluginImport },
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
      'import/order': ['error', { 'newlines-between': 'always' }],
      'no-console': 'warn',
    },
  },
];
