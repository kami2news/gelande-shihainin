s=open('/home/claude/gelande-shihainin/index.html',encoding='utf-8').read()
i=s.index('\n',s.index("if (typeof module !== 'undefined') module.exports"))
s=s[:i]+"\nwindow.__E={buyStock,renewLift,buildLift,liftCost,LIFT_TYPES,newState,startSeason,advanceDay,nextSeason,resolveEvent,EVENTS,build,FAC,lvOf,fmax,renewLift,renewCost,repay,loan,DIFF,LOCS,goalsFor};\n"+s[i:]
open('/home/claude/gelande-shihainin/_s.html','w',encoding='utf-8').write(s)
