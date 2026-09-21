// Rasterise un SVG en PNG (échelle 2) avec le Chromium préinstallé de Playwright.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [svg, png] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome', args: ['--no-sandbox'] });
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
