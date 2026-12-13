// Renders the home-screen icons from the Hangul mark. Run: npm run icons
import sharp from "sharp";
const glyph = `<path fill="none" stroke="#fff" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round" d="M17 18h15v16M43 16v21m0-11h8M24 43v8h22"/>`;
const rounded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0e6958"/>${glyph}</svg>`;
// Full-bleed square with the mark inside the maskable safe zone (also used for iOS, which rounds corners itself).
const square = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0e6958"/><g transform="translate(32 32) scale(${scale}) translate(-32 -33.5)">${glyph}</g></svg>`;
const out = "public/icons/";
await sharp(Buffer.from(rounded)).resize(192, 192).png().toFile(out + "icon-192.png");
await sharp(Buffer.from(rounded)).resize(512, 512).png().toFile(out + "icon-512.png");
await sharp(Buffer.from(square(0.72))).resize(512, 512).png().toFile(out + "maskable-512.png");
await sharp(Buffer.from(square(0.86))).resize(180, 180).png().toFile(out + "apple-touch-icon.png");
console.log("icons written");
