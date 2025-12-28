import { test as setup, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup('authenticate', async ({ page }) => {
  await page.goto('https://main.d31l8y34egt1nb.amplifyapp.com/');
  await page.getByRole('textbox', { name: 'Username' }).fill('AutomatedTest');
  await page.getByRole('textbox', { name: 'Password' }).fill('Teste123!');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Add a Todo' })).toBeVisible();

  // Save storage state (user.json)
  await page.context().storageState({ path: authFile });

  // Extract accessToken from the stored state and write to .env to keep API tests in sync
  try {
    const state = await page.context().storageState();
    let token: string | undefined;
    for (const origin of state.origins || []) {
      for (const item of origin.localStorage || []) {
        if (item && typeof item.name === 'string' && item.name.endsWith('.AutomatedTest.idToken')) {
          token = item.value; break;
        }
      }
      if (token) break;
    }
    // fallback to any accessToken-like key
    if (!token) {
      for (const origin of state.origins || []) {
        for (const item of origin.localStorage || []) {
          if (item && typeof item.name === 'string' && /idToken/i.test(item.name)) { token = item.value; break; }
        }
        if (token) break;
      }
    }
    const envPath = path.join(__dirname, '..', '.env');
    const value = token ? token : '';
    fs.writeFileSync(envPath, `PLAYWRIGHT_API_TOKEN=${value}\n`, { encoding: 'utf8' });
    console.log('auth.setup: wrote PLAYWRIGHT_API_TOKEN to', envPath, token ? '' : '(empty)');
  } catch (e) {
    console.warn('auth.setup: failed to extract token:', e && (e as Error).message ? (e as Error).message : e);
  }
});