module.exports = {
  root: true,
  env: { 
    browser: true, 
    es2020: true, 
    node: true // Added to support __dirname and other Node globals
  },
  
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  //Added vite.config.ts to ignorePatterns to stop the parsing error
  ignorePatterns: ['dist', '.eslintrc.cjs', 'vite.config.ts'], 
  
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: ['./tsconfig.json'],
    tsconfigRootDir: __dirname,
    warnOnUnsupportedTypeScriptVersion: false,
  },
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
  overrides: [
    {
      files: ['src/tests/**/*'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
      },
    },
  ],
}