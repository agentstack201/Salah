// يولّد الفيديو السينمائي للخريطة: يتطلب تشغيل الموقع محلياً (npm start) ثم: node video/render-globe.js
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const fps = 30, dur = 22;
  const media = path.join(__dirname, '..', 'public', 'media');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('http://localhost:3000/studio');
  await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-filter_complex', '[0:v]split=2[a][b];[b]scale=1280:720[s]',
    '-map', '[a]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-preset', 'slow', '-movflags', '+faststart', '-an', path.join(media, 'hero-ksa.mp4'),
    '-map', '[s]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-preset', 'slow', '-movflags', '+faststart', '-an', path.join(media, 'hero-ksa-720.mp4')],
    { stdio: ['pipe', 'ignore', 'ignore'] });
  for (let i = 0; i < fps * dur; i++) {
    await p.evaluate(t => seek(t), i / fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 90 === 0) console.log('frame', i);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await p.evaluate(t => seek(t), 18);
  await p.screenshot({ path: path.join(media, 'hero-ksa.jpg'), type: 'jpeg', quality: 85 });
  await b.close();
})();
