import type { NuxtPage } from 'nuxt/schema'

import { pwa } from './app/config/pwa.ts'
import { COLOR_MODE__DEFAULT } from './app/constants/color-mode.ts'

export default defineNuxtConfig({
  app: {
    head: {
      htmlAttrs: {
        style: 'background-color: var(--color-background);',
      },
      titleTemplate: 'Magi',
    },
  },

  colorMode: {
    fallback: COLOR_MODE__DEFAULT,
    preference: COLOR_MODE__DEFAULT,
    storage: 'cookie',
    storageKey: 'theme',
  },

  compatibilityDate: '2025-07-15',

  css: ['~/assets/css/globals.css', '~/assets/css/transitions.css', '~/assets/css/highlight.css'],

  devtools: { enabled: true },

  eslint: {
    config: {
      import: false,
      standalone: false,
    },
  },

  experimental: {
    nitroAutoImports: true,
    typedPages: true,
    typescriptPlugin: true,
  },

  fonts: {
    defaults: {
      preload: true,
      weights: ['100 900'],
    },
    families: [
      // https://allo.joshpuckett.me/configure/141K58qUkWpJJcP3aTRAuSW3
      {
        name: 'Allo',
        provider: 'local',
        styles: ['normal'],
        subsets: ['latin'],
        weights: ['100 900'],
      },
    ],
  },

  future: {
    compatibilityVersion: 5,
  },

  hooks: {
    'pages:extend': pages => {
      function requireAuth(pages: NuxtPage[]) {
        for (const page of pages) {
          if (page?.path.startsWith('/app')) {
            page.meta ||= {}
            page.meta.requiresAuth = true
          }
          if (page.children) requireAuth(page.children)
        }
      }
      requireAuth(pages)
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: [
      {
        code: 'en',
        file: 'en.json',
        name: 'English',
      },
    ],
    parallelPlugin: true,
    strategy: 'no_prefix',
    vueI18n: './i18n.config.ts',
  },

  icon: {
    clientBundle: {
      // only scan icon constants
      scan: { globInclude: ['**/*.{vue,jsx,tsx,md,mdc,mdx,yml,yaml}', 'app/constants/icon.ts'] },
    },
    collections: ['tabler', 'custom'],
    customCollections: [{ dir: './app/assets/icons', prefix: 'custom', provider: 'none' }],
  },

  imports: {
    dirs: ['~/utils/**/*.ts', '~/config/**/*.ts', '~/composables/**/*.ts', '~/constants', '~/constants/**/*.ts'],
    presets: [
      { ignore: ['isEqual'], package: 'es-toolkit' },
      { package: 'ufo' },
      { package: 'tailwind-variants' },
      { package: 'tailwind-merge' },
      {
        from: 'valibot',
        imports: [{ as: 'v', name: '*' }],
      },
      {
        from: 'temporal-polyfill',
        imports: ['Temporal'],
      },
      {
        from: '@tanstack/vue-query',
        imports: ['useMutation', 'useQueryClient'],
      },
      {
        from: 'evlog/catalog',
        imports: ['defineErrorCatalog', 'formatError', { name: 'CatalogError', type: true }],
      },
      {
        from: 'vue',
        imports: ['HTMLAttributes'],
        type: true,
      },
    ],
  },

  modules: [
    '~/modules/palettes',
    '~/modules/component-aliases',
    '~/modules/vitalizer',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@unocss/nuxt',
    'nuxt-security',
    '@vueuse/nuxt',
    'reka-ui/nuxt',
    '@nuxtjs/color-mode',
    '@regle/nuxt',
    '@vite-pwa/nuxt',
    '@nuxt/test-utils/module',
    'motion-v/nuxt',
    'nuxt-twemoji',
    '@nuxtjs/i18n',
    '@unlazy/nuxt',
    '@nuxt/scripts',
  ],

  pwa,

  routeRules: {
    '/_nuxt/**': {
      security: {
        headers: {
          crossOriginEmbedderPolicy: 'require-corp',
        },
      },
    },
    '/app': { appMiddleware: 'home-redirect' },
    '/app/me': { appMiddleware: 'home-redirect' },
    '/playground': { appLayout: false },
  },

  runtimeConfig: {
    public: {
      showLoadTime: false,
    },
  },

  security: {
    headers: {
      contentSecurityPolicy: {
        'img-src': false,
        'script-src': import.meta.dev
          ? false
          : ["'self'", 'https:', "'unsafe-inline'", "'strict-dynamic'", "'nonce-{{nonce}}'", "'wasm-unsafe-eval'"],
      },
    },
    rateLimiter: false,
    removeLoggers: false,
    sri: false,
  },

  ssr: false,

  typescript: {
    nodeTsConfig: {
      include: ['../test/e2e/**/*', '../security-route-rules.d.ts'],
    },
    tsConfig: {
      compilerOptions: {
        allowImportingTsExtensions: true,
        // vue-router support for golar
        rootDir: '..',
        types: ['grecaptcha'],
      },
      // @ts-expect-error ts 7.1
      contentMappers: [
        {
          extensions: ['.vue'],
          options: {
            checkUnknownComponents: false,
            checkUnknownDirectives: false,
            checkUnknownEvents: false,
            checkUnknownProps: false,
            dataAttributes: ['data-*'],
            plugins: [{ name: '@vue/content-mapper/plugins/vue-router', options: { rootDir: import.meta.dirname } }],
            strictVModel: false,
            target: 3.5,
          },
          package: '@vue/content-mapper',
        },
      ],
      include: ['../test/browser/**/*', '../test/utils/**/*'],
    },
  },

  vite: {
    build: {
      // microlighter lazy loads grammars via dynamic import in node modules
      dynamicImportVarsOptions: { exclude: [] },
    },
    optimizeDeps: {
      exclude: ['microlighter', 'microlighter/microlighter.min.js'],
      include: [
        'matrix-js-sdk/lib/crypto-api',
        '@regle/core',
        '@regle/rules',
        '@tanstack/vue-hotkeys',
        '@tanstack/vue-query',
        'es-toolkit',
        'es-toolkit/map',
        'es-toolkit/string',
        'matrix-js-sdk',
        'mime/lite',
        'quick-lru',
        'tailwind-variants',
        'temporal-polyfill',
        'workbox-window',
        'matrix-js-sdk/lib/indexeddb-worker',
        '@tanstack/query-persist-client-core',
        '@tanstack/vue-virtual',
        '@tiptap/extension-emoji',
        '@tiptap/extension-mention',
        '@tiptap/extension-placeholder',
        '@tiptap/pm/model',
        '@tiptap/pm/state',
        '@tiptap/pm/view',
        '@tiptap/starter-kit',
        '@tiptap/vue-3',
        'dompurify',
        'es-toolkit/set',
        'marked',
        'virtua/vue',
        '@faker-js/faker',
      ],
    },
    worker: {
      format: 'es',
    },
  },
})
