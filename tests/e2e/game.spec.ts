import { expect, test, type Page } from '@playwright/test';

const applicationErrors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  applicationErrors.set(page, errors);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.addInitScript(() => localStorage.setItem('orbital-frontier:v1', JSON.stringify({ muted: true, quality: 'low', scores: {} })));
  await page.goto('/');
  await expect(page.locator('#universe canvas')).toBeVisible();
  await expect(page.locator('#unsupported-screen')).toBeHidden();
});

test('renders the title screen with a live 3D sector and no application errors', async ({ page }) => {
  await expect(page).toHaveTitle(/Orbital Frontier/);
  await expect(page.getByRole('heading', { name: /ORBITAL.*FRONTIER/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin expedition' })).toBeVisible();
  await expect(page.locator('.mission-tab')).toHaveCount(3);
  await page.waitForTimeout(500);
  expect(applicationErrors.get(page)).toEqual([]);
});

test('selects a different expedition and launches the correct mission', async ({ page }) => {
  await page.getByRole('button', { name: /The outer belt/ }).click();
  await expect(page.locator('#mission-duration')).toHaveText('06:00');
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await expect(page.locator('#home')).toBeHidden();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#hud-mission')).toHaveText('THE OUTER BELT');
  await expect(page.locator('#core-total')).toHaveText('8');
});

test('flies, collects the first core, brakes and resets on restart', async ({ page }) => {
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await page.keyboard.down('w');
  await expect(page.locator('#core-count')).toHaveText('1', { timeout: 20_000 });
  await page.keyboard.up('w');
  await page.keyboard.down('Space');
  await expect.poll(async () => Number(await page.locator('#ship-speed').textContent()), { timeout: 10_000 }).toBeLessThan(5);
  await page.keyboard.up('Space');
  await expect(page.locator('#hull-value')).toHaveText('100%');
  await page.getByRole('button', { name: 'Pause expedition' }).click();
  await page.getByRole('button', { name: 'Restart this expedition' }).click();
  await expect(page.locator('#core-count')).toHaveText('0');
  await expect(page.locator('#ship-speed')).toHaveText('000');
});

test('freezes the mission clock while paused and while reading the manual', async ({ page }) => {
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#pause-screen')).toBeVisible();
  const pausedTime = await page.locator('#mission-clock').textContent();
  await page.waitForTimeout(1200);
  await expect(page.locator('#mission-clock')).toHaveText(pausedTime!);
  await page.getByRole('button', { name: 'Resume expedition' }).click();
  await page.getByRole('button', { name: /Flight manual/ }).click();
  await expect(page.getByRole('dialog', { name: 'A pilot’s field guide.' })).toBeVisible();
  await page.getByRole('button', { name: 'Close flight manual' }).click();
  await expect(page.locator('#pause-screen')).toBeHidden();
  await expect(page.locator('#flight-state-label')).toHaveText('FLIGHT ACTIVE');
});

test('saves settings and restores them after a fresh navigation', async ({ page }) => {
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.getByRole('button', { name: 'High', exact: true }).click();
  await page.getByRole('button', { name: 'Off', exact: true }).click();
  await page.getByRole('button', { name: 'Close settings' }).click();
  const restored = await page.context().newPage();
  await restored.goto('/');
  await restored.getByRole('button', { name: 'Open settings' }).click();
  await expect(restored.getByRole('button', { name: 'High', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(restored.getByRole('button', { name: 'On', exact: true })).toBeVisible();
  await restored.close();
});

test('fits a phone viewport and accepts touch flight input', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('orbital-frontier:v1', JSON.stringify({ muted: true, quality: 'low', scores: {} })));
  await page.goto('http://127.0.0.1:5173');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Begin expedition' }).tap();
  const thrust = page.getByRole('button', { name: 'Thrust forward' });
  await expect(thrust).toBeVisible();
  const point = await thrust.boundingBox();
  if (!point) throw new Error('Touch thrust button is missing');
  await page.mouse.move(point.x + point.width / 2, point.y + point.height / 2);
  await page.mouse.down();
  await expect.poll(async () => Number(await page.locator('#ship-speed').textContent())).toBeGreaterThan(5);
  await page.mouse.up();
  await expect(page.locator('.pressed')).toHaveCount(0);
  await page.getByRole('button', { name: 'Pause expedition' }).tap();
  await page.getByRole('button', { name: 'Return to flight program' }).tap();
  await expect(page.locator('#home')).toBeVisible();
  await context.close();
});
