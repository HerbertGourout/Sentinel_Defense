// Rasterise un SVG en PNG (échelle 2) avec le Chromium préinstallé de Playwright.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [svg, png] = process.argv.slice(2);
  // Par défaut, le Chromium installé par Playwright (npx playwright install chromium), quel que soit
  // le système ; SENTINEL_CHROMIUM permet d'imposer un exécutable dans un environnement contrôlé.
  const browser = await chromium.launch({ executablePath: process.env.SENTINEL_CHROMIUM || undefined, args: ['--no-sandbox'] });
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  const src = require('fs').readFileSync(svg, 'utf8');
  const m = src.match(/width="(\d+)" height="(\d+)"/);
  await page.setViewportSize({ width: +m[1], height: +m[2] });
  await page.setContent(`<html><body style="margin:0">${src}</body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: png, clip: { x: 0, y: 0, width: +m[1], height: +m[2] } });
  await browser.close();
  console.log('✔', path.basename(png));
})();
