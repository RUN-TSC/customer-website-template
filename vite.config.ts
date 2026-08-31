import { defineConfig, loadEnv } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

export default defineConfig(({ mode }) => {
  // Make non-VITE_ env variables available to server code (e.g. OPENROUTER_API_KEY)
  // without exposing them to the client bundle. Vercel does not ship .env, so
  // existing process.env values from the platform are preserved.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))

  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      devtools(),
      nitro({
        preset: process.env.VERCEL ? 'vercel' : 'node-server',
        rollupConfig: { external: [/^@sentry\//] },
      }),
      tailwindcss(),
      tanstackStart(),
      viteReact(),
    ],
  }
})
