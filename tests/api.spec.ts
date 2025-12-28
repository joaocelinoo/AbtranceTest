import fs from 'fs';
import path from 'path';
import { test, expect } from '@playwright/test';

// Load .env produced by globalSetup into process.env (if present)
try {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const m = line.match(/^\s*([^#=]+)=(.*)$/);
      if (m) process.env[m[1].trim()] = m[2].trim();
    }
  }
} catch (e) {
  // ignore
}
const url = 'https://j25m87y4z7.execute-api.eu-west-2.amazonaws.com/dev'
const token = process.env.PLAYWRIGHT_API_TOKEN || undefined;

test.describe('Todos API (simple)', () => {
  test('GET /todos?user=AutomatedTest returns 200 and JSON array', async ({ request }) => {
    const headers: { [key: string]: string } = token ? { Authorization: `Bearer ${token}`} : {};
    const res = await request.get(url + '/todos', { params: { user: 'AutomatedTest' }, headers });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBeTruthy();
  });

  test('GET /todos without user returns 422', async ({ request }) => {
    const headers: { [key: string]: string } = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await request.get(url + '/todos', { headers });
    expect(res.status()).toBe(422);
  });

  test('POST /todos creates a todo (200)', async ({ request }) => {
    test.skip(!token, 'Skipped: no token available');
    const headers: { [key: string]: string } = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const payload = {
      id: `id-${Date.now()}`,
      title: 'API test todo',
      details: 'Created by Playwright API test',
      user: 'AutomatedTest'
    };
    const res = await request.post(url + '/todos', { data: payload, headers });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toBeTruthy();
  });

  test('POST /todos missing required field returns 422', async ({ request }) => {
    test.skip(!token, 'Skipped: no token available');
    const headers: { [key: string]: string } = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const payload = {
      id: `id-${Date.now()}`,
      // title missing
      details: 'Missing title',
      user: 'AutomatedTest'
    };
    const res = await request.post(url + '/todos', { data: payload, headers });
    expect(res.status()).toBe(422);
  });
});
