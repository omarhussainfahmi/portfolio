// Rebuild the four public share cards from approved local assets.
import { chromium } from '@playwright/test';
import { readFile, mkdir } from 'node:fs/promises';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const font = (
    await readFile(
      'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
    )
  ).toString('base64');
  for (const [slug, name, caption, asset, accent] of [
    ['stocklumo', 'Stocklumo', 'Streaming market data', 'images/stocklumo-home-dark', '#67e7bb'],
    ['mirfaq', 'Mirfaq', 'Bilingual commerce & booking', 'images/mirfaq-coastal-home', '#97d4ff'],
    ['next-chapter', 'Next Chapter', 'Book discovery & reading lists', 'images/next-chapter-cover', '#f1b691'],
    ['asp-net-project', 'ASP.NET', 'MVC validation & service design', 'art/code', '#b0a2ff'],
  ]) {
    const image = (await readFile('public/' + asset + '.webp')).toString('base64');
    await page.setContent(`<style>
 @font-face{font-family:Manrope;src:url(data:font/woff2;base64,${font})}*{margin:0}body{font-family:Manrope;color:#f8f9fc;background:radial-gradient(ellipse at 90% 70%,${accent}33,transparent 59%),#090a12;padding:65px;height:500px;display:flex;flex-direction:column;justify-content:space-between}header{display:flex;align-items:center;gap:26px;font-size:22px;font-weight:650}b{color:${accent};font-size:46px;font-weight:850;letter-spacing:-4px}
 h1{font-size:${name.length > 10 ? 82 : 96}px;letter-spacing:-5px;line-height:1.25}p{font-size:30px;color:${accent};margin-top:10px}footer{font-size:20px;letter-spacing:3px;font-weight:650;color:#bcc2df}img{position:absolute;top:115px;right:-80px;width:604px;height:410px;object-fit:${asset.startsWith('art') ? 'contain' : 'cover'};border-radius:22px;transform:perspective(1180px) rotateY(-18deg) rotateZ(4deg);box-shadow:0 38px 58px #0004}
 ${slug === 'next-chapter' || slug === 'mirfaq' ? 'img{width:540px;height:auto;top:186px;right:46px;border-radius:10px}' : ''}
 </style><header><b>OF.</b>Omar Hussain Fahmi</header><main><h1>${name}</h1><p>${caption}</p></main><img src="data:image/webp;base64,${image}"><footer>ENGINEERING CASE STUDY</footer>`);
    await page.evaluate(() => Promise.all([document.fonts.ready, document.images[0].decode()]));
    await mkdir('public/social/' + slug, { recursive: true });
    await page.screenshot({ path: 'public/social/' + slug + '/og.png' });
  }
} finally {
  await browser.close();
}
