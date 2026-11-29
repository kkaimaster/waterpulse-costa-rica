import tseslint from 'typescript-eslint';
export default tseslint.config(
  {ignores:['**/dist/**','node_modules/**','.local/**','reference/**','review/**','coverage/**','test-results/**','playwright-report/**']},
  ...tseslint.configs.recommended,
  {rules:{
    '@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_',varsIgnorePattern:'^_',ignoreRestSiblings:true}],
  }},
);
