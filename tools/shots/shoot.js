const {open}=require('./probe.js');const fs=require('fs');
const TYPES=(process.env.TYPES||'triple').split(',');
(async()=>{const {b,p,errs}=await open(1100,760);
await p.evaluate(()=>{window.__W3='clear';window.__setDayF&&window.__setDayF(0.42);document.querySelectorAll('#modal:not([hidden]) [data-act=close]').forEach(x=>x.click());const pb=[...document.querySelectorAll('button')].find(x=>/一時停止/.test(x.textContent));if(pb)pb.click();
 const c=document.querySelector('.panel [aria-label="閉じる"], .side .close');});
await p.waitForTimeout(800);
await p.addStyleTag({content:'body *{visibility:hidden!important} canvas{visibility:visible!important}'});
// 左のパネルを閉じる
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='閉じる'||b.textContent.trim()==='×');if(x)x.click();});
const list=await p.evaluate(T=>{const M=window.__MK||null;return T.map(t=>({t,n:(G3.S&&window.G3&&G3.LIFT_TYPES&&true)?0:0}));},TYPES);
fs.mkdirSync('out',{recursive:true});
const JOBS=process.env.JOBS?process.env.JOBS.split(',').map(x=>x.split(':')):TYPES.flatMap(ty=>Array.from({length:JSON.parse(fs.readFileSync(__dirname+'/counts.json'))[ty]},(_,k)=>[ty,k]));
for(const [ty,mks] of JOBS){ const mk=+mks; {
  const info=await p.evaluate(([ty,mk])=>{const S=G3.S;S.lifts=[{id:1,type:ty,mk,mv:1,on:true,spd:1,down:0,age:0}];S.nextLift=2;const M=G3.lmk(S.lifts[0]);return {mk:M.mk,model:M.model};},[ty,mk]);
  await p.waitForTimeout(4500);
  for(const shot of ['car','stn']){
   const ok=await p.evaluate(([shot,ty])=>{const R=G3R;const d=R.liftDefs&&R.liftDefs[0];if(!d||!d.cf)return 'nodef';R.controls.dispatchEvent({type:'start'});const T=R.controls.target, C=R.camera;const dir=d.cf.dir, pp=d.cf.perp;const big=/gondola|ropeway|funitel/.test(ty);
    let tgt;if(ty==='carpet'){const belt=R.lifts.children[0]&&R.lifts.children[0].children[0];const v=belt.position.clone();if(shot==='stn'){v.x=v.x*0.6+d.A[0]*0.4;v.z=v.z*0.6+d.A[1]*0.4;}tgt=v;const k=shot==='stn'?0.7:1.6;C.position.set(tgt.x+pp[0]*14*k-dir[0]*8*k,tgt.y+6*k,tgt.z+pp[1]*14*k-dir[1]*8*k);T.copy(tgt);C.lookAt(tgt);R.controls.update();return 'ok';}
    if(shot==='stn'){const st=R.stations[0];const v=new (C.position.constructor)();if(st&&st.g){st.g.getWorldPosition(v);}else{v.set(d.A[0],0,d.A[1]);const pt=d.cf.pos(0,0);v.y=pt.y-6;}tgt=v.clone();tgt.y+=4;const k=ty==='ropeway'?3.4:big?2.6:1;C.position.set(tgt.x+pp[0]*16*k-dir[0]*15*k,tgt.y+7*k,tgt.z+pp[1]*16*k-dir[1]*15*k);}
    else{const cr=R.carriers&&R.carriers[0];let best=null;if(cr&&cr.im){const m=new (R.camera.matrix.constructor)(),v=new (C.position.constructor)();const want=ty==='ropeway'?0.5:big?0.22:(ty==='tbar'||ty==='rope'||ty==='carpet')?0.35:0.06;const A=d.cf.pos(want,0);for(let k=0;k<cr.im.count;k++){cr.im.getMatrixAt(k,m);v.setFromMatrixPosition(m);const dd=v.distanceTo(A);if(!best||dd<best.d)best={d:dd,v:v.clone()};}}
     if(!best){const A=d.cf.pos(0.06,1);best={v:A};}tgt=best.v.clone();const hang=ty==='rope'||ty==='tbar'||ty==='carpet'?1.5:big?(ty==='ropeway'?8:4):3.6;tgt.y-=hang*0.6;const k=(ty==='ropeway'?2.6:big?1.6:1.15)*(ty==='six'||ty==='quad'||ty==='fquad'?1.25:1);C.position.set(tgt.x+pp[0]*8*k-dir[0]*4*k,tgt.y+1.2*k,tgt.z+pp[1]*8*k-dir[1]*4*k);}
    T.copy(tgt);C.lookAt(tgt);R.controls.update();return 'ok';},[shot,ty]);
   await p.waitForTimeout(1200);
   const bb=await p.evaluate(()=>{const r=G3R.cv.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};});await p.screenshot({path:`out/${ty}_${mk}_${shot}.png`,clip:bb,timeout:180000});
   fs.appendFileSync('out/index.txt',`${ty}\t${mk}\t${shot}\t${info.mk}\t${info.model}\t${ok}\n`);
  }
 }
}
console.log('errs',errs.filter(e=>!/404/.test(e)).slice(0,5));await b.close();})();
