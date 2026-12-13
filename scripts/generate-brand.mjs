import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// All inputs are local. Keep the editable SVGs alongside their raster versions.
await sharp('public/og.svg').png().toFile('public/og.png');
const png = await sharp('public/favicon.svg').resize(32, 32).png().toBuffer();
const iconHeader = Buffer.alloc(22);
iconHeader.writeUInt16LE(1, 2); // Windows icon
iconHeader.writeUInt16LE(1, 4); // One image
iconHeader[6] = 32;
iconHeader[7] = 32;
iconHeader.writeUInt16LE(1, 10);
iconHeader.writeUInt16LE(32, 12);
iconHeader.writeUInt32LE(png.length, 14);
iconHeader.writeUInt32LE(iconHeader.length, 18);
await writeFile('public/favicon.ico', Buffer.concat([iconHeader, png]));
console.log('Generated public/og.png (1200×630) and public/favicon.ico (32×32) from the local SVGs.');
