const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
await p.addInitScript(()=>{const o=Math.random;Math.random=()=>window.__RNG?window.__RNG():o();});
await p.goto('file:///home/claude/gelande-shihainin/_s.html');await p.waitForTimeout(400);
const cfg={N:+(process.env.N||4),seeds:+(process.env.SEEDS||2),diff:process.env.DIFF||'normal',locs:process.env.LOCS?process.env.LOCS.split(','):null,only:process.env.ONLY?process.env.ONLY.split(','):null,noauto:!!process.env.NOAUTO,pre:process.env.PRE?process.env.PRE.split(','):null};
console.log(await p.evaluate(`(${fs.readFileSync(__dirname+'/roi.js','utf8')})(${JSON.stringify(cfg)})`));await b.close();})();
