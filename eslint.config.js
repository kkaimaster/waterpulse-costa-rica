import tseslint from 'typescript-eslint';
export default tseslint.config({ignores:['**/dist/**','node_modules/**','.local/**','reference/**','review/**']},...tseslint.configs.recommended);
