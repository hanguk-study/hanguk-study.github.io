// Builds desktop/hanguk.ico (16–256 px, PNG-compressed) for the Windows desktop shortcut.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const glyph = `<path fill="none" stroke="#fff" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round" d="M17 18h15v16M43 16v21m0-11h8M24 43v8h22"/>`;
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0e6958"/>${glyph}</svg>`);
const sizes = [16, 24, 32, 48, 64, 128, 256];
const images = await Promise.all(sizes.map((size) => sharp(svg, { density: 72 * size / 64 * 4 }).resize(size, size).png().toBuffer()));

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = images.map((png, i) => {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(sizes[i] % 256, 0); entry.writeUInt8(sizes[i] % 256, 1);
  entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8); entry.writeUInt32LE(offset, 12);
  offset += png.length;
  return entry;
});
writeFileSync("desktop/hanguk.ico", Buffer.concat([header, ...entries, ...images]));
console.log("desktop/hanguk.ico written");
