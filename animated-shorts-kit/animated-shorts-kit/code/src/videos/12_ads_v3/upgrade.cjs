const fs=require('fs')
function edit(name,fn){fs.writeFileSync(name,fn(fs.readFileSync(name,'utf8')))}
edit('render.cjs',r=>r.replace('Life-Ads-v2','Life-Ads-v3').replace('7x3','8x3').replace('story.map(s=>Math.round(30*(s.start+s.dur*.56)))','[0,...story.map(s=>Math.round(30*(s.start+s.dur*.56))),frames-2]'))
edit('mix.cjs',m=>m.replace('hit(start-.54,133,.22,.22,32,4)',`hit(at('no')+1.12,133,.22,.2,32,4)
hit(0,173,.27,.16,53,2)
hit(.52,960,.18,.09,465)
hit(.69,780,.19,.085,415)
for(let i=0;i<8;i++)hit(at('question')+i*.41,[330,392,494,440,392,330,494,659][i],.36,.054)
`).replace("let speed=[","let speed=id==='hook'?1.02:["))
edit('film.ts',f=>f.replace("if(is('run','door')){",`if(is('hook')){
 let punch=ease((s-.42)*5)
 actor('kid',0,0,punch>.45?'angry':'wow',.09*wave,{...mouth,lean:.13*punch,tilt:.09*sin(10*t),arms:{abd:.15+1.18*punch,flex:.43,elbow:.68}})
 point(0,1.29,0,3.63-.97*punch-.18*u,.13-.22*u,.09-.15*punch)
 cam.rotateZ(.055*sin(34*s)*Math.exp(-6*Math.abs(s-.55)))
 }else if(is('question')){
 actor('kid',0,0,u<.6?'grin':'wow',.09*wave,{...mouth,look:.13*wave,tilt:.12*wave,arms:{abd:.64+.28*wave,flex:.51,elbow:.9}})
 slipper(.53,1.48+.04*wave,0,-.48+.13*wave,.67)
 point(.065,1.18,0,4.42-.34*e,-.11+.2*e,.02)
 }else if(is('run','door')){`)
.replace(/if\(is\('hook'\)\)\{badge.*/, `if(is('hook')){
 badge('CR LOCKED',pink,128,pop)
 adbar('MANOOD NG AD',30-Math.floor(s),590)
}
if(is('question')){
 panel(30,78,480,112,ink,22)
 paint('ALIN ANG MAS',270,112,33,white,428,0)
 paint('MABILIS?',270,158,48,gold,432,0)
 for(let i=0;i<2;i++){
 let y=581+i*78,hot=i?u>.56:u>.28&&u<.56
 panel(42,y,443,68,hot?gold:ink,17)
 paint(i?'B   TSINELAS NI MAMA':'A   SKIP AD',264,y+35,34,hot?ink:white,402,0)
 }
 paint('Ikaw, A o B?',265,780,43,white,425,8)
}`)
.replace('if(q.words.length','if(!is(\'question\')&&q.words.length')
.replace("if(is('door')&&n>=2)text='ng CR'",`if(is('hook'))text=n<2?'PATI PAGTAE,':'MAY ADS?!'
if(is('pre'))text=n<2?'Pitong araw?!':n<5?"Buksan mo 'to,":'DALAWANG KILO AGAD!'
if(is('mama'))text=n<1?'ABA!':n<3?'PERA KO,':'PREMIUM KA?!'`)
.replace("if(is('no')&&s>=q.dur+.07)panel(0,0,540,960,'black',0)","if(is('no')&&s>=q.dur+.07)panel(0,0,540,960,'#ffce38',0)")
.replace("if(is('price')", "if(is('price')").replace("is('free')?'AD-FREE!'","is('free')?'AD-FREE!'"))
