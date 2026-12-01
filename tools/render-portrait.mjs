// Render the same final frame used by Canvas into a static, transparent WebP.
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined});
try {
  const page=await browser.newPage();
  const source=await readFile('src/art/field.js','utf8');
  const bytes=Array.from(await readFile('public/art/portrait.bin'));
  const data=await page.evaluate(async ({source,bytes}) => {
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    try {
      const {makeField,paintField,FIELD_WIDTH,FIELD_HEIGHT,FORMATION_MS}=await import(url);
      const canvas=document.createElement('canvas');
      canvas.width=FIELD_WIDTH; canvas.height=FIELD_HEIGHT;
      paintField(canvas.getContext('2d'),makeField(new Uint8Array(bytes)),FORMATION_MS);
      return canvas.toDataURL('image/webp',.9).split(',')[1];
    } finally { URL.revokeObjectURL(url); }
  }, {source,bytes});
  await writeFile('public/art/vedha-points.webp',Buffer.from(data,'base64'));
} finally { await browser.close(); }
