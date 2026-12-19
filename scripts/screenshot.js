import { chromium } from '@playwright/test';

const base = process.env.DEMO_URL || 'http://127.0.0.1:3301';
const samples = [
  { title: 'Clarify empty search results', description: 'Show a useful next step instead of a blank list after filtering.', status: 'Resolved', priority: 'Low' },
  { title: 'Check filter behavior after editing', description: 'Verify that moving an issue to Resolved removes it from the Open view.', status: 'In progress', priority: 'Medium' },
  { title: 'Preserve draft after a failed save', description: 'The issue text should stay in the form if the API is unavailable.', status: 'Open', priority: 'High' },
];
for (const body of samples) {
  const res = await fetch(base + '/api/issues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error('Could not prepare example data.');
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  for (const [name, viewport] of [['desktop', { width: 1280, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport });
    await page.goto(base);
    await page.getByRole('heading', { name: samples[2].title }).waitFor();
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error(name + ' layout overflows');
    await page.screenshot({ path: 'docs/' + name + '.png', fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
}

