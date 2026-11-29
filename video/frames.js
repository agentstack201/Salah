const { chromium } = require('playwright');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('console', m => m.type() === 'error' && console.log('console:', m.text()));
  await p.goto('http://localhost:3000/studio');
  await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  for (const t of ts) { const s = Date.now(); await p.evaluate(t => seek(+t), t); await p.screenshot({ path: `${out}/g${t}.jpg`, quality: 85 }); console.log(t, Date.now() - s, 'ms'); }
  await b.close();
})();
