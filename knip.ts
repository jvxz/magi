import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  entry: ['app/components/**/*.{vue,ts}', 'app/sw.ts', 'taze.config.ts'],
  ignoreDependencies: [
    '@iconify-json/*',
    '@types/grecaptcha',
    'temporal-polyfill',
    'evlog',
    '@vue/content-mapper',
    '@vue/language-core',
    '@regle/core',
    '@regle/rules',
    '@unocss/rule-utils',
    'prosemirror-view',
    'vitest-environment-nuxt',
    'workbox-expiration',
    'workbox-precaching',
    'workbox-strategies',
  ],
  project: ['**/*.{ts,vue,cjs,mjs}', '!test/fixtures/**', '!test/test-utils/**', '!test/e2e/helpers/**'],
}

export default config
