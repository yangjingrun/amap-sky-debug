import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  if (mode === 'lib') {
    return {
      plugins: [vue()],
      publicDir: false,
      build: {
        outDir: 'dist-lib',
        emptyOutDir: true,
        lib: {
          entry: resolve(__dirname, 'src/index.js'),
          name: 'AmapSkyDebug',
          fileName: 'amap-sky-debug',
          formats: ['es', 'umd'],
        },
        rollupOptions: {
          external: ['vue'],
          output: {
            globals: {
              vue: 'Vue',
            },
          },
        },
      },
    }
  }

  return {
    plugins: [vue()],
    server: {
      proxy: {
        '/styles/dark-blue': {
          target: 'http://localhost:8082',
          changeOrigin: true,
        },
      },
    },
  }
})
