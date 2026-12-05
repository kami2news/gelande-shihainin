(CFG)=>{const E=window.__E;let seed=1;function mul(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}window.__RNG=mul;
function pickEv(s){const ev=E.EVENTS.find(e=>e.id===s.pendingEvent);if(!ev){s.pendingEvent=null;return;}let i=ev.choices.findIndex(c=>!c.ok||c.ok(s));if(i<0)i=ev.choices.length-1;try{E.resolveEvent(s,i);}catch(e){s.pendingEvent=null;}}
const out=[];const locs=CFG.locs||Object.keys(E.LOCS);const M=[0,0,0,0];const D=[[],[],[],[]];
for(const loc of locs){for(let sd=1;sd<=CFG.seeds;sd++){seed=sd*7919+loc.length*31;const s=E.newState(loc,'T','normal','normal');s.money+=200000;s.cfg.auto=1;s.lv.snowgun=CFG.gl;
 for(let k=0;k<CFG.N;k++){E.startSeason(s);let r='ok',g=0,d=0;const dd=[];while(r!=='end'&&r!=='over'&&g++<400){r=E.advanceDay(s);if(r==='event')pickEv(s);d++;const m=d<=31?0:d<=62?1:d<=90?2:3;M[m]+=s.last?s.last.V:0;dd.push(Math.round(s.depth));}
 D[0].push(dd[0]);D[1].push(dd[14]);D[2].push(dd[30]);D[3].push(dd[60]);E.nextSeason(s);}}}
const t=M.reduce((a,b)=>a+b);out.push('月別比率 12月'+(M[0]/t*100).toFixed(1)+' 1月'+(M[1]/t*100).toFixed(1)+' 2月'+(M[2]/t*100).toFixed(1)+' 3月'+(M[3]/t*100).toFixed(1));
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]+' (10%:'+a[Math.floor(a.length*.1)]+')';};out.push('積雪 12/1 '+med(D[0])+' 12/15 '+med(D[1])+' 12/31 '+med(D[2])+' 1/30 '+med(D[3]));return out.join('\n');}
