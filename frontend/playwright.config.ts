import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'
const api = 'http://127.0.0.1:4183/results'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined),
  },
  webServer: [
    {
      command: 'node ../backend/dist/index.js',
      env: { HOST: '127.0.0.1', PORT: '4183' },
      url: api,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
      env: { VITE_RESULTS_URL: api },
      url: baseURL,
    },
  ],
})
