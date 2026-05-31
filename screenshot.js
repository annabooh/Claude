const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({
    executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--ignore-certificate-errors']
  });

  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1080, height: 1350 }
  });

  const page = await context.newPage();

  // Intercept image requests and return a warm beige 1x1 pixel when blocked
  await page.route('**/*.png', async (route) => {
    const url = route.request().url();
    if (url.startsWith('https://d8j0ntlcm91z4') || url.startsWith('https://d2ol7oe51mr4n9')) {
      // Serve a warm beige 1×1 PNG as fallback — the CSS background-color covers the area
      await route.abort();
    } else {
      await route.continue();
    }
  });

  const htmlPath = 'file://' + path.resolve(__dirname, 'ad.html');
  await page.goto(htmlPath, { waitUntil: 'domcontentloaded', timeout: 15000 });

  // Give fonts and layout a moment to settle
  await page.waitForTimeout(800);

  await page.screenshot({
    path: path.resolve(__dirname, 'eleanor_co_ad.png'),
    clip: { x: 0, y: 0, width: 1080, height: 1350 }
  });

  await browser.close();
  console.log('Screenshot saved: eleanor_co_ad.png');
})();
