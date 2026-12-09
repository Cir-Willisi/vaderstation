import compat from 'eslint-plugin-compat';
import html from 'eslint-plugin-html';
import globals from 'globals';

export default [
  {
    files: ['**/*.html'],
    plugins: { html, compat },
    languageOptions: {
      ecmaVersion: 2017,
      sourceType: 'script',
      globals: { ...globals.browser },
    },
    settings: { browsers: ['ios_saf 12'], lintAllEsApis: true },
    rules: {
      ...compat.configs.recommended.rules,
      'no-undef': 'error',
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
    },
  },
];
