// اختبار خريطة Cesium: node video/test-map.js <outDir>
const { chromium, devices } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [], failed = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  p.on('requestfailed', r => failed.push(r.url().slice(0, 90)));
  await p.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { const el = document.querySelector('#coverage'); window.scrollTo(0, el.offsetTop + 260); });
  await p.waitForSelector('text=انقر هنا للتحكم', { timeout: 90000 });
  await p.waitForTimeout(6500);
  await p.screenshot({ path: `${out}/home.jpg`, quality: 80 });
  const regions = await p.$$eval('#coverage button', bs => bs.map(b => b.textContent.trim()));
  const names = ["الرياض","مكة المكرمة","المدينة المنورة","المنطقة الشرقية","القصيم","عسير","تبوك","حائل","الحدود الشمالية","جازان","نجران","الباحة","الجوف"];
  const results = [];
  for (const n of names) {
    await p.locator('#coverage div.mt-8 button', { hasText: new RegExp('^' + n + '$') }).click();
    await p.waitForTimeout(4200);
    const title = await p.locator('#coverage aside h3').textContent().catch(() => null);
    results.push(`${n} -> ${title}`);
    if (['الرياض', 'عسير', 'المنطقة الشرقية', 'تبوك'].includes(n)) await p.screenshot({ path: `${out}/r-${n}.jpg`, quality: 80 });
  }
  console.log(results.join('\n'));
  // الهبوط إلى مدينة
  await p.locator('#coverage aside button', { hasText: 'الطائف' }).click().catch(async () => {});
  await p.locator('#coverage div.mt-8 button', { hasText: /^مكة المكرمة$/ }).click(); await p.waitForTimeout(4000);
  await p.locator('#coverage aside button', { hasText: /^الطائف$/ }).click(); await p.waitForTimeout(4200);
  await p.screenshot({ path: `${out}/city.jpg`, quality: 80 });
  // تحكم: تفعيل، تدوير، إمالة، تكبير، العودة
  await p.click('text=انقر هنا للتحكم');
  for (const l of ['تدوير لليمين', 'إمالة أكثر', 'تكبير', 'تصغير']) { await p.click(`[aria-label="${l}"]`); await p.waitForTimeout(1400); }
  await p.screenshot({ path: `${out}/controls.jpg`, quality: 80 });
  await p.click('[aria-label="عرض المملكة كاملة"]'); await p.waitForTimeout(3500);
  console.log('ERRORS:', JSON.stringify(errs, null, 1));
  console.log('FAILED (unique hosts):', [...new Set(failed.map(u => new URL(u).host))].join(', '));
  // جوال
  const c = await b.newContext({ ...devices['iPhone 14'] }); const m = await c.newPage();
  const merrs = []; m.on('pageerror', e => merrs.push(e.message));
  await m.goto('http://localhost:3000/', { waitUntil: 'networkidle' }); await m.waitForTimeout(2500);
  await m.evaluate(() => { const el = document.querySelector('#coverage'); window.scrollTo(0, el.offsetTop + 380); });
  await m.waitForSelector('text=انقر للتحكم بالخريطة', { timeout: 90000 }); await m.waitForTimeout(6000);
  await m.screenshot({ path: `${out}/mobile.jpg`, quality: 80 });
  await m.locator('#coverage div.mt-8 button', { hasText: /^جازان$/ }).click(); await m.waitForTimeout(4500);
  await m.evaluate(() => { const el = document.querySelector('#coverage'); window.scrollTo(0, el.offsetTop + 380); }); await m.waitForTimeout(800);
  await m.screenshot({ path: `${out}/mobile-region.jpg`, quality: 80 });
  console.log('MOBILE width', await m.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), 'errors', merrs);
  await b.close();
})();
