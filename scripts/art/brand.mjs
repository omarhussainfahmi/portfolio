// Rebuild the OF. favicon, installable icons and share image with local type and CGI.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { chromium } from 'playwright';

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
<defs><linearGradient id="ink" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#272742"/><stop offset="1" stop-color="#080910"/></linearGradient></defs>
<rect x="1" y="1" width="126" height="126" rx="30" fill="url(#ink)" stroke="#635d8d" stroke-width="2"/>
<circle cx="38" cy="64" r="23" fill="none" stroke="#fafaff" stroke-width="13"/>
<path d="M67 35H109V47H80V59H102V71H80V93H67Z" fill="#fafaff"/>
<circle cx="103" cy="85" r="8.7" fill="#b0a2ff"/></svg>`;
await writeFile('public/favicon.svg', icon + '\n');
for (const w of [192, 512])
  await sharp(Buffer.from(icon), { density: w })
    .resize(w)
    .png()
    .toFile('public/icon-' + w + '.png');

const data = async (path) => (await readFile(path)).toString('base64');
const font = await data('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2');
const text = await data('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
const image = await data('public/art/assembly.webp');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html><html lang="en"><head><style>
  @font-face{font-family:Manrope;font-weight:200 800;src:url('data:font/woff2;base64,${font}')}
  @font-face{font-family:Inter;font-weight:100 900;src:url('data:font/woff2;base64,${text}')}
  *{box-sizing:border-box}
  body{margin:0;background:#080910;color:#f7f7fc;font:500 22px Inter;overflow:hidden}
  main{position:relative;width:1200px;height:630px;padding:58px 68px;background:radial-gradient(ellipse 470px 500px at 76% 50%,#272559 0%,#0d0f20 65%,transparent)}
  .brand{font:700 42px Manrope;letter-spacing:-.085em}
  span{color:#b0a2ff}
  h1{font:700 88px/.99 Manrope;letter-spacing:-.063em;word-spacing:.06em;margin:89px 0 32px -4px}
  p{color:#c6bdff;font-size:26px;letter-spacing:-.035em}
  footer{font-size:18px;color:#babbd0;position:absolute;left:68px;bottom:56px}
  img{position:absolute;width:596px;right:-2px;top:16px}
  i{position:absolute;border:1px solid #b0a2ff3d;right:18px;top:35px;width:560px;height:560px;border-radius:50%}
  i+i{width:715px;height:302px;right:-67px;top:168px;transform:rotate(-30deg)}
  </style></head><body><main><div class="brand">OF<span>.</span></div>
  <h1>Omar Hussain<br>Fahmi<span>.</span></h1>
  <p>Full-stack development &amp; SAP</p>
  <footer>Jeddah, Saudi Arabia</footer>
  <i></i><i></i><img alt="" src="data:image/webp;base64,${image}"></main></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const capture = await page.screenshot();
  await sharp(capture).png({ palette: true, quality: 96, effort: 9 }).toFile('public/og.png');
} finally {
  await browser.close();
}
