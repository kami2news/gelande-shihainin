(CFG)=>{const E=window.__E;let seed=1;function mul(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}window.__RNG=mul;
function pickEv(s){const ev=E.EVENTS.find(e=>e.id===s.pendingEvent);if(!ev){s.pendingEvent=null;return;}let i=ev.choices.findIndex(c=>!c.ok||c.ok(s));if(i<0)i=ev.choices.length-1;try{E.resolveEvent(s,i);}catch(e){s.pendingEvent=null;}}
const out=[];const locs=CFG.locs||Object.keys(E.LOCS);
for(const gl of CFG.gl){const agg={};for(const loc of locs){let cl=0,first=0,vis=0,op=0,n=0,warm=[0,0],thin=0;for(let sd=1;sd<=CFG.seeds;sd++){seed=sd*7919+loc.length*31;const s=E.newState(loc,'T','normal',CFG.diff||'normal');s.money+=200000;s.cfg.auto=1;s.lv.snowgun=gl;
 for(let k=0;k<CFG.N;k++){E.startSeason(s);let r='ok',g=0,d=0,f=-1,c=0,t=0;while(r!=='end'&&r!=='over'&&g++<400){r=E.advanceDay(s);if(r==='event')pickEv(s);d++;if(s.depth>=20&&f<0)f=d;if(s.depth<20)c++;else if(s.depth<60)t++;}
  const h=s.history[s.history.length-1];cl+=c;thin+=t;first+=f<0?d:f;vis+=s.stats.visitors;op+=h?h.op:0;n++;if(s.yrT>=0.8){warm[0]+=h?h.op:0;warm[1]++;}E.nextSeason(s);}}
 agg[loc]=`休業${(cl/n).toFixed(1)}日 雪薄${(thin/n).toFixed(1)}日 初営業${(first/n).toFixed(1)}日目 来場${Math.round(vis/n)} 営業利益${Math.round(op/n)} 暖冬利益${warm[1]?Math.round(warm[0]/warm[1]):'-'}(${warm[1]})`;}
 out.push('造雪Lv'+gl);for(const k in agg)out.push('  '+k.padEnd(11)+agg[k]);}
return out.join('\n');}
