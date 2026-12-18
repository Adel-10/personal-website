// Optional local asset export. Requires Chrome, Playwright and FFmpeg with libx264.
// From the portfolio root, run node scripts/contact/render.mjs. No export runs at deploy time.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { build } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const fps = 30;
const introFrames = 2 * fps;
const loopFrames = 5 * fps;
const views = [
  ['colonnade', 1280, 800],
  ['colonnade-portrait', 640, 1200]
];

const [bundle] = await build({
  configFile: false, logLevel: 'error',
  build: {
    write: false,
    lib: { entry: 'scripts/contact/scene.js', formats: ['iife'], name: 'Colonnade' }
  }
});

async function encode(page, file, start, end) {
  const encoder = spawn(process.env.FFMPEG || 'ffmpeg', [
    '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-an', '-vf', 'scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-movflags', '+faststart', file
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  const closed = once(encoder, 'close');
  try {
    // Exclude the end frame. Its pose is the next clip's first frame.
    for (let i = start; i < end; i++) {
      const png = await page.evaluate(frame => exportFrame(frame, 'image/png'), i);
      if (!encoder.stdin.write(Buffer.from(png, 'base64'))) await once(encoder.stdin, 'drain');
    }
  } finally {
    encoder.stdin.end();
  }
  const [code] = await closed;
  if (code !== 0) throw new Error('FFmpeg failed for ' + file);
  console.log(file, statSync(file).size, 'bytes');
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const [name, width, height] of views) {
    const page = await browser.newPage();
    page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text()); });
    await page.evaluate(bundle.output[0].code + '\nglobalThis.createScene = Colonnade.createColonnade;');
    await page.evaluate(({ width, height, fps, introFrames, loopFrames }) => {
      const canvas = new OffscreenCanvas(width, height);
      const scene = createScene(canvas);
      globalThis.exportFrame = async (frame, type) => {
        scene.render(frame / loopFrames, (frame + introFrames) / fps);
        const blob = await canvas.convertToBlob({ type, quality: .82 });
        const reader = new FileReader();
        return new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      };
    }, { width, height, fps, introFrames, loopFrames });

    const base = 'public/assets/' + name;
    const poster = await page.evaluate(() => exportFrame(0, 'image/webp'));
    writeFileSync(base + '.webp', Buffer.from(poster, 'base64'));
    console.log('Rendering', name, width, height);
    await encode(page, base + '-intro.mp4', -introFrames, 0);
    await encode(page, base + '.mp4', 0, loopFrames);
    await page.close();
  }
} finally {
  await browser.close();
}
