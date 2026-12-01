import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('ships readable HTML and loads its artwork under the repository path', async ({ page, request }, info) => {
  const response = await request.get('./');
  expect(response.ok()).toBeTruthy();
  expect(await response.text()).toContain('behind the code.');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto('./', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Hi, I’m Vedha.' })).toBeVisible();
  await expect(page.locator('.portrait-poster')).toHaveJSProperty('complete', true);
  expect(await page.locator('.portrait-poster').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Pause motion' })).toBeVisible();
  await expect(page.locator('.portrait-field')).toHaveAttribute('data-phase', 'formed', { timeout: 15000 });
  await page.screenshot({ path: info.outputPath('home.png') });
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('work.png') });
  expect(errors).toEqual([]);
});

test('theme, motion and companion choices survive a reload', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Use light theme' }).click();
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await page.getByRole('button', { name: 'Meet Orbit' }).click();
  await expect(page.getByRole('dialog')).toContainText('I’m Orbit.');
  await page.getByRole('button', { name: 'Hide companion' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Resume motion' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Meet Orbit' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Show Orbit' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('navigation, field notes and the product concept work by keyboard', async ({ page }, info) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  if (info.project.name === 'phone') {
    const toggle = page.getByRole('button', { name: 'Open navigation' });
    await toggle.click();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await toggle.click();
  }
  await page.getByRole('navigation').getByRole('link', { name: 'Work', exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  const options = page.getByRole('group', { name: 'Choose a field note' }).getByRole('button');
  for (const option of await options.all()) {
    await option.focus();
    await page.keyboard.press('Enter');
    await expect(option).toHaveAttribute('aria-pressed','true');
    const read = page.getByRole('button', { name: /^Read field note:/ });
    await read.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).toContainText('My contribution');
    await page.keyboard.press('Escape');
    await expect(read).toBeFocused();
  }
  await page.getByText('Inside the idea', { exact: true }).click();
  await expect(page.locator('#lab details')).toHaveAttribute('open', '');
  await expect(page.locator('#lab')).toContainText('Product concept');
});

test('respects reduced motion and fits narrow or enlarged layouts', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const motionChunks = [];
  page.on('request', request => { if (request.url().includes('/assets/motion-')) motionChunks.push(request.url()); });
  await page.goto('./', { waitUntil: 'networkidle' });
  await expect(page.locator('.scene')).toHaveAttribute('data-moving', 'false');
  await expect(page.getByRole('button', { name: 'Pause motion' })).toHaveCount(0);
  expect(motionChunks).toEqual([]);
  await expect(page.locator('.portrait-poster')).toHaveCSS('opacity','1');
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  }
  if (info.project.name === 'phone') {
    await page.setViewportSize({ width: 320, height: 650 });
    await page.addStyleTag({ content: 'html {font-size:125%}' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  }
});

test('passes automated accessibility checks in both themes and a field note', async ({ page }) => {
  await page.goto('./');
  const audit = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, elements: nodes.map(node => node.target) }))).toEqual([]);
  };
  await audit();
  await page.getByRole('button', { name: 'Use light theme' }).click();
  await audit();
  await page.getByRole('button', { name: 'Read field note: Rethinking a travel portal' }).click();
  await audit();
});

test('replays the formation from a different frame and returns to the same face', async ({page}) => {
  await page.goto('./');
  const field = page.locator('.portrait-field');
  const canvas = field.locator('canvas');
  await expect(field).toHaveAttribute('data-phase', 'formed', {timeout:15000});
  const settled = await canvas.evaluate(el => el.toDataURL());
  await page.getByRole('button',{name:'Replay portrait'}).click();
  await expect(field).toHaveAttribute('data-phase','gathering');
  expect(await canvas.evaluate(el => el.toDataURL() === '')).toBe(false);
  expect(await canvas.evaluate((el,reference) => el.toDataURL() === reference,settled)).toBe(false);
  await expect(field).toHaveAttribute('data-phase','formed',{timeout:15000});
  expect(await canvas.evaluate((el,reference) => el.toDataURL() === reference,settled)).toBe(true);
});

test('keeps the digital still when the point field is unavailable', async ({page}) => {
  await page.route('**/art/portrait.bin', route => route.abort());
  await page.goto('./');
  const poster=page.locator('.portrait-poster');
  await expect(poster).toHaveJSProperty('complete',true);
  await expect(poster).toHaveCSS('opacity','1');
  expect(await poster.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.portrait-field')).toHaveAttribute('data-phase','still');
});
