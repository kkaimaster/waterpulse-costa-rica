import { test, expect } from '@playwright/test';

test.describe('Core demo task (PWA)', () => {
  test('loads, previews pooled allocation, saves and retrieves the same plan', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('div[role="note"]')).toContainText('SAMPLE data');
    // Cloud acceptance must never pass using browser-only storage.
    await expect(page.getByText(/LOCAL SAMPLE PREVIEW/)).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Dashboard: known sample numbers must render.
    await expect(page.locator('main')).toContainText('12,000 L');
    await expect(page.locator('main')).toContainText('22,500');
    await expect(page.locator('main')).toContainText('110,000');
    await expect(page.locator('table').first().locator('tbody tr')).toHaveCount(5);

    // Allocation: pooled mode with explicit transfer assumption is preselected by fixture.
    await page.getByRole('link', { name: 'Allocate' }).click();
    const pooled = page.getByRole('radio', { name: /Pooled simulation/ });
    await expect(pooled).toBeChecked();

    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Preview allocation' }).click();

    // Oracle values from expected-baseline.json (pooled).
    await expect(page.locator('main')).toContainText('3,200');
    await expect(page.locator('main')).toContainText('2,400');
    await expect(page.locator('main')).toContainText('2,000');
    await expect(page.locator('main')).toContainText('10,500');

    // Save; on success we navigate to the plan detail page with the stored result.
    await page.getByRole('button', { name: 'Save plan' }).click();
    await page.waitForURL(/\/plans\//, { timeout: 20000 });

    // The exact stored allocation must be visible after the reload-free navigation.
    await expect(page.locator('main')).toContainText('12,000 L');
    await expect(page.locator('main')).toContainText('10,500 L');

    // Persistence: reload the page and open the plan from the list — must match exactly.
    const savedUrl = page.url();
    await page.reload();
    await expect(page).toHaveURL(savedUrl);
    await expect(page.locator('main')).toContainText('Database (Supabase)');
    await page.getByRole('link', { name: 'Plans', exact: true }).click();
    const row = page.locator('table a[href^="/plans/"]').first();
    await expect(row).toBeVisible();
    await row.click();
    await expect(page.locator('main')).toContainText('12,000 L');
    await expect(page.locator('main')).toContainText('53.33%');
  });

  test('exposes language, theme and research library states', async ({ page }) => {
    await page.goto('/');

    // Spanish switch persists across reload.
    await page.locator('select[aria-label="Language"]').selectOption('es');
    await expect(page.locator('div[role="note"]')).toContainText('EJEMPLO');
    await page.reload();
    await expect(page.locator('div[role="note"]')).toContainText('EJEMPLO');

    // Dark theme flips the document dataset.
    const theme = page.locator('select[aria-label="Tema"]');
    await theme.selectOption('dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // Research library: nine read-only profiles.
    await page.getByRole('link', { name: 'Investigación' }).click();
    await expect(page.locator('article')).toHaveCount(9);
    await page.getByRole('link', { name: 'Ver perfil' }).first().click();
    await expect(page.locator('main')).toContainText('Desconocido (no verificado)');
  });
});
