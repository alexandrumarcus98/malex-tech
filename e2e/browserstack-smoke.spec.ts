import { expect, test } from '@playwright/test';

test.describe('malex-tech smoke & a11y', () => {
  test('renders cleanly on desktop and mobile with alt text and accessible controls', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
    expect((await page.title()).trim().length).toBeGreaterThan(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    const missingAlt = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.hasAttribute('alt'))
        .map((img) => img.outerHTML.slice(0, 80)),
    );
    expect(missingAlt).toEqual([]);

    const unlabeledButtons = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('button'))
        .filter((b) => {
          const rect = b.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return false;
          const label =
            (b.getAttribute('aria-label') || '').trim() ||
            (b.getAttribute('title') || '').trim() ||
            (b.textContent || '').trim();
          return !label;
        })
        .map((b) => b.outerHTML.slice(0, 80));
    });
    expect(unlabeledButtons).toEqual([]);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(mobileOverflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
});
