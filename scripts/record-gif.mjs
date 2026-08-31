#!/usr/bin/env node
/**
 * Records the README GIF by driving the demo in a real browser.
 *
 * Playwright screenshots each frame, gifenc encodes them. The ffmpeg Playwright
 * bundles is a stripped webm-only build with no GIF muxer and no palette
 * filters, so the encoding happens here.
 *
 * The point this GIF has to make is that the content under the shader is still
 * live, so it drags a text selection across the terminal panel. A picture of a
 * CRT can't do that, and the highlight showing through the mask is the proof.
 *
 *   npm run demo &
 *   node scripts/record-gif.mjs
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium } from '@playwright/test';
import gifenc from 'gifenc';
import pngjs from 'pngjs';

const { GIFEncoder, applyPalette, quantize } = gifenc;
const { PNG } = pngjs;

const URL = process.env.DEMO_URL ?? 'http://localhost:5173';
const OUT = 'docs/demo.gif';
const WIDTH = 900;
const HEIGHT = 620;

const frames = [];

async function shoot(page, delay = 90) {
  const png = PNG.sync.read(await page.screenshot({ type: 'png' }));
  frames.push({ data: new Uint8Array(png.data), delay });
}

const hold = (page, ms) => shoot(page, ms);

async function glide(page, to, steps = 7, { dragging = false } = {}) {
  const from = glide.at ?? { x: 40, y: 40 };

  for (let i = 1; i <= steps; i++) {
    const x = from.x + ((to.x - from.x) * i) / steps;
    const y = from.y + ((to.y - from.y) * i) / steps;
    await page.mouse.move(x, y);
    await page.evaluate(({ x, y }) => window.__moveCursor?.(x, y), { x, y });
    await shoot(page, dragging ? 70 : 60);
  }

  glide.at = to;
}

async function boxOf(page, selector) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`no box for ${selector}`);
  return box;
}

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
});
const page = await context.newPage();
await page.goto(URL, { waitUntil: 'networkidle' });
// Let the shader get a couple of frames down before the first screenshot.
await page.waitForTimeout(600);

await page.evaluate(() => {
  const cursor = document.createElement('div');
  cursor.style.cssText =
    'position:fixed;z-index:2147483647;width:22px;height:22px;margin:-2px 0 0 -2px;pointer-events:none';
  cursor.innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22">' +
    '<path d="M5 3l14 8.5-6 1.2L10.5 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/>' +
    '</svg>';
  document.body.append(cursor);
  window.__moveCursor = (x, y) => {
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
  };
  window.__moveCursor(40, 40);
});

await hold(page, 900);

// 1. Drag a selection across the terminal. This is the whole argument: the text
//    under the shader is real text, not a rasterised picture of some.
const terminal = await boxOf(page, '.terminal');
const start = { x: Math.round(terminal.x + 18), y: Math.round(terminal.y + 30) };
const end = { x: Math.round(terminal.x + terminal.width - 30), y: Math.round(terminal.y + 78) };

await glide(page, start, 7);
await page.mouse.down();
await hold(page, 250);
await glide(page, end, 9, { dragging: true });
await page.mouse.up();
await hold(page, 2400);

// 2. Clear it and move on to the other tubes.
await page.mouse.click(end.x, end.y + 90);
await page.evaluate(() => getSelection()?.removeAllRanges());
await hold(page, 400);

for (const preset of ['shadowmask', 'broadcast', 'handheld']) {
  await page.evaluate((name) => {
    document.querySelector(`crt-screen[preset="${name}"]`)?.scrollIntoView({ block: 'center' });
  }, preset);
  await hold(page, 500);
  // A few frames each, so the flicker and roll actually show up as movement.
  for (let i = 0; i < 5; i++) await shoot(page, 120);
  await hold(page, 1100);
}

await browser.close();

// One palette across every frame. The masks are fine-grained and per-frame
// quantising makes them shimmer, which is exactly what this effect must not do.
const sample = frames.filter((_, i) => i % 2 === 0);
const merged = new Uint8Array(sample.reduce((n, f) => n + f.data.length, 0));
let at = 0;
for (const frame of sample) {
  merged.set(frame.data, at);
  at += frame.data.length;
}

const palette = quantize(merged, 256, { format: 'rgb565' });
const encoder = GIFEncoder();

for (const frame of frames) {
  encoder.writeFrame(applyPalette(frame.data, palette, 'rgb565'), WIDTH, HEIGHT, {
    palette,
    delay: frame.delay,
  });
}

encoder.finish();
mkdirSync(dirname(OUT), { recursive: true });
const bytes = encoder.bytes();
writeFileSync(OUT, bytes);

const seconds = frames.reduce((n, f) => n + f.delay, 0) / 1000;
console.log(`${OUT}: ${frames.length} frames, ${seconds.toFixed(1)}s, ${(bytes.length / 1e6).toFixed(2)} MB`);
