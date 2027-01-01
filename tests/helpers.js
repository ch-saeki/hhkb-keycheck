// Shared setup and locators for the specs
import { expect } from '@playwright/test';

const PAGE = new URL('../index.html', import.meta.url).href;

export async function openPage({ page }) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(PAGE);
  expect(errors).toEqual([]);
}

// The key's tooltip lists the codes it accepts
export const key = (page, codes) => page.locator(`#kb .k[title="${codes}"]`);
