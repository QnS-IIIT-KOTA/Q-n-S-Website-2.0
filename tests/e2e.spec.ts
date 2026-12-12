import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = ['/', '/editions', '/heads', '/about'];

test('primary navigation works and marks the active page', async ({ page, isMobile }) => {
  await page.goto('/');
  for (const [label, path, h1] of [
    ['Editions', '/editions', 'The Archives'],
    ['Heads', '/heads', 'Heads'],
    ['About', '/about', 'The Club'],
  ] as const) {
    if (isMobile) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: label }).click();
    } else {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label }).click();
    }
    await expect(page).toHaveURL(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
    if (!isMobile) await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
  }
});

test('mobile menu: labelled, Esc closes, has Submit', async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  for (const l of ['Home', 'Editions', 'Heads', 'About']) await expect(menu.getByRole('link', { name: l })).toBeVisible();
  await expect(menu.getByRole('link', { name: /Submit Your Work/ })).toHaveAttribute('href', 'mailto:magazine.iiitkota@gmail.com');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

test('hero opens the Kota Diaries reader over the journal; back closes it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Read the Kota Diaries Issue' }).click();
  await expect(page).toHaveURL('/editions/kota-diaries');
  const dialog = page.getByRole('dialog', { name: 'Kota Diaries' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('iframe')).toHaveAttribute('src', 'https://online.pubhtml5.com/ltmr/aupb/');
  await expect(page.getByRole('heading', { level: 1, name: 'Quills & Stills' })).toBeAttached(); // journal stays behind
  await page.goBack();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL('/');
});

test('reader deep link, close button returns to editions and restores focus', async ({ page }) => {
  await page.goto('/editions/glitchpop');
  const dialog = page.getByRole('dialog', { name: 'Glitchpop' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close reader' })).toBeFocused();
  await page.getByRole('button', { name: 'Close reader' }).click();
  await expect(page).toHaveURL('/editions');
  await expect(dialog).toHaveCount(0);
});

test('unknown edition and old routes redirect', async ({ page }) => {
  await page.goto('/editions/not-a-real-issue');
  await expect(page).toHaveURL('/editions');
  await page.goto('/masthead');
  await expect(page).toHaveURL('/heads');
  await page.goto('/team');
  await expect(page).toHaveURL('/heads');
  await page.goto('/nope');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A page left blank.');
});

test('pillar tabs follow the WAI-ARIA tabs pattern', async ({ page }) => {
  await page.goto('/');
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await tabs.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('lens');
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
});

test('external links are safe', async ({ page }) => {
  for (const r of routes) {
    await page.goto(r);
    const bad = await page.$$eval('a[target="_blank"]', (as) => as.filter((a) => !/noopener/.test(a.getAttribute('rel') || '')).map((a) => a.getAttribute('href')));
    expect(bad, r).toEqual([]);
  }
});

for (const r of routes) {
  test(`a11y: ${r} has no serious axe violations`, async ({ page }) => {
    await page.goto(r);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)).toEqual([]);
  });
}

test('no horizontal overflow on any page', async ({ page }) => {
  for (const r of routes) {
    await page.goto(r);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, r).toBeLessThanOrEqual(0);
  }
});

test.describe('with motion enabled', () => {
  test.use({ reducedMotion: 'no-preference' });
  test('preloader counts to 100 and lifts; headline then reveals', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/');
    const loader = page.getByRole('progressbar', { name: /Loading/ });
    await expect(loader).toBeVisible();
    await expect(loader).toHaveCount(0, { timeout: 30_000 });
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible({ timeout: 10_000 });
    await expect(h1).toHaveAttribute('data-revealed', '');
    await page.waitForTimeout(1600);
    const box = await h1.boundingBox();
    expect(box && box.height).toBeGreaterThan(40);
  });
});


test.describe('preloader once per session', () => {
  test.use({ reducedMotion: 'no-preference' });
  test('second page load skips the loader', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/editions');
    await expect(page.getByRole('progressbar')).toHaveCount(0, { timeout: 30_000 });
    await page.goto('/about');
    await page.waitForTimeout(300);
    await expect(page.getByRole('progressbar')).toHaveCount(0);
  });
});

test('tier 0 (reduced motion) shows the hero poster instead of WebGL', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('[data-hero-stage]');
  await expect(stage).toHaveAttribute('data-tier', '0');
  await expect(stage.locator('canvas')).toHaveCount(0);
  await expect(stage.locator('img')).toHaveCount(1);
});

test('tier 0 About shows a still of the open book, not WebGL', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('[data-book-poster] img')).toHaveCount(1);
  await expect(page.locator('[data-book]')).toHaveCount(0);
});

test.describe('3D spine shelf (forced tier 1)', () => {
  test('arrows, keys and filters drive the caption', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'one viewport is enough for behaviour');
    test.setTimeout(60_000);
    await page.goto('/editions?tier=1&nointro');
    const shelf = page.locator('[data-shelf]');
    await expect(shelf).toBeVisible();
    const caption = page.locator('[aria-live="polite"]').filter({ hasText: /Read|Instagram/ });
    await expect(caption).toContainText('Kota Diaries');
    await page.getByRole('button', { name: 'Next edition' }).click();
    await expect(caption).toContainText('Quillboard Ed. 2');
    await shelf.focus();
    await page.keyboard.press('End');
    await expect(caption).toContainText('Career Catalyst');
    await expect(caption.getByRole('link', { name: /Instagram/ })).toHaveAttribute('target', '_blank');
    await page.getByRole('button', { name: '2022', exact: true }).click();
    await expect(page.getByRole('button', { name: '2022', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(caption).toContainText('Jaipur Diaries');
    await caption.getByRole('link', { name: /Read Jaipur Diaries/ }).click();
    await expect(page).toHaveURL(/\/editions\/jaipur-diaries/);
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});
