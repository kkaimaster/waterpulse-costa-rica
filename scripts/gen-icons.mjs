import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

function crc32(buf) {
  let c;
  const table = [];
  for (let n = 0; n < 256; n++) {
    c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  let crc = 0xffffffff;
  for (const byte of buf) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width, height, pixels) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 4);
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      row[1 + x * 4] = pixels[idx];
      row[2 + x * 4] = pixels[idx + 1];
      row[3 + x * 4] = pixels[idx + 2];
      row[4 + x * 4] = pixels[idx + 3];
    }
    rows.push(row);
  }
  const idat = deflateSync(Buffer.concat(rows));
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function mix(a, b, t) {
  return [0, 1, 2].map((i) => Math.round(a[i] * (1 - t) + b[i] * t));
}

const TEAL = [13, 125, 140];
const NAVY = [17, 94, 122];
const WHITE = [232, 241, 245];

function drawIcon(size, maskable) {
  const pixels = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2 + size * (maskable ? 0.02 : 0.05);
  const dropR = size * (maskable ? 0.25 : 0.29);
  const waveR = size * (maskable ? 0.14 : 0.16);
  const tipY = cy - dropR;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      let color;
      if (dist <= dropR) {
        const wave = Math.hypot(dx, (dy + dropR * 1.28) * 1.15);
        color = wave <= waveR ? mix(WHITE, TEAL, 0.35) : mix(TEAL, NAVY, Math.min(1, dist / dropR) * 0.35);
      } else {
        const tipDx = Math.abs(dx);
        const tipDy = tipY - y;
        const inTip = tipDy > 0 && tipDy < dropR * 0.95 && tipDx < (1 - tipDy / (dropR * 0.95)) * dropR * 0.34;
        if (inTip) color = mix(TEAL, NAVY, Math.min(1, tipDy / dropR) * 0.3);
        else color = mix(TEAL, NAVY, Math.min(1, dist / (size * 0.72)) * 0.4);
      }
      pixels[idx] = color[0];
      pixels[idx + 1] = color[1];
      pixels[idx + 2] = color[2];
      pixels[idx + 3] = 255;
    }
  }
  return pixels;
}

const outDir = new URL('../apps/pwa/public/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
  ['apple-touch-icon.png', 180, true],
];
for (const [name, size, maskable] of targets) {
  const png = encodePng(size, size, drawIcon(size, maskable));
  const path = `${outDir}${name}`;
  writeFileSync(path, png);
  console.log(path, png.length, 'bytes');
}
