const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{const o=Math.random;Math.random=()=>window.__RNG?window.__RNG():o();try{localStorage.setItem('gelande-3d','0')}catch(e){}});
await p.goto('file:///home/claude/gelande-shihainin/'+(process.env.PAGE||'_s.html'));await p.waitForTimeout(500);
const core=fs.readFileSync(__dirname+'/simcore.js','utf8');
const cfg={diffs:(process.env.DIFFS||'easy,normal,hard,real').split(','),pols:(process.env.POLS||'idle,play').split(','),seeds:+(process.env.SEEDS||3),price:+(process.env.PRICE||6500),trace:!!process.env.TRACE,over:process.env.OVER?JSON.parse(process.env.OVER):null};
const out=await p.evaluate(`(${core})(${JSON.stringify(cfg)})`);console.log(out);if(errs.length)console.log('ERR',errs.slice(0,3).join('|'));await b.close();})();
