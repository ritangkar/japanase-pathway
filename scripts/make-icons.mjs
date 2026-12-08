// Generates PNG icons from original SVG art. Run: node scripts/make-icons.mjs
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const rounded = await readFile('public/favicon.svg');
const full = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#B23A5A"/><g transform="translate(76.8 76.8) scale(0.7)"><circle cx="256" cy="226" r="104" fill="#FFF5F8"/><path d="M96 372h320M148 372v48M364 372v48" stroke="#FFF5F8" stroke-width="28" stroke-linecap="round" fill="none"/></g></svg>`,
);
const fullBleed = Buffer.from(full.toString().replace(/<g[^]*<\/g>/, (g) => g));
await sharp(rounded).resize(192, 192).png().toFile('public/pwa-192.png');
await sharp(rounded).resize(512, 512).png().toFile('public/pwa-512.png');
await sharp(rounded).resize(180, 180).flatten({ background: '#B23A5A' }).png().toFile('public/apple-touch-icon.png');
await sharp(fullBleed).resize(512, 512).png().toFile('public/pwa-maskable-512.png');
console.log('icons written');
