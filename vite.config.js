import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  build: { sourcemap: false },
  esbuild: command === "build" ? {
    pure: ["console.log", "console.debug", "console.info", "console.warn", "console.error", "console.trace"],
    drop: ["debugger"],
  } : {},
  server: {
    proxy: {
      "/api/": {
        // The MongoDB backend lives in ../server and uses the primary API port.
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
}))
