import { test, expect } from '@playwright/test';

test.describe('Product Comparison Tool', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load page with title, category selector, and initial product card', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Price per Unit');
    await expect(page.locator('.subtitle')).toContainText('Compare prices across products');
    await expect(page.locator('#global-category')).toBeVisible();
    await expect(page.locator('.product-card')).toHaveCount(1);
    await expect(page.locator('#add-product')).toBeVisible();
  });

  test('should add a new product card when clicking Add Product', async ({ page }) => {
    await expect(page.locator('.product-card')).toHaveCount(1);

    await page.click('#add-product');

    await expect(page.locator('.product-card')).toHaveCount(2);
  });

  test('should display price per unit when filling product details', async ({ page }) => {
    const card = page.locator('.product-card').first();

    await card.locator('input[type="text"]').fill('Milk');
    await card.locator('input[placeholder="0.00"]').fill('3.00');
    await card.locator('input[placeholder="0"]').fill('100');

    const ppu = card.locator('.price-per-unit');
    await expect(ppu).toContainText('$0.0300');
    await expect(ppu).toContainText('/ ml');
  });

  test('should highlight best deal on cheapest product', async ({ page }) => {
    await page.click('#add-product');

    const cards = page.locator('.product-card');
    const card1 = cards.nth(0);
    const card2 = cards.nth(1);

    await card1.locator('input[type="text"]').fill('Expensive Milk');
    await card1.locator('input[placeholder="0.00"]').fill('5.00');
    await card1.locator('input[placeholder="0"]').fill('100');

    await card2.locator('input[type="text"]').fill('Cheap Milk');
    await card2.locator('input[placeholder="0.00"]').fill('2.00');
    await card2.locator('input[placeholder="0"]').fill('100');

    await expect(card2).toHaveClass(/best-deal/);
    await expect(card1).not.toHaveClass(/best-deal/);
  });

  test('should remove a product card when clicking remove button', async ({ page }) => {
    await page.click('#add-product');
    await expect(page.locator('.product-card')).toHaveCount(2);

    const card = page.locator('.product-card').first();
    await card.locator('.remove-btn').click();

    await expect(page.locator('.product-card')).toHaveCount(1);
  });

  test('should update unit options on all cards when global category changes', async ({ page }) => {
    await page.click('#add-product');

    const cards = page.locator('.product-card');
    const unitSelect1 = cards.nth(0).locator('select[id^="unit-"]');
    const unitSelect2 = cards.nth(1).locator('select[id^="unit-"]');

    // Default is volume
    await expect(unitSelect1.locator('option').first()).toHaveText('ml');
    await expect(unitSelect2.locator('option').first()).toHaveText('ml');

    // Change global category to mass
    await page.selectOption('#global-category', 'mass');

    await expect(unitSelect1.locator('option').first()).toHaveText('mg');
    await expect(unitSelect2.locator('option').first()).toHaveText('mg');
    await expect(unitSelect1.locator('option')).toHaveCount(5);
    await expect(unitSelect2.locator('option')).toHaveCount(5);
  });

  test('should update best deal when product details change', async ({ page }) => {
    await page.click('#add-product');

    const cards = page.locator('.product-card');
    const card1 = cards.nth(0);
    const card2 = cards.nth(1);

    await card1.locator('input[type="text"]').fill('Cheap');
    await card1.locator('input[placeholder="0.00"]').fill('1');
    await card1.locator('input[placeholder="0"]').fill('100');

    await card2.locator('input[type="text"]').fill('Expensive');
    await card2.locator('input[placeholder="0.00"]').fill('10');
    await card2.locator('input[placeholder="0"]').fill('100');

    await expect(card1).toHaveClass(/best-deal/);

    await card2.locator('input[placeholder="0.00"]').fill('0.50');

    await expect(card2).toHaveClass(/best-deal/);
    await expect(card1).not.toHaveClass(/best-deal/);
  });

  test('should convert units for comparison (L vs ml)', async ({ page }) => {
    await page.click('#add-product');

    const cards = page.locator('.product-card');
    const card1 = cards.nth(0);
    const card2 = cards.nth(1);

    // Product A: 1L for $3 → $0.003/ml
    await card1.locator('input[type="text"]').fill('Large Bottle');
    await card1.locator('input[placeholder="0.00"]').fill('3.00');
    await card1.locator('input[placeholder="0"]').fill('1');
    await card1.locator('select[id^="unit-"]').selectOption('L');

    // Product B: 100ml for $2 → $0.02/ml
    await card2.locator('input[type="text"]').fill('Small Bottle');
    await card2.locator('input[placeholder="0.00"]').fill('2.00');
    await card2.locator('input[placeholder="0"]').fill('100');
    await card2.locator('select[id^="unit-"]').selectOption('ml');

    // Product A should be the best deal
    await expect(card1).toHaveClass(/best-deal/);
    await expect(card2).not.toHaveClass(/best-deal/);
  });
});
