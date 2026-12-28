import { test, expect } from '@playwright/test';
import { mockProducts } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({ json: mockProducts });
  });
});

test('adds a specific product to cart and updates header badge and flyout', async ({ page }) => {
  await page.goto('/');

  const mugCard = page.getByRole('listitem').filter({ hasText: 'Ceramic Coffee Mug' });
  await mugCard.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible();
  const flyout = page.getByLabel('Cart summary');
  await expect(flyout.getByText('Items: 1')).toBeVisible();
  await expect(flyout.getByText('Total: $15.50')).toBeVisible();
});

test('updates item quantities, removes items, and clears cart on cart page', async ({ page }) => {
  await page.goto('/');

  await page
    .getByRole('listitem')
    .filter({ hasText: 'Ceramic Coffee Mug' })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Wireless Mouse' })
    .getByRole('button', { name: 'Add to cart' })
    .click();

  await page.getByRole('link', { name: 'View cart' }).click();
  await expect(page).toHaveURL(/#\/cart$/u);

  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Increase quantity of Ceramic Coffee Mug' }).click();
  await expect(main.getByLabel('Quantity of Ceramic Coffee Mug', { exact: true })).toHaveText('2');
  await expect(main.getByText('Total: $60.99')).toBeVisible();

  await main.getByRole('button', { name: 'Remove Wireless Mouse' }).click();
  await expect(main.getByText('Wireless Mouse')).toBeHidden();

  await main.getByRole('button', { name: 'Clear cart' }).click();
  await expect(main.getByText('Your cart is empty')).toBeVisible();
});

test('persists cart across navigation and full page reload', async ({ page }) => {
  await page.goto('/');

  await page
    .getByRole('listitem')
    .filter({ hasText: 'Mechanical Keyboard' })
    .getByRole('button', { name: 'Add to cart' })
    .click();

  await page.getByRole('link', { name: 'Cart (1)' }).click();
  await expect(page).toHaveURL(/#\/cart$/u);

  await page.reload();

  const main = page.getByRole('main');
  await expect(main.getByText('Mechanical Keyboard')).toBeVisible();
  await expect(main.getByText('Total: $89.00')).toBeVisible();

  await page.getByRole('link', { name: 'Catalog' }).click();
  await expect(page.getByRole('link', { name: 'Cart (1)' })).toBeVisible();
});

test('toggles light/dark theme and persists it across reload', async ({ page }) => {
  await page.goto('/');

  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: 'Theme: Light' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();

  await page.reload();

  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();
});
