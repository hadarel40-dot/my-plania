const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
await p.goto('file://'+process.argv[2]);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
for(let i=1;i<=7;i++){const el=await p.$('#s'+i);await el.screenshot({path:`slide${i}.png`,omitBackground:true});}
await b.close();})();
