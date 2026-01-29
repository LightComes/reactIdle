import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile' // 1. 상단에서 꼭 불러와야 합니다!

export default defineConfig({
  plugins: [
    react(),           // 리액트 지원 플러그인
    viteSingleFile(),  // 2. 여기에 '독립적으로' 위치해야 파일이 하나로 합쳐집니다!
  ],
})