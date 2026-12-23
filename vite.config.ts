import { defineConfig } from 'vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves the site from https://<user>.github.io/koreago-web/,
// so production builds use that sub-path. Local dev stays at the root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/koreago-web/' : '/',
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), viteReact()],
}))
