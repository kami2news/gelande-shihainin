(CFG)=>{const E=window.__E;let seed=1;function mul(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}window.__RNG=mul;
function pickEv(s){const ev=E.EVENTS.find(e=>e.id===s.pendingEvent);if(!ev){s.pendingEvent=null;return;}let i=ev.choices.findIndex(c=>!c.ok||c.ok(s));if(i<0)i=ev.choices.length-1;try{E.resolveEvent(s,i);}catch(e){s.pendingEvent=null;}}
function run(loc,sd,act,diff){seed=sd*7919+loc.length*31;const s=E.newState(loc,'T','normal',diff);s.money+=200000;if(diff!=='hard'&&diff!=='real'&&!CFG.noauto)s.cfg.auto=1;(CFG.pre||[]).forEach(id=>{try{if(id==='quad'||id==='pair')E.buildLift(s,id,0);else E.build(s,id);}catch(e){}});let cost=0;
 if(act){const m0=s.money;act(s);cost=m0-s.money;}seed=sd*7919+loc.length*31+12345;
 let op=0,vis=0,rev=0,cst=0;for(let n=0;n<CFG.N;n++){E.startSeason(s);let r='ok',g=0;while(r!=='end'&&r!=='over'&&g++<400){r=E.advanceDay(s);if(r==='event')pickEv(s);}const h=s.history[s.history.length-1];op+=h?h.op:0;vis+=s.stats.visitors;rev+=s.stats.revenue;cst+=s.stats.cost;E.nextSeason(s);}
 return {op:op/CFG.N,vis:vis/CFG.N,rev:rev/CFG.N,cst:cst/CFG.N,cost};}
const locs=CFG.locs||Object.keys(E.LOCS);const acts={base:null};const ONLY=CFG.only;
['snowgun','groomer','restaurant','rental','parking','course','lodge','lights','school','shop','onsen'].forEach(id=>acts[id]=s=>E.build(s,id));
acts.pair=s=>E.buildLift(s,'pair',0);['triple','fquad','quad','six','gondola','funitel','gondola10','ropeway'].forEach(t=>{acts['L:'+t]=s=>E.buildLift(s,t,0);});acts.onsen2=s=>{E.build(s,'onsen');E.build(s,'onsen');};acts.rental_st=s=>{E.build(s,'rental');['ski','board','boots','wear'].forEach(id=>{try{E.buyStock(s,id,Math.round(s.rental.stock[id]*0.6))}catch(e){}});};acts.renew=s=>E.renewLift(s,s.lifts[0].id);
const out=[];const B={};for(const k in acts){if(ONLY&&k!=='base'&&!ONLY.includes(k))continue;let op=0,vis=0,rev=0,cst=0,cost=0,n=0;for(const loc of locs)for(let sd=1;sd<=CFG.seeds;sd++){const r=run(loc,sd,acts[k],CFG.diff);op+=r.op;vis+=r.vis;rev+=r.rev;cst+=r.cst;cost+=r.cost;n++;}
 B[k]={op:op/n,vis:vis/n,rev:rev/n,cst:cst/n,cost:cost/n};}
const b=B.base;out.push(`base 営業利益/期 ${Math.round(b.op)} 来場 ${Math.round(b.vis)} 売上 ${Math.round(b.rev)} 費用 ${Math.round(b.cst)} 利益率 ${Math.round(b.op/b.rev*100)}% 客単価 ${Math.round(b.rev*10000/b.vis)}円`);
for(const k in B){if(k==='base')continue;const x=B[k],d=x.op-b.op;out.push(`${k.padEnd(10)} 投資 ${Math.round(x.cost)} 営業利益/期 ${d>=0?'+':''}${Math.round(d)} 来場 ${((x.vis/b.vis-1)*100).toFixed(1)}% 売上 ${((x.rev/b.rev-1)*100).toFixed(1)}% 回収 ${d>0?(x.cost/d).toFixed(1)+'期':'回収できない'}`);}
return out.join('\n');}
