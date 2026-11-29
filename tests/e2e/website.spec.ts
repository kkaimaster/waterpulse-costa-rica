import { test, expect } from '@playwright/test';

test.describe('Public website', () => {
  test('home explains the service and links the app when configured', async ({ page }) => {
    await page.goto(`${process.env.SITE_TEST_URL ?? 'http://127.0.0.1:4174'}/`);
    await expect(page.locator('h1')).toContainText('Water planning support for communities');
    await expect(page.locator('main')).toContainText('SDG 6');
    const cta = page.getByRole('link', { name: /Open the demo app|Abrir la aplicación demo/ });
    const pending = page.getByText('App link will be published at release');
    expect((await cta.count()) + (await pending.count())).toBeGreaterThan(0);
  });

  test('research pages render nine read-only profiles with unknowns visible', async ({ page }) => {
    await page.goto(`${process.env.SITE_TEST_URL ?? 'http://127.0.0.1:4174'}/research`);
    await expect(page.locator('article')).toHaveCount(9);
    await page.locator('a[href^="/research/"]').first().click();
    await expect(page.locator('main')).toContainText('Unknown (not verified)');
    await expect(page.locator('main')).toContainText('Read-only research');
  });

  test('evidence page documents methods, safety and credits', async ({ page }) => {
    await page.goto(`${process.env.SITE_TEST_URL ?? 'http://127.0.0.1:4174'}/evidence`);
    await expect(page.locator('main')).toContainText('Evidence, methods & ethics');
    await expect(page.locator('main')).toContainText('whole-litre');
    await expect(page.locator('main')).toContainText('No real payments');
    await expect(page.locator('main')).toContainText('Codex/Voyager');
  });
});
