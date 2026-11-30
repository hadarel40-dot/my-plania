const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + process.argv[2] + '/index.html');
  const ev = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('.scene').forEach((sc, si) => {
      const s = +sc.dataset.start; out.push({ t: s, k: 'cut', si });
      sc.querySelectorAll('.a[data-in]').forEach(el => {
        const t = s + +el.dataset.in, c = el.className, an = el.dataset.anim || '';
        let k = null;
        if (/chip2|seats|badge|gtag|limit|live/.test(c)) k = 'ting';
        else if (/stk/.test(c) && an === 'pop') k = 'pop';
        else if (/stk|heart/.test(c)) k = 'pop';
        else if (/price2/.test(c)) k = 'price';
        else if (/post/.test(c)) k = 'pop';
        else if (/notif/.test(c)) k = 'notify';
        else if (/phone|editor/.test(c)) k = 'whoosh';
        else if (/strike/.test(c)) k = 'swipe';
        else if (/bubble me/.test(c)) k = 'typing';
        else if (/bubble ai/.test(c)) k = 'pop';
        else if (el.closest('.days')) k = 'tick';
        else if (el.querySelector('.huge')) k = 'boom';
        else if (el.closest('.cap') && el.parentElement.firstElementChild === el) k = 'click';
        else if (/down/.test(c)) k = 'ting';
        if (k) out.push({ t: +t.toFixed(3), k, si });
      });
    });
    return out;
  });
  console.log(JSON.stringify(ev)); await b.close();
})();
