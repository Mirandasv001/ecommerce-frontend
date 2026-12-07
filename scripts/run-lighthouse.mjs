import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'reports', 'lighthouse');

const baseUrl = process.env.LIGHTHOUSE_BASE_URL || 'http://127.0.0.1:3000';
const productSlug = process.env.PRODUCT_SLUG || 'menu-super-campero-camperitos';

/**
 * `provided` (default) measures the app as served on this machine: no synthetic
 * slow-network throttling, which is appropriate for a localhost production
 * build. Set LIGHTHOUSE_THROTTLING=simulated to apply Lighthouse's desktop
 * network/CPU model instead (slower, more conservative scores).
 */
const throttlingMethod = process.env.LIGHTHOUSE_THROTTLING === 'simulated'
  ? 'simulated'
  : 'provided';

const routes = [
  { name: 'home', path: '/' },
  { name: 'products', path: '/products' },
  { name: 'product-detail', path: `/products/${productSlug}` },
  { name: 'checkout', path: '/checkout' },
];

const onlyCategories = ['performance', 'accessibility', 'best-practices', 'seo'];

async function main() {
  await mkdir(outDir, { recursive: true });

  const chrome = await chromeLauncher.launch({
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage'],
  });

  const summary = [];

  try {
    for (const route of routes) {
      const url = `${baseUrl}${route.path}`;
      console.log(`\nAuditing ${url} (throttling: ${throttlingMethod}) ...`);

      const result = await lighthouse(url, {
        port: chrome.port,
        output: ['json', 'html'],
        logLevel: 'error',
        onlyCategories,
        throttlingMethod,
        formFactor: 'desktop',
        screenEmulation: {
          mobile: false,
          width: 1350,
          height: 940,
          deviceScaleFactor: 1,
          disabled: false,
        },
      });

      if (!result || !result.report) {
        throw new Error(`No se obtuvo reporte para ${url}`);
      }

      const [jsonReport, htmlReport] = result.report;

      await writeFile(path.join(outDir, `${route.name}.json`), jsonReport, 'utf8');
      await writeFile(path.join(outDir, `${route.name}.html`), htmlReport, 'utf8');

      const audits = result.lhr.audits;
      const score = result.lhr.categories.performance?.score ?? null;

      summary.push({
        ruta: route.path,
        throttling: throttlingMethod,
        performance: score === null ? 'N/A' : Math.round(score * 100),
        LCP: audits['largest-contentful-paint']?.displayValue ?? 'N/A',
        CLS: audits['cumulative-layout-shift']?.displayValue ?? 'N/A',
        INP: audits['interaction-to-next-paint']?.displayValue ?? 'N/A',
        FCP: audits['first-contentful-paint']?.displayValue ?? 'N/A',
        TBT: audits['total-blocking-time']?.displayValue ?? 'N/A',
      });
    }
  } finally {
    await chrome.kill();
  }

  console.table(summary);
  await writeFile(
    path.join(outDir, 'summary.json'),
    JSON.stringify(summary, null, 2),
    'utf8'
  );
  console.log(`\nReportes guardados en ${outDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
