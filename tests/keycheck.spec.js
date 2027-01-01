// Input here is synthetic: these tests cover the page, not what a real HHKB sends
import { test, expect } from '@playwright/test';

const PAGE = new URL('../index.html', import.meta.url).href;

// The key's tooltip lists the codes it accepts
const key = (page, codes) => page.locator(`#kb .k[title="${codes}"]`);
const progress = page => page.locator('#prog');

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(PAGE);
  expect(errors).toEqual([]);
});

test('starts with the US layout and nothing confirmed', async ({ page }) => {
  await expect(progress(page)).toHaveText('確認 0 / 59');
  await expect(page.locator('#kb .k')).toHaveCount(60);
});

test('switches to the JIS layout', async ({ page }) => {
  await page.getByRole('button', { name: '日本語配列' }).click();
  await expect(page.locator('#kb .k')).toHaveCount(69);
  await expect(progress(page)).toHaveText('確認 0 / 67');
});

test('shows a key as pressed, then confirmed', async ({ page }) => {
  await page.keyboard.down('KeyA');
  await expect(key(page, 'KeyA')).toHaveClass(/\bdown\b/);
  await page.keyboard.up('KeyA');
  await expect(key(page, 'KeyA')).toHaveClass(/\bok\b/);
  await expect(progress(page)).toHaveText('確認 1 / 59');
  await expect(page.locator('#log')).toContainText('down KeyA');
});

test('reset clears confirmed keys and the log', async ({ page }) => {
  await page.keyboard.press('KeyA');
  await page.getByRole('button', { name: 'リセット' }).click();
  await expect(progress(page)).toHaveText('確認 0 / 59');
  await expect(page.locator('#log')).toBeEmpty();
});

test('flags a re-press within 30ms as chatter', async ({ page }) => {
  // Dispatched in one task, so the gap is close to 0ms
  await page.evaluate(() => {
    for (const type of ['keydown', 'keyup', 'keydown', 'keyup']) {
      dispatchEvent(new KeyboardEvent(type, { code: 'KeyA', key: 'a' }));
    }
  });
  await expect(key(page, 'KeyA')).toHaveClass(/\bbad\b/);
});

test('does not flag a slow re-press', async ({ page }) => {
  await page.keyboard.press('KeyA');
  await page.waitForTimeout(100);
  await page.keyboard.press('KeyA');
  await expect(key(page, 'KeyA')).toHaveClass(/\bok\b/);
});

test('releasing Meta clears keys that got no keyup', async ({ page }) => {
  await page.keyboard.down('MetaLeft');
  await page.keyboard.down('KeyA');
  await page.keyboard.up('MetaLeft');
  await expect(key(page, 'KeyA')).not.toHaveClass(/\bdown\b/);
});

test('marks an Fn layer entry when its code arrives', async ({ page }) => {
  await page.keyboard.press('F1');
  await expect(page.locator('#fn .chip', { hasText: 'Fn+1 → F1' })).toHaveClass(/\bok\b/);
});

test('assign mode overrides a key code, survives reload, and can be removed', async ({ page }) => {
  await page.getByRole('button', { name: '割り当てモード' }).click();
  await key(page, 'KeyA').click();
  await page.keyboard.press('F8');
  await page.getByRole('button', { name: '割り当てモード' }).click();

  await page.reload();
  await page.keyboard.press('F8');
  await expect(key(page, 'F8')).toHaveClass(/\bok\b/);

  await page.getByRole('button', { name: '割り当て解除' }).click();
  await page.reload();
  await expect(key(page, 'F8')).toHaveCount(0);
  await expect(key(page, 'KeyA')).toHaveCount(1);
});

test('remembers layout, color and DIP switches', async ({ page }) => {
  await page.getByRole('button', { name: '日本語配列' }).click();
  await page.getByRole('button', { name: '墨' }).click();
  await page.locator('#sw3').check();
  await page.reload();
  await expect(page.locator('#kb .k')).toHaveCount(69);
  await expect(page.locator('.case')).toHaveAttribute('data-color', 'sumi');
  await expect(page.locator('#sw3')).toBeChecked();
});

// Each case turns one DIP switch on or off and lists the keys that must exist afterwards
const DIP_CASES = [
  { layout: '英語配列', sw: 2, on: true, keys: { Backspace: 'Delete' } },
  { layout: '英語配列', sw: 3, on: true, keys: { Backspace: 'BS' } },
  { layout: '英語配列', sw: 4, on: true, keys: { MetaRight: '◇' }, gone: ['MetaLeft'] },
  { layout: '英語配列', sw: 5, on: true, keys: { MetaLeft: '◇', AltLeft: 'Alt' }, order: ['MetaLeft', 'AltLeft'] },
  { layout: '日本語配列', sw: 1, on: false, keys: { 'NonConvert / Lang2': '無変換', 'Convert / Lang1': '変換' } },
  { layout: '日本語配列', sw: 2, on: false, keys: { 'ControlLeft / CapsLock': 'Control' } },
  { layout: '日本語配列', sw: 3, on: true, keys: { Delete: 'Del' }, gone: ['Backspace'] },
  { layout: '日本語配列', sw: 4, on: true, keys: { 'MetaLeft / MetaRight': '◇', 'ControlLeft / ControlRight': 'Ctrl' }, gone: ['ArrowUp'] },
  { layout: '日本語配列', sw: 5, on: true, keys: { MetaLeft: '◇', AltLeft: 'Alt' }, order: ['AltLeft', 'MetaLeft'] }
];
for (const { layout, sw, on, keys, gone = [], order } of DIP_CASES) {
  test(`${layout} SW${sw} ${on ? 'ON' : 'OFF'}`, async ({ page }) => {
    await page.getByRole('button', { name: layout }).click();
    await page.locator(`#sw${sw}`).setChecked(on);
    for (const [codes, label] of Object.entries(keys)) await expect(key(page, codes)).toHaveText(label);
    for (const codes of gone) await expect(key(page, codes)).toHaveCount(0);
    if (order) {
      const [first, second] = await Promise.all(order.map(c => key(page, c).boundingBox()));
      expect(first.x).toBeLessThan(second.x);
    }
  });
}

test('Mac mode does not require the Hankaku/Zenkaku key', async ({ page }) => {
  await page.getByRole('button', { name: '日本語配列' }).click();
  await expect(progress(page)).toHaveText('確認 0 / 67');
  await page.locator('#sw1').uncheck();
  await expect(progress(page)).toHaveText('確認 0 / 68');
});
