const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const F = path.resolve(__dirname, '../fonts');
const font = (n, f) => `@font-face{font-family:${n};src:url(file://${F}/${f})}`;
const css = font('Rubik','fontsource-rubik-5.0.20/files/rubik-latin-400-normal.woff2') + font('RubikB','fontsource-rubik-5.0.20/files/rubik-latin-800-normal.woff2') + font('Rubik','fontsource-rubik-5.0.20/files/rubik-hebrew-400-normal.woff2') + font('RubikB','fontsource-rubik-5.0.20/files/rubik-hebrew-800-normal.woff2') + font('Sec','fontsource-secular-one-5.0.12/files/secular-one-hebrew-400-normal.woff2');
const BG = '#1E402F', PINK = '#F4B3C0', CREAM = '#F8F4EF';
// phone window: x 160..920 (760w), y 440..1864 (1424h), radius 44
const frame = (h, s) => `<!doctype html><html dir=rtl><style>${css}
*{margin:0}body{width:1080px;height:1920px;background:transparent;font-family:Rubik}
.mask{position:absolute;left:160px;top:440px;width:760px;height:1424px;border-radius:44px;box-shadow:0 0 0 2000px ${BG};outline:6px solid ${PINK};outline-offset:-1px}
.t{position:absolute;top:150px;left:60px;right:60px;text-align:center}
h1{font-family:Sec;color:${PINK};font-size:84px;line-height:1.05}
p{color:#fff;font-size:44px;margin-top:18px;line-height:1.25}
</style><div class=mask></div><div class=t><h1>${h}</h1>${s?`<p>${s}</p>`:''}</div>`;
const end = (h, s, cta) => `<!doctype html><html dir=rtl><style>${css}
*{margin:0}body{width:1080px;height:1920px;background:${CREAM};font-family:Rubik;position:relative}
.top{height:820px;background:#3E564E;position:relative}
.top img{position:absolute;bottom:0;left:0;width:1080px}
.c{text-align:center;padding:90px 70px 0}
h1{font-family:Sec;color:${BG};font-size:80px;line-height:1.1}
p{color:#4a5a52;font-size:44px;margin-top:26px;line-height:1.3}
.b{display:inline-block;margin-top:70px;background:${BG};color:${CREAM};font-family:RubikB;font-size:50px;padding:34px 80px;border-radius:30px}
</style><div class=top><img src="file://${__dirname}/header.png"></div><div class=c><h1>${h}</h1><p>${s}</p><div class=b>${cta}</div></div>`;
const jobs = JSON.parse(fs.readFileSync(process.argv[2]));
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const j of jobs) {
    fs.writeFileSync(__dirname+"/tmp.html", j.end ? end(j.h, j.s, j.cta) : frame(j.h, j.s)); await pg.goto("file://"+__dirname+"/tmp.html"); await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    await pg.screenshot({ path: j.out, omitBackground: !j.end });
  }
  await b.close();
})();
