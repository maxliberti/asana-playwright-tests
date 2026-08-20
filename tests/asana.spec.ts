import { test, expect } from '@playwright/test';
import testCases from '../data/testCases.json';

const BASE_URL = 'https://create-asana-like-pr-39y5.bolt.host/';

test.describe('Asana Board Data-Driven Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.getByRole('textbox', { name: 'Username' }).fill('admin');
    await page.getByRole('textbox', { name: 'Password' }).fill('password123');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    // Ensure dashboard loads
    await expect(page.getByRole('button', { name: 'Sign in' })).not.toBeVisible();
  });

  for (const data of testCases) {
    test(`${data.id}: Verify "${data.cardTitle}" in "${data.project}" under "${data.column}"`, async ({ page }) => {
      // 1. Switch project tab
      await page.getByRole('button', { name: new RegExp(data.project, 'i') }).click();

      // 2. Scope strictly to the specific column
      const columnHeading = page.getByRole('heading', { name: new RegExp(`^${data.column}`, 'i') });
      const column = page.locator('div, section').filter({ has: columnHeading }).first();

      // 3. Locate the specific card heading, then step up to its parent card container
      const cardTitle = column.getByRole('heading', { name: data.cardTitle, exact: true });
      await expect(cardTitle).toBeVisible();

      // xpath=.. steps directly to the card container holding this heading and its tags
      const card = cardTitle.locator('xpath=..');

      // 4. Verify exact tags inside this specific card
      for (const tag of data.tags) {
        await expect(card.getByText(tag, { exact: true })).toBeVisible();
      }
    });
  }
});