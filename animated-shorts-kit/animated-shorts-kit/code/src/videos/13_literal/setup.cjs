const fs=require('fs')
const change=(file,cb)=>fs.writeFileSync(file,cb(fs.readFileSync(file,'utf8')))
change('mix.cjs',f=>f.slice(0,f.indexOf('for(let i=0;i*.225')).replace(/let speed=.*/,"let speed=id==='follow'?1:1.025;").replace(/shot.dur=.*/,"shot.fx=+gap>=.55;shot.dur=dur;start=Math.ceil(30*(start+dur+Number(gap)+.035))/30;")+fs.readFileSync('score.txt','utf8')+f.slice(f.indexOf('const out=Buffer')))
change('render.cjs',f=>f.replace('nb_frames=46','nb_frames='+0).replace('tile=9x6:nb_frames=0','tile=8x6'))

