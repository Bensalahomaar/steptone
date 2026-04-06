import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    /** Si 5173 est déjà pris (ancien `npm run dev`), Vite s’arrête au lieu d’ouvrir 5174 → évite de voir une vieille version sur un autre port. */
    strictPort: true,
  },
})
