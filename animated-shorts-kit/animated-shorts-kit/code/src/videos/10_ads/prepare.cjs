const fs=require('fs');process.chdir(__dirname)
const read=n=>fs.readFileSync('../08_v4/'+n,'utf8').replaceAll('\r','')
let m=read('perform.cjs'),h=m.slice(0,m.indexOf('const old=')).replace(/ start=\(\{warn.*\n/,'').replace(/let speed=.*/,'let speed=.955;')
fs.writeFileSync('mix.cjs',h.replace('Number(gap)','Number(gap)+.096')+`
const at=id=>story.find(q=>q.id===id).start;
for(let i=0;i*.225<at('mama');i++){
let t=i*.225,b=[146.83,196,164.81,220][Math.floor(i/8)%4]
if(i%4===0){hit(t,b/2,.42,.092);hit(t,119,.15,.091,45)}
if(i%4===2)hit(t,190,.105,.028,122,5)
if([1,4,6].includes(i%8))hit(t,b*(i%8===4?2.5:2),.19,.048)
}
for(let id of ['ad','foodad','pay','free','two','wait'])for(let j=0;j<3;j++)hit(at(id)+.09*j,[660,880,1320][j],.31,.115)
for(let id of ['yes','pre','mama','far','no'])hit(at(id),168,.54,.2,40,2)
for(let t=at('run');t<at('door');t+=.19)hit(t,95,.11,.14,42,3)
for(let t=at('ride');t<at('far');t+=.14)hit(t,66,.21,.044,56,1)
for(let f of [355,439])hit(at('stop')+.4,f,.43,.058)
for(let t=at('sys');t<at('no');t+=.5)hit(t,850,.1,.079,440)
hit(at('no')+.44,680,.77,.14,59,4)
hit(start-.54,133,.22,.22,32,4)
`+m.slice(m.indexOf('const out=Buffer'),m.indexOf("run('ffmpeg',['-y'")))
let r=read('render.cjs').replace(/const samples=.*/,'const samples=story.map(s=>Math.round(30*(s.start+s.dur*.56)));').replaceAll('frames-300','frames').replace("'body-'+ver","'Life-Ads'").replace("tile=10x5","tile=7x3").replace("...(proof?","...(proof?").replace("['-pix_fmt'","['-f','s16le','-ar','24000','-i','mix.pcm','-af','loudnorm=I=-14:TP=-1.5:LRA=8','-c:a','aac','-b:a','160k','-movflags','+faststart','-pix_fmt'")
fs.writeFileSync('render.cjs',r)
let v=read('film.ts')
fs.writeFileSync('film.ts',v.slice(0,v.indexOf('function home')).replace('540:1080','360:720').replace('1024,1024','512,512')+v.slice(v.indexOf('function frame'),v.indexOf('pointLight.intensity'))+'\n'+v.slice(v.indexOf(' function actor'),v.indexOf(' const pulse='))+v.slice(v.indexOf(' const k=who+expr'),v.indexOf(' const kid='))+fs.readFileSync('cuts.ts','utf8')+'\n'+v.slice(v.indexOf('async function render')).replace('frames-300','frames').replace('300+k','k'))
require('./mix.cjs')

