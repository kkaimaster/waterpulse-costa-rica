import tseslint from 'typescript-eslint';
export default tseslint.config(
  {ignores:['**/dist/**','**/node_modules/**','worktrees/**','.local/**','reference/**','review/**','coverage/**','test-results/**','playwright-report/**']},
  ...tseslint.configs.recommended,
  {languageOptions:{parserOptions:{tsconfigRootDir:import.meta.dirname}},rules:{
    '@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_',varsIgnorePattern:'^_',ignoreRestSiblings:true}],
  }},
);
