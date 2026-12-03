import { expect, test, type Page } from '@playwright/test';

const applicationErrors = new WeakMap<Page, string[]>();

const clockedFlightTests = new Set([
  'flies, collects the first core, brakes and resets on restart',
  'resumes saved recovery state after reload',
]);

async function advanceFlight(page: Page, milliseconds: number): Promise<void> {
  // The game bounds each frame's catch-up to 100 ms. Keep those bounds while
  // advancing simulation time independently of software WebGL throughput.
  for (let elapsed = 0; elapsed < milliseconds; elapsed += 100) {
    await page.clock.fastForward(Math.min(100, milliseconds - elapsed));
  }
}

async function recoverFirstCore(page: Page): Promise<void> {
  // Flight controls become active after the launch briefing finishes.
  await advanceFlight(page, 2500);
  await page.keyboard.down('w');
  try {
    for (let frame = 0; frame < 40; frame++) {
      await advanceFlight(page, 100);
      if (await page.locator('#core-count').textContent() === '1') break;
    }
    await expect(page.locator('#core-count')).toHaveText('1');
  } finally {
    await page.keyboard.up('w');
  }
}

test.beforeEach(async ({ page }, testInfo) => {
  const clocked = clockedFlightTests.has(testInfo.title);
  if (clocked) await page.clock.install();
  const errors: string[] = [];
  applicationErrors.set(page, errors);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.addInitScript(() => {
    if (localStorage.getItem('orbital-frontier:v1') === null) {
      localStorage.setItem('orbital-frontier:v1', JSON.stringify({ muted: true, quality: 'low', scores: {} }));
    }
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#universe canvas')).toBeVisible();
  await expect(page.locator('#unsupported-screen')).toBeHidden();
  if (clocked) await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
});

test('renders the title screen with a live 3D sector and no application errors', async ({ page }) => {
  await expect(page).toHaveTitle(/Orbital Frontier/);
  await expect(page.getByRole('heading', { name: /ORBITAL.*FRONTIER/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Begin expedition' })).toBeVisible();
  await expect(page.locator('.mission-tab')).toHaveCount(6);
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
  test.setTimeout(90_000);
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await recoverFirstCore(page);
  await page.keyboard.down('Space');
  await advanceFlight(page, 1500);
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
  await page.locator('#manual-button').click();
  await expect(page.getByRole('dialog', { name: 'A pilot’s field guide.' })).toBeVisible();
  await page.getByRole('button', { name: 'Close flight manual' }).click();
  await expect(page.locator('#pause-screen')).toBeHidden();
  await expect(page.locator('#flight-state-label')).toHaveText('KEYBOARD / TOUCH');
});

test('saves settings and restores them after a fresh navigation', async ({ page }) => {
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.getByRole('button', { name: 'High', exact: true }).click();
  await page.getByRole('button', { name: 'Off', exact: true }).click();
  await page.getByRole('button', { name: 'Close settings' }).click();
  // Reload one renderer instead of running two high-quality WebGL scenes.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Open settings' }).click();
  await expect(page.getByRole('button', { name: 'High', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'On', exact: true })).toBeVisible();
});

test('fits a phone viewport and accepts touch flight input', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('orbital-frontier:v1', JSON.stringify({ muted: true, quality: 'low', scores: {} })));
  await page.goto('http://127.0.0.1:5173');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Begin expedition' }).tap();
  await expect(page.locator('#cinematic-intro')).toBeHidden();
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

test('cycles signals and restores flight after choosing a map target', async ({ page }) => {
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await page.locator('#cycle-target').click();
  await expect(page.locator('#target-label')).toHaveText('SURVEY CORE 2');
  await page.locator('#map-button').click();
  await expect(page.locator('#map-dialog')).toBeVisible();
  await expect(page.locator('#pause-screen')).toBeVisible();
  await page.locator('[data-map-target="3"]').click();
  await expect(page.locator('[data-map-target="3"]')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Close sector map' }).click();
  await expect(page.locator('#target-label')).toHaveText('SURVEY CORE 4');
  await expect(page.locator('#pause-screen')).toBeHidden();
});

test('resumes saved recovery state after reload', async ({ page }) => {
  test.setTimeout(90_000);
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await recoverFirstCore(page);
  await page.getByRole('button', { name: 'Pause expedition' }).click();
  await page.locator('#save-exit').click();
  await page.reload();
  await expect(page.locator('#restore-flight')).toBeVisible();
  await page.locator('#restore-flight').click();
  await expect(page.locator('#core-count')).toHaveText('1');
  await expect(page.locator('#hud')).toBeVisible();
});

test('pauses photo composition, exports a PNG and returns to flight', async ({ page }) => {
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await page.locator('#photo-button').click();
  await expect(page.locator('#photo-controls')).toBeVisible();
  const time = await page.locator('#mission-clock').textContent();
  await page.locator('#photo-yaw').press('Home');
  await page.locator('#photo-yaw').press('ArrowRight');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#photo-capture').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/orbital-frontier-.*\.png$/);
  await expect(page.locator('#mission-clock')).toHaveText(time!);
  await page.locator('#photo-exit').click();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#pause-screen')).toBeHidden();
});

test('restores display and ship finish preferences', async ({ page }) => {
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.locator('#motion-setting').selectOption('reduced');
  await page.locator('#contrast-setting').check();
  await page.locator('#large-text-setting').check();
  await page.locator('#livery-setting').selectOption('ember');
  await page.getByRole('button', { name: 'Close settings' }).click();
  await page.reload();
  await expect(page.locator('#app')).toHaveAttribute('data-motion', 'reduced');
  await expect(page.locator('#app')).toHaveAttribute('data-contrast', 'true');
  await page.getByRole('button', { name: 'Open settings' }).click();
  await expect(page.locator('#livery-setting')).toHaveValue('ember');
});

test('advances the flight school guide from actual thrust input', async ({ page }) => {
  await page.locator('[data-mission="practice"]').click();
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await expect(page.locator('#mission-clock')).toHaveText('OPEN');
  await expect(page.locator('#tutorial-panel')).toBeVisible();
  await page.keyboard.down('w');
  await expect(page.locator('#lesson-title')).toHaveText('Find your heading');
  await page.keyboard.up('w');
});

test('remaps controls, rejects conflicts and restores the selected key after reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.locator('.keyboard-settings > summary').click();
  await page.locator('[data-binding-action="thrust"]').click();
  await page.keyboard.press('s');
  await expect(page.locator('#bindings-status')).toContainText('already controls reverse thrust');
  await page.keyboard.press('i');
  await expect(page.locator('[data-binding-action="thrust"]')).toHaveText('I');
  await page.locator('[data-binding-action="camera"]').click();
  await page.keyboard.press('o');
  await expect(page.locator('[data-binding-action="camera"]')).toHaveText('O');
  await page.getByRole('button', { name: 'Close settings' }).click();
  await page.reload();
  await page.locator('[data-mission="practice"]').click();
  await page.getByRole('button', { name: 'Begin expedition' }).click();
  await expect(page.locator('#lesson-instruction')).toContainText('Hold I');
  await expect(page.locator('#camera-button')).toHaveText('Camera · chase [O]');
  await page.keyboard.press('o');
  await expect(page.locator('#camera-button')).toHaveText('Camera · overhead [O]');
  await page.keyboard.down('i');
  await expect(page.locator('#lesson-title')).toHaveText('Find your heading');
  await page.keyboard.up('i');
  expect(applicationErrors.get(page)).toEqual([]);
});

test('checks a pilot backup before replacing the profile and keeps malformed data out', async ({ page }) => {
  await page.getByRole('button', { name: 'Open settings' }).click();
  await page.locator('.backup-settings > summary').click();
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#export-pilot-backup').click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  await page.locator('#pilot-backup-file').setInputFiles({
    name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{broken'),
  });
  await expect(page.locator('#restore-pilot-backup')).toBeDisabled();
  await expect(page.locator('#pilot-backup-status')).toContainText('valid JSON');
  payload.data['orbital-frontier:cockpit'].livery = 'ember';
  await page.locator('#pilot-backup-file').setInputFiles({
    name: 'pilot.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(payload)),
  });
  await expect(page.locator('#pilot-backup-preview')).toContainText('Ready to restore');
  await expect(page.locator('#restore-pilot-backup')).toBeEnabled();
  await page.locator('#restore-pilot-backup').click();
  await page.getByRole('button', { name: 'Open settings' }).click();
  await expect(page.locator('#livery-setting')).toHaveValue('ember');
  expect(applicationErrors.get(page)).toEqual([]);
});

test('reviews, scrubs and exports a saved flight replay', async ({ page }) => {
  const replay = {
    id: 'e2e-flight', createdAt: '2026-11-24T12:00:00.000Z', mission: 'survey', seed: 81427,
    phase: 'complete', startedAt: 0, endedAt: 10,
    frames: [
      { elapsed: 0, x: 0, z: -15, heading: 0, speed: 0, hull: 100, fuel: 100, heat: 0, cores: 0, events: [] },
      { elapsed: 5, x: 25, z: -80, heading: 0.5, speed: 18, hull: 90, fuel: 80, heat: 20, cores: 1, events: ['core'] },
      { elapsed: 10, x: 60, z: -120, heading: 0.8, speed: 7, hull: 90, fuel: 75, heat: 5, cores: 6, events: ['complete'] },
    ],
  };
  await page.evaluate(value => localStorage.setItem('orbital-frontier:replays:v1', JSON.stringify([value])), replay);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#records-button').click();
  await expect(page.locator('#replay-list')).toContainText('First light');
  await page.getByRole('button', { name: 'Review route' }).click();
  await expect(page.locator('#replay-player')).toBeVisible();
  await expect(page.locator('#replay-map')).toBeVisible();
  await expect(page.locator('#replay-speed')).toHaveText('0 m/s');
  await page.locator('#replay-timeline').fill('500');
  await expect(page.locator('#replay-summary')).toContainText('00:05');
  await expect(page.locator('#replay-speed')).toHaveText('18 m/s');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#replay-export').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('orbital-frontier-survey-81427-replay.json');
  await page.getByRole('button', { name: 'Back to pilot log' }).click();
  await expect(page.locator('#replay-archive')).toBeVisible();
  expect(applicationErrors.get(page)).toEqual([]);
});
