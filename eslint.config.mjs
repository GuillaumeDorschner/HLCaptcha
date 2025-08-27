import js from '@eslint/js';
import ts from 'typescript-eslint';
import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['**/dist/**', '**/.next/**', '**/out/**', '**/node_modules/**'] },

  js.configs.recommended,
  ...ts.configs.recommendedTypeChecked,
  {
    plugins: { react, 'react-hooks': hooks },
    settings: { react: { version: 'detect' } },
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.json', './frontend/tsconfig.json', './backend/**/tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      globals: globals.browser,
    },
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['backend/**/{src,}/*.ts', 'shared/**/{src,}/*.ts'],
    languageOptions: { globals: globals.node },
  },
];
