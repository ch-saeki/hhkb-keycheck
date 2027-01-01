// Model selection and the differences between models
import { test, expect } from '@playwright/test';
import { openPage, key } from './helpers.js';

const model = (page, name) => page.getByRole('button', { name, exact: true });
const fnPrintScreen = page => page.locator('#fn .chip', { hasText: 'Fn+I →' });

test.beforeEach(openPage);

test('switching the model moves the pressed state', async ({ page }) => {
  await model(page, 'Classic / Type-S').click();
  await expect(model(page, 'Classic / Type-S')).toHaveAttribute('aria-pressed', 'true');
  await expect(model(page, 'HYBRID / Type-S')).toHaveAttribute('aria-pressed', 'false');
});

test('Classic offers both layouts', async ({ page }) => {
  await model(page, 'Classic / Type-S').click();
  await expect(page.locator('#kb .k')).toHaveCount(60);
  await page.getByRole('button', { name: '日本語配列' }).click();
  await expect(page.locator('#kb .k')).toHaveCount(69);
});

test('Classic JIS has no Fn+I in Mac mode, unlike HYBRID', async ({ page }) => {
  await page.getByRole('button', { name: '日本語配列' }).click();
  await expect(fnPrintScreen(page)).toHaveCount(1);
  await model(page, 'Classic / Type-S').click();
  await expect(fnPrintScreen(page)).toHaveCount(0);
  await page.locator('#sw1').uncheck();
  await expect(fnPrintScreen(page)).toHaveCount(1);
});

test('remembers the model and keeps assigned codes per model', async ({ page }) => {
  await model(page, 'Classic / Type-S').click();
  await page.getByRole('button', { name: '割り当てモード' }).click();
  await key(page, 'KeyA').click();
  await page.keyboard.press('F8');
  await page.reload();
  await expect(model(page, 'Classic / Type-S')).toHaveAttribute('aria-pressed', 'true');
  await expect(key(page, 'F8')).toHaveCount(1);
  await model(page, 'HYBRID / Type-S').click();
  await expect(key(page, 'F8')).toHaveCount(0);
});
