const fs=require('fs')
for(let n of ['render.cjs','subs.cjs'])fs.writeFileSync(n,fs.readFileSync('../13_literal/'+n,'utf8').replace('Every-Word-Comes-True-EN','Search-History-EN').replace('tile=8x6','tile=7x6'))
let m=fs.readFileSync('../13_literal/mix.cjs','utf8').replace('shot.fx=+gap>=.55','shot.fx=+gap>=1.4||id==="honest"').replace("at('space')","at('edit')").replace('let speed=id===\'hook\'?1.02:1.025;','let speed=1.005;')
m=m.slice(0,m.indexOf("for(let id of ['dont'"))+`
for(let id of ['really','years','detention','date','dismiss','how','know'])hit(at(id),134,.51,.19,36,2)
for(let id of ['teacher','future','principal','first']){
 let q=story.find(q=>q.id===id),n=['teacher','first'].includes(id)?2:3
 for(let i=1;i<n;i++)hit(q.start+q.dur+.22+1.17*i,880,.16,.075,1350)
}
for(let n=0;n<5;n++)hit(at('dad')-1+n*.18,80,.38,.105,46)
hit(at('hide'),75,2.5,.115,56)
hit(at('mom'),95,2,.099,51)
for(let i=0;i<23;i++)hit(at('ask')+i*.43,[294,392,494,440][i%4],.38,.052)
`+m.slice(m.indexOf('const out=Buffer'))
fs.writeFileSync('mix.cjs',m)
let f=fs.readFileSync('../13_literal/film.ts','utf8')
let base=f.slice(0,f.indexOf('function pet')).replace(/const school=.*/,'const school=j<16,space=false').replace(/ if\(name==='mom'.*/,'')
base+=f.slice(f.indexOf('if(!space){'),f.indexOf('}else{\n for(let k=1;k<=124')).replace("'2 + 2 = ?'","'8 x 7 = ?'").replace("j>=10?'wow':'smile'","fx?'wow':j>1?'grin':'smile'").replace(' if(school){',` if(is('principal','dismiss')){
 for(let i=-13;i<=13;i++)obj(.25*i,1.72,-1.93+.09*cos(i*3),.29,4.2,.16,i%2?'#a82449':'#ce3352')
 sign('SCHOOL ASSEMBLY',0,2.43,-1.75,3.56,.39,ink,gold)
 for(let d of [-1,1]){obj(1.22*d,.62,-1.01,.57,1.25,.6,ink);for(let y of [.36,.94])ball(1.22*d,y,-.7,.4,.4,.05,'#41485d')}
 }else if(school){`)
fs.writeFileSync('base.txt',base+'}\n')
fs.writeFileSync('footer.txt',f.slice(f.indexOf('async function render')))

