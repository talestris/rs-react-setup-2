import { test, expect } from '@playwright/test';
import { mockCharacterApi } from './mockApi';

test.beforeEach(async ({ page }) => {
  await mockCharacterApi(page);
});

test('paginates the character list and updates url', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();

  await page.getByRole('button', { name: 'Next' }).click();

  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Summer Smith')).toBeVisible();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Summer Smith')).toBeVisible();
});

test('searches characters, resets page to 1, and handles empty results', async ({ page }) => {
  await page.goto('/characters?page=2');

  await page.getByLabel('Search characters').fill('empty');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=empty$/u);
  await expect(page.getByText(/No characters found for "empty"/u)).toBeVisible();

  await page.getByRole('button', { name: 'Reset search' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('opens and closes detail panel while preserving URL and browser history', async ({ page }) => {
  await page.goto('/characters?page=1&search=rick');

  await page.getByRole('link', { name: /Rick Sanchez/u }).click();
  await expect(page).toHaveURL(/\/characters\/1\?page=1&search=rick$/u);

  const detailPanel = page.getByRole('complementary', { name: 'Character details' });

  await expect(detailPanel).toBeVisible();
  await expect(detailPanel).toContainText('Origin: Mock Earth (C-137)');

  await page.getByRole('link', { name: 'Close' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(detailPanel).not.toBeVisible();

  await page.goBack();
  await expect(detailPanel).toBeVisible();
});

test('renders 404 page on unknown route and navigates back to catalog', async ({ page }) => {
  await page.goto('/some-unknown-route');

  await expect(page.getByRole('heading', { name: /404/u })).toBeVisible();
  await page.getByRole('link', { name: 'Back to Catalog' }).click();

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});
