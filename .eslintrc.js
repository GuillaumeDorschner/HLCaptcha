module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  env: {
    es2021: true,
  },
  plugins: ['@typescript-eslint', 'prettier', 'import'],
  extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'plugin:prettier/recommended'],
  rules: {
    'prettier/prettier': 'error',
    '@typescript-eslint/no-unused-vars': 'warn',
    'import/order': ['error', { 'newlines-between': 'always' }],
  },
  overrides: [
    // Frontend (React)
    {
      files: ['frontend/**/*.{ts,tsx,js,jsx}'],
      env: { browser: true },
      extends: ['plugin:react/recommended', 'plugin:react-hooks/recommended'],
      plugins: ['react', 'react-hooks'],
      rules: {
        'react/react-in-jsx-scope': 'off',
      },
      settings: {
        react: { version: 'detect' },
      },
    },
    // Backend (Node.js)
    {
      files: ['backend/**/*.{ts,js}'],
      env: { node: true },
      rules: {
        'no-console': 'warn',
      },
    },
  ],
};
