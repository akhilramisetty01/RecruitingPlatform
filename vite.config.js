import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import copy from 'rollup-plugin-copy'

export default defineConfig({
  plugins: [
    copy({
      targets: [
        {
          src: 'node_modules/@nutrient-sdk/viewer/dist/nutrient-viewer-lib',
          dest: 'public/',
        },
      ],
      hook: 'buildStart',
    }),
    react(),
  ],
  server: {
    port: 3000,
    open: true
  }
})

