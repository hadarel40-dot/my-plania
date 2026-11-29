const { chromium } = require('playwright');
const [,, dir, out, mode] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + dir + '/index.html'); await p.evaluate(() => document.fonts.ready);
  const total = await p.evaluate(() => TOTAL), fps = 30;
  const times = mode === "preview" ? [2.5,5.8,19.2,21.7,24.2,26.6,29.1,39.5] : null;
  if (times) { for (const t of times) { await p.evaluate(t => render(t), t); await p.screenshot({ path: `${out}/p_${t}.jpg`, type:'jpeg', quality: 80 }); } }
  else { const N = Math.round(total*fps); for (let i=0;i<N;i++){ await p.evaluate(t => render(t), i/fps); await p.screenshot({ path: `${out}/${String(i).padStart(5,'0')}.jpg`, type:'jpeg', quality: 92 }); if(i%150==0) console.log(i,'/',N); } }
  await b.close();
})();
