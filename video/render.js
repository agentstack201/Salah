// يولّد الفيديو التعريفي: node video/render.js [fps] [onlyFrames...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
(async () => {
  const dir = __dirname;
  const html = fs.readFileSync(path.join(dir, 'promo.html'), 'utf8').replace('__POLY__', fs.readFileSync(path.join(dir, 'poly.json'), 'utf8'));
  const tmp = path.join(dir, '.build.html'); fs.writeFileSync(tmp, html);
  const fps = +(process.argv[2] || 30);
  const only = process.argv.slice(3).map(Number);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + tmp + '?capture', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  if (only.length) {
    for (const t of only) { await p.evaluate(t => seek(t), t); await p.screenshot({ path: path.join(dir, `.f${t}.png`) }); }
    await b.close(); return;
  }
  const out = path.join(dir, '..', 'public', 'media', 'promo.mp4');
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-preset', 'slow', '-movflags', '+faststart', '-an', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  const total = 24 * fps;
  for (let i = 0; i < total; i++) {
    await p.evaluate(t => seek(t), i / fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${total}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await p.evaluate(t => seek(t), 22.5);
  await p.screenshot({ path: path.join(dir, '..', 'public', 'media', 'poster.jpg'), type: 'jpeg', quality: 88 });
  await b.close();
  fs.unlinkSync(tmp);
})();
