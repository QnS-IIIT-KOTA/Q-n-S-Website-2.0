/**
 * Zero-feature-loss check (spec §4): every edition, link and verbatim string captured from the
 * live site in audit/content.json must exist in the rebuild. Team checks use the intentional
 * roster change (spec §5.5).
 */
import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const audit = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../audit/content.json'), 'utf8'));
const norm = (s: string) => s.replace(/\s+/g, ' ').replace(/[‘’]/g, "'").trim().toLowerCase();

async function pageText(page: Page) {
  return norm(await page.locator('body').innerText());
}
async function hrefs(page: Page) {
  return page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).href));
}

test.describe('parity with live site', () => {
  test.skip(({ isMobile }) => isMobile, 'content parity is viewport independent');

  test('journal: hero, curated picks, footer', async ({ page }) => {
    await page.goto('/');
    const text = await pageText(page);
    for (const s of [
      'The Official Magazine of IIIT Kota',
      'Quills & Stills',
      'Unveiling stories, one word at a time. A digital sanctuary for the aspiring journalists and artists of tomorrow.',
      'Read the Kota Diaries Issue',
      'Submit Your Work',
      'Curated Picks',
      'Vol. 2026',
      'Kota Diaries',
      'Latest Issue • Explore our newest release.',
      'Career Catalyst',
      'Explore career insights in our latest Instagram series.',
    ]) expect(text, s).toContain(norm(s));

    // footer is verbatim from the live site
    for (const line of (audit.footer as string).split('\n').map((l) => l.trim()).filter(Boolean)) {
      const expected = line === 'Masthead' ? 'Heads' : line; // spec C1
      expect(text, `footer: ${line}`).toContain(norm(expected));
    }

    const links = await hrefs(page);
    for (const l of audit.links.all as string[]) {
      const href = l.split(' -> ')[1];
      const edition = (audit.editions as { title: string; url: string }[]).find((e) => e.url === href);
      if (edition) {
        // Embedded magazines now open through the reader route (deep-linkable) instead of the raw URL.
        const slug = edition.title.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        expect(links.some((x) => x.endsWith(`/editions/${slug}`)), href).toBe(true);
      } else {
        expect(links, href).toContain(href);
      }
    }
    // ...and the reader still loads the exact live URL
    await page.getByRole('link', { name: 'Read Kota Diaries' }).click();
    await expect(page.locator('iframe')).toHaveAttribute('src', 'https://online.pubhtml5.com/ltmr/aupb/');
  });

  test('editions: all 16 with exact titles, seasons and reader targets', async ({ page }) => {
    await page.goto('/editions');
    const text = await pageText(page);
    expect(text).toContain(norm('The Archives'));
    expect(text).toContain(norm('A visual history of our literary journey.'));
    for (const e of audit.editions) {
      expect(text, e.title).toContain(norm(e.title));
      expect(text, e.season).toContain(norm(e.season));
    }
    expect(await page.locator('main ul > li').count()).toBe(audit.editions.length);

    // every reader URL is reachable: embeds through /editions/:slug, Yumpu as a direct link
    for (const e of audit.editions) {
      const card = page.getByRole('link', { name: new RegExp(`^Read ${e.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')},`) });
      await expect(card, e.title).toHaveCount(1);
      if (e.action === 'new-tab') {
        await expect(card).toHaveAttribute('href', e.url);
        await expect(card).toHaveAttribute('target', '_blank');
      } else {
        await card.click();
        await expect(page.locator('iframe')).toHaveAttribute('src', e.url);
        await page.keyboard.press('Escape');
        await expect(page.locator('iframe')).toHaveCount(0);
      }
    }
  });

  test('about: verbatim club copy and contact', async ({ page }) => {
    await page.goto('/about');
    const text = await pageText(page);
    const about = norm(audit.views.about.text as string).replace('submit your work', '');
    for (const chunk of (audit.views.about.text as string).split('\n').map((l: string) => l.trim()).filter((l: string) => l.length > 3)) {
      expect(text, chunk).toContain(norm(chunk));
    }
    expect(about.length).toBeGreaterThan(100);
    const links = await hrefs(page);
    expect(links).toContain('mailto:magazine.iiitkota@gmail.com');
  });

  test('heads: renamed, new coordinators, departed members removed, others kept', async ({ page }) => {
    await page.goto('/heads');
    await expect(page.getByRole('heading', { level: 1, name: 'Heads' })).toBeVisible();
    const text = await pageText(page);
    expect(text).toContain(norm('The People Behind the Pages'));
    for (const team of ['Coordinators', 'Design Team', 'Content Team', 'Photography & Editing Team', 'Social Media Team']) expect(text).toContain(norm(team));

    const coord = page.locator('section', { has: page.getByRole('heading', { name: 'Coordinators' }) });
    await expect(coord.getByText('Parijat Biswas')).toBeVisible();
    await expect(coord.getByText('Rohit', { exact: true })).toBeVisible();
    await expect(coord.getByText('Co-Coordinator', { exact: true })).toBeVisible();

    const departed = ['Mukul Katewa', 'Ankit Chaurasiya', 'Kashish Bhutia', 'Bharti Dhote', 'Anushka Patel', 'Muskan Agrawal', 'Dhrudeep Desai', 'Pinki', 'Ariga Sri Naga Charani', 'Tanveer Singh', 'Deepanshu', 'Shreyansh Jaiswal'];
    for (const n of departed) expect(text, n).not.toContain(norm(n));
    for (const m of audit.team as { name: string }[]) {
      if (!departed.includes(m.name)) expect(text, m.name).toContain(norm(m.name));
    }
    expect(text).toContain(norm('To be announced'));
  });
});
