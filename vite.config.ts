import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ isSsrBuild }) => ({ base: './', plugins: [react(), tailwindcss()], build: isSsrBuild ? { copyPublicDir: false } : { rollupOptions: { input: ['index.html', 'historia.html'] } } }))
