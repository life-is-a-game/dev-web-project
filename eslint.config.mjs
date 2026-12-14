import globals from 'globals';

const rules = {
  'no-constant-condition': 'error',
  'no-dupe-keys': 'error',
  'no-undef': 'error',
  'no-unreachable': 'error',
};

export default [
  { ignores: ['**/node_modules/', '**/dist/', 'archive/', 'tmp/'] },
  {
    files: [
      'server/{src,test}/**/*.js',
      'mock/**/*.mjs',
      'checks/**/*.{js,mjs}',
      'tools/**/*.mjs',
      'client/tests/**/*.js',
      'client/vite.config.js',
      'eslint.config.mjs',
    ],
    linterOptions: { noInlineConfig: true },
    languageOptions: { globals: globals.node },
    rules,
  },
  {
    files: ['client/src/**/*.{js,jsx}'],
    linterOptions: { noInlineConfig: true },
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules,
  },
  {
    // The PA3 verifier passes browser callbacks to Playwright's evaluate().
    files: ['checks/pa3/verify.mjs'],
    languageOptions: { globals: { document: 'readonly' } },
  },
];
