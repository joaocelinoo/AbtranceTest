const fs = require('fs');
const path = require('path');

/**
 * Global setup for Playwright (JS).
 * Always writes/overwrites .env with PLAYWRIGHT_API_TOKEN (empty if not found).
 */
module.exports = async () => {
  try {
    const authPath = path.join(__dirname, '..', 'playwright', '.auth', 'user.json');
    let token = undefined;
    if (fs.existsSync(authPath)) {
      try {
        const raw = fs.readFileSync(authPath, 'utf8');
        const state = JSON.parse(raw);
        // prefer accessToken for AutomatedTest
        if (Array.isArray(state.origins)) {
          for (const origin of state.origins) {
            if (!origin || !Array.isArray(origin.localStorage)) continue;
            for (const item of origin.localStorage) {
              if (item && typeof item.name === 'string' && item.name.endsWith('.AutomatedTest.accessToken')) {
                token = item.value; break;
              }
            }
            if (token) break;
          }
        }
        // fallback to any accessToken-like key
        if (!token && Array.isArray(state.origins)) {
          for (const origin of state.origins) {
            for (const item of origin.localStorage || []) {
              if (item && typeof item.name === 'string' && /accessToken/i.test(item.name)) { token = item.value; break; }
            }
            if (token) break;
          }
        }
      } catch (e) {
        console.warn('global-setup: failed parsing user.json:', e && e.message ? e.message : e);
      }
    } else {
      console.warn('global-setup: auth file not found at', authPath);
    }

    const envPath = path.join(__dirname, '..', '.env');
    const value = token ? token : '';
    fs.writeFileSync(envPath, `PLAYWRIGHT_API_TOKEN=${value}\n`, { encoding: 'utf8' });
    console.log('global-setup: wrote PLAYWRIGHT_API_TOKEN to', envPath, token ? '' : '(empty)');
  } catch (e) {
    console.error('global-setup error:', e && e.message ? e.message : e);
  }
};
