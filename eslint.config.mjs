import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import prettier from 'eslint-config-prettier'
import tseslint from 'typescript-eslint'

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  // Strict type-aware-free rule sets: typescript-eslint "strict" and jsx-a11y "strict".
  { rules: Object.assign({}, ...tseslint.configs.strict.map((config) => config.rules ?? {})) },
  // eslint-config-next already registers the jsx-a11y plugin; only add the strict rule set.
  { files: ['**/*.{jsx,tsx}'], rules: jsxA11y.flatConfigs.strict.rules },
  {
    rules: {
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          vars: 'all',
          args: 'after-used',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^(_|ignore)',
        },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports', prefer: 'type-imports' },
      ],
      eqeqeq: ['error', 'always'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['scripts/**', 'tests/**', '*.config.*'],
    rules: { 'no-console': 'off' },
  },
  // Payload website-template code kept intact until Phase 2 decides what stays (plan/phase-00.md task 2).
  // These files predate the strict rule set; the exceptions are listed in README.md ("Lint exceptions")
  // and are removed together with the template files they cover.
  {
    files: [
      'src/Header/Component.client.tsx',
      'src/blocks/Content/Component.tsx',
      'src/collections/Posts/hooks/populateAuthors.ts',
      'src/components/Card/index.tsx',
      'src/components/Media/ImageMedia/index.tsx',
      'src/components/RichText/index.tsx',
      'src/components/ui/card.tsx',
      'src/providers/Theme/ThemeSelector/index.tsx',
      'src/providers/Theme/index.tsx',
      'src/utilities/getMeUser.ts',
    ],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'jsx-a11y/heading-has-content': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  prettier,
  {
    ignores: [
      '.next/',
      '.next-*/',
      '.lighthouseci/',
      'lighthouserc.cjs',
      'scripts/load/',
      'node_modules/',
      'reference/',
      'site/',
      'plan/',
      'migrations/',
      'playwright-report/',
      'test-results/',
      'src/payload-types.ts',
      'src/payload-generated-schema.ts',
      'src/app/(payload)/admin/importMap.js',
    ],
  },
]

export default eslintConfig
