// Downloads the photos and icons of the Figma layout ("v2 Bose" page).
// Usage: npm run assets
//
//  * photos -> images-src/<name>.png (the source for `npm run images`)
//  * icons  -> src/includes/sprite.svg (SVG sprite, the colours are replaced with currentColor)
//
// The URLs come from the Figma MCP server (get_design_context) and expire 7 days after they were
// created. If a download fails with 403/404, export the same layers from Figma by hand
// (the layer names are in the comments below) into images-src/ with the file names from this list.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = 'https://www.figma.com/api/mcp/asset/';

// name -> asset id. The layer in the Figma file is in the comment.
const photos = {
  hero: '674dfade-1c99-4d64-9f89-fe0afef23b2d.png', // Bose (1260) / Image
  logo: '4166de15-6732-40d1-b045-bfb44da4ab7b.png', // Icons & Logo / Logo
  'product-1': '9c8546b9-bf22-45af-a16c-2fdb2c22154b.png', // Person 1 / Image
  'product-2': '81d50ab1-efa2-41b4-852b-10ff9b5e28b0.png', // Person 2 / Image
  'product-3': '6b00550f-167e-4598-946c-51174e0f5e20.png', // Person 3 / Image
  'headphones-narrow': 'b09aee24-1543-4007-8033-efe030b19e51.png', // Photos 1 / right image
  'headphones-wide-lg': 'e5bc0b74-1e35-4553-a538-10fba6e96dd7.png', // Bose (1260) Photos 1 / left
  'headphones-wide-md': '68907a81-80fe-4481-96e5-55b1cc9caf89.png', // Bose (744) Photos 1 / left
  'headphones-wide-sm': 'b46d2bea-8325-4c91-996a-b4aef643b35b.png', // Bose (320) Photos 1 / left
  'speakers-wide': '2b147691-4716-4198-8fe8-d95fa49655e9.png', // Photos 2 / left image
  'speakers-narrow': '3a93f08b-0fc1-4bda-8c9b-31c3b05a69af.png', // Photos 2 / right image
  'sunglasses-narrow': '015faab5-2036-4430-af5e-be5da587c8c7.png', // Photos 3 / left image
  'sunglasses-wide': 'cc926662-e7f7-408e-8de4-a95655f89ab6.png', // Photos 3 / right image
  banner: '135f77c7-5d0f-42c8-95e3-46b792142eae.png', // Bose (1260) bottom banner
};

// The icons of the "Icons & Logo" frame (24px masters; they are scaled with CSS)
const icons = {
  'phone-call': '824d90ff-65b6-4775-b8b4-612e1e04b318.svg',
  'burger-menu': 'b1798b5f-4021-4133-b586-b753fc472533.svg',
  'burger-menu-hover': '558b818e-8988-4f32-b187-a4b62e2a71c1.svg',
  close: 'ab379c42-ffbe-4977-be01-4a078ee970a9.svg',
};

async function download(file) {
  const response = await fetch(base + file, { redirect: 'follow' });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

// <svg viewBox="..."> ... </svg> -> <symbol id="icon-<name>" viewBox="..."> ... </symbol>
function toSymbol(name, svg) {
  const match = svg.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/i);
  if (!match) {
    throw new Error(`${name}: no <svg> element found`);
  }
  const [, attributes, inner] = match;
  let viewBox = attributes.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) {
    const width = attributes.match(/width="([\d.]+)/)?.[1];
    const height = attributes.match(/height="([\d.]+)/)?.[1];
    viewBox = `0 0 ${width} ${height}`;
  }
  const colored = inner.replace(
    /\b(fill|stroke)="(?!none|currentColor|url)[^"]*"/g,
    '$1="currentColor"',
  );
  return `  <symbol id="icon-${name}" viewBox="${viewBox}">${colored.trim()}</symbol>`;
}

const failed = [];

await mkdir(path.join(root, 'images-src'), { recursive: true });
for (const [name, file] of Object.entries(photos)) {
  try {
    const data = await download(file);
    await writeFile(path.join(root, 'images-src', `${name}.png`), data);
    console.log(`photo  ${name}  (${(data.length / 1024).toFixed(0)} KB)`);
  } catch (error) {
    failed.push(name);
    console.error(`FAILED ${name}: ${error.message}`);
  }
}

const symbols = [];
for (const [name, file] of Object.entries(icons)) {
  try {
    const svg = (await download(file)).toString('utf8');
    symbols.push(toSymbol(name, svg));
    console.log(`icon   ${name}`);
  } catch (error) {
    failed.push(name);
    console.error(`FAILED ${name}: ${error.message}`);
  }
}

if (symbols.length > 0) {
  const sprite = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position: absolute" aria-hidden="true">',
    ...symbols,
    '</svg>',
    '',
  ].join('\n');
  await writeFile(path.join(root, 'src/includes/sprite.svg'), sprite);
  console.log('\nsrc/includes/sprite.svg written');
}

if (failed.length > 0) {
  console.error(`\nNot downloaded: ${failed.join(', ')}`);
  process.exit(1);
}
console.log('\nNext step: npm run images');
