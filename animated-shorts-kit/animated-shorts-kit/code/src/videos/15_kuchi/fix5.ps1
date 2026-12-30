$src=Get-Content story5.ts -Raw
$src=$src.Replace('let st=walk?', 'arm.visible=!(g&&side===1&&time>=20.28&&time<22)
 let st=walk?').Replace('line(240,563,332,891-337*lift,''#650b1c'',53)', 'let wrist=843-292*lift
 line(234,487,294,636,grad(214,490,305,483,"#ec3947","#690920","#310614"),58)
 line(294,636,332,wrist,grad(280,605,351,623,"#3c0613","#b51b29","#4b0a11"),50)').Replace('364,775-lift*337','364,wrist-119').Replace("oval(332,891-337*lift,28,33,'#dfab92',4)",'oval(332,wrist,29,32,grad(300,wrist,362,wrist,"#a76654","#f7c3a1","#77291d"),2)
 for(let j=0;j<3;j++)oval(312+j*15,wrist-12,10,19,grad(312,wrist-31,310,wrist+5,"#ebbb9d","#a6554a"),1)')
$src | Set-Content story5.ts
$src.Replace('length:1830},(_,i)=>i','length:51},(_,i)=>609+i') | Set-Content patch5.ts
(Get-Content render5.cjs -Raw).Replace('story5.ts','patch5.ts').Replace('frames:1830','frames:51').Replace('Kuchi-story-v5','Kuchi-fix-v5').Replace("'story5.pcm','-af'","'story5.pcm','-t','1.7','-af'") | Set-Content renderpatch.cjs
