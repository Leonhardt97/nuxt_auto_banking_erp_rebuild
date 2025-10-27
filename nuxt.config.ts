// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@vueuse/nuxt'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  routeRules: {
    '/api/**': {
      cors: true
    }
  },

  compatibilityDate: '2024-07-11',

  // Fix for reka-ui SSR issues
  ssr: true,
  
  vite: {
    optimizeDeps: {
      include: ['reka-ui']
    }
  },

  // Additional fix for ConfigProvider SSR issues
  nitro: {
    experimental: {
      wasm: true
    }
  },

  vue: {
    propsDestructure: true
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
