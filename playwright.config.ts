import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  retries: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.SN_INSTANCE_URL,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
   
   
 
  },
  projects: [
    {
      name: 'edge',
      use: { 
        ...devices['Desktop Edge'],channel: 'msedge', },
    },
  ],
});
