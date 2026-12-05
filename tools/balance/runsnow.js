const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
await p.addInitScript(()=>{const o=Math.random;Math.random=()=>window.__RNG?window.__RNG():o();});
await p.goto('file:///home/claude/gelande-shihainin/_s.html');await p.waitForTimeout(400);
const cfg={N:+(process.env.N||4),seeds:+(process.env.SEEDS||3),diff:process.env.DIFF||"normal",gl:(process.env.GL||"0,1,3").split(",").map(Number),locs:process.env.LOCS?process.env.LOCS.split(","):null};
console.log(await p.evaluate(`(${fs.readFileSync(__dirname+'/snow.js','utf8')})(${JSON.stringify(cfg)})`));await b.close();})();
