import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue(), vuetify({ autoImport: true })],
    server: {
      proxy: {
        // 开发期指向树莓派后端，rewrite 去掉 /api 前缀
        '/api': {
          target: env.VITE_PROXY_TARGET || 'http://192.168.3.10:8080',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
