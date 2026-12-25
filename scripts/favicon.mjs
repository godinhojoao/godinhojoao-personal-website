// Rebuilds src/app/favicon.ico from assets/icon/app-icon.svg (16, 32 and 48 px, PNG-compressed entries).
// Run after changing the icon: node scripts/favicon.mjs
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const SIZES = [16, 32, 48];
const svg = await readFile(new URL("../assets/icon/app-icon.svg", import.meta.url));
const pngs = await Promise.all(
  SIZES.map((px) => sharp(svg, { density: (72 * px) / 64 }).resize(px, px).png().toBuffer()),
);

// ICO = 6-byte header + one 16-byte entry per image + the images themselves.
const header = Buffer.alloc(6 + 16 * SIZES.length);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(SIZES.length, 4);
let offset = header.length;
SIZES.forEach((px, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(px, entry); // width
  header.writeUInt8(px, entry + 1); // height
  header.writeUInt8(0, entry + 2); // no palette
  header.writeUInt8(0, entry + 3); // reserved
  header.writeUInt16LE(1, entry + 4); // colour planes
  header.writeUInt16LE(32, entry + 6); // bits per pixel
  header.writeUInt32LE(pngs[i].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += pngs[i].length;
});
await writeFile(new URL("../src/app/favicon.ico", import.meta.url), Buffer.concat([header, ...pngs]));
console.log(`src/app/favicon.ico: ${SIZES.join(", ")} px, ${offset} bytes`);
