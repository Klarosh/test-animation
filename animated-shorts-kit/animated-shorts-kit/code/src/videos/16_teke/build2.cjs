const fs=require('fs'),read=n=>fs.readFileSync(n,'utf8')
let v=read('episode.ts')
v=v.slice(0,v.indexOf('const beast='))+read('monster.txt')+v.slice(v.indexOf('function textLine('))
v=v.replace('const boxes=',read('lights.txt')+'\nconst boxes=').replace('new T.MeshBasicMaterial(),blocks.length','new T.MeshPhongMaterial({shininess:42,specular:0x364552}),blocks.length')
.replace('web.render(rail,rc)', 'cold.position.set(-.86,3.12,-z-3);hot.position.set(1.37,1.9,-z-1.8);cold.intensity=11+2*S(t*8);web.render(rail,rc)')
.replace('pods[0].add(beast)','animateBeast(t);pods[0].add(beast)')
.replace('430+32*S(t*12)','(low?470:520)-k*39').replace('1.4:.96+.25*S(t*14)','1.06:.94+.09*S(t*8)').replace('t<19.5?.45:t<20.55?.9:1.78','.44+.47*ease(t,19.14,.42)+.84*ease(t,20.31,.47)')
.replace('224-drift,431,.87','208-drift,421,.74')
.replace('266+26*S(t*8)','266+15*S(t*8)')
.replace('if(t>=31.6){','if(t>=31.6){for(let f=0;f<8;f++){line(270,305,270+(f-3.5)*369,960,"#b4c1db22",2);let y=535+f*f*10;line(0,y,540,y,"#090d18",2)}')
.replace('box(0,605,540,32', 'for(let f=0;f<22;f++)line(f*28,129,f*28,512,"#e3967244",2);for(let x of [15,522])box(x-10,0,20,602,grad(x-10,0,x+10,0,"#24364e","#d1eaff","#344360"));box(0,605,540,32')
.replace('box(0,173,540,423', 'for(let i=0;i<96;i++){let x=i*97%540,y=182+(i*41+t*(4+i%13))%401;line(x,y,x-2,y+6,"#afd9ef43",1.3)}box(0,173,540,423')
.replace('let shade=c.createRadialGradient','if(t<29){glow(30,200,242,"#66acff32");glow(510,460,200,"#ff19152c")}let shade=c.createRadialGradient')
fs.writeFileSync('v2.ts',v)
fs.writeFileSync('render2.cjs',read('render.cjs').replace('episode.ts','v2.ts').replace('Teke-Teke-Ep02','Teke-Teke-Ep02-v2'))
let v2=read('v2.ts')
const grab=`
const claw=group(stage),digits=[]
claw.visible=false
let wrist6=ball(claw,0,0,0,27,98,28,pale)
let palm6=ball(claw,0,0,0,39,45,21,pale)
for(let j=0;j<5;j++){
 let base=group(claw),tip=group(base,-41,0,0)
 ball(base,-20,0,0,26,9,10,pale)
 ball(tip,-15,0,0,21,8,9,pale)
 ball(tip,-31,0,4,11,6,6,viscera)
 digits.push({base,tip})
}
function snatch(t){
 models.forEach(m=>m.root.visible=false);claw.visible=true
 let u=ease(t,34.75,.59),x=12-129*u,y=-54-199*u
 palm6.position.set(x,y,152)
 connectBone(wrist6,new T.Vector3(29,7,-82),palm6.position)
 digits.forEach(({base,tip},j)=>{
 let curl=ease(t,35.22+.044*j,.32)
 base.position.set(x-6,y+27-14*j,166);base.rotation.z=(j-2)*.17*(1-curl)+.22*curl
 tip.rotation.y=-curl*1.2;tip.rotation.z=.15*curl
 })
 web.render(stage,lens);c.drawImage(web.domElement,-90,18,720,880);claw.visible=false
}
`
v2=v2.replace('function textLine(',grab+'function textLine(').replace(/if\(t>34.75\)\{let u=.*\n/,'if(t>34.75&&t<37.65)snatch(t)\n').replace('line(270,305,270+', 'line(270,517,270+').replace('if(t>=31.6){for(let f','if(t>=31.6){c.save();c.beginPath();c.rect(0,640-286*down,540,650);c.clip();for(let f').replace('for(let x of [125,402])','c.restore();for(let x of [125,402])')
fs.writeFileSync('v2.ts',v2)
