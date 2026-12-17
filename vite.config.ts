import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // 개발 서버가 실행 중에 이 의존성을 뒤늦게 발견하면 화면이 새로고침되어 입력하던 내용이 사라진다.
  optimizeDeps: {
    include: ['diff-match-patch', '@noble/hashes/hmac.js', '@noble/hashes/pbkdf2.js', '@noble/hashes/sha2.js', '@noble/hashes/utils.js'],
  },
  server: {
    host: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})
