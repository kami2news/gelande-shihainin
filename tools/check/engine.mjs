// エンジン（DOM に触れない部分）を Node で動かす。検査と計測で共用
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src');
export function load(file) {
  let js; const EXP = 'EVENTS,LOCS,FAC,LIFT_TYPES,LIFT_MAKERS,TECHS,GREENS,SCENARIOS,TOURNS,SPONSORS,CAMPS,GCAMPS,PRODS,ROLES,RANK_NAMES,ACH,FAULTS,RENT_BRANDS,RENT_ITEMS,INS,TRENDS,EXPAND,RPACTS,LSTARS,SYN,SEGS,CFEAT,DIFF,newState,startSeason,advanceDay,nextSeason,resolveEvent,build,buildLift,setCfg,liftCost,lvOf,fmax,loan,repay,renewLift,renewCost,peekDay,buildCourse,buyGreen,hasGreen,ensureMgmt';
  const V2 = 'V2F,skyOf,nightOf,shiftQ,bestShift,setNP,skyLines,SKYT,SHIFTK,avalLv,REGS,probeYear,handVerdict,skyP,callOf,hireStaff,tyAct,tyCan,tyLead,tyXY,tyFc,siteXY,gsky,trailOf,trailIdeas,rerouteCourse,crsTr,trTags,trNames,trK,trShut,trailQ,nCourses,courseOpen,crsNm,avalLv,LOCGEO,trDirN,HOMO,RACES,homoCheck,homologate,bidRace,raceMiss,raceNow,setRaceWet,BONDS,devCourse,buildCourse,courseOf,ridgeY';
  if (file) { const h = fs.readFileSync(file, 'utf8'); const a = h.indexOf("/* ===== ENGINE"), b = h.indexOf('/* ===== UI: 画面描画'); js = h.slice(a, b); }
  else { const o = JSON.parse(fs.readFileSync(path.join(SRC, 'parts.json'), 'utf8')).filter(f => f.startsWith('engine/')); js = o.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join(''); js = js.slice(js.indexOf('/* ===== ENGINE')); }
  return new Function(`const COURSE_N=[0,1,2,3,4,5,7,9,12,16,20];${js}\nreturn {${EXP}${file ? '' : ',' + V2},setR(f){R=f;}};`)();
}
