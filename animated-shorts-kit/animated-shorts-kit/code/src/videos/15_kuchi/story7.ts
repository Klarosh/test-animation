import {PerspectiveCamera,Vector3} from 'three'
import font from '@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2'
const canvas=document.createElement('canvas'),c=canvas.getContext('2d')!
canvas.width=1080;canvas.height=1920
const pi=Math.PI,S=Math.sin,C=Math.cos,ink='#090610',red='#ff2738'
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,f,l=0,b=ink){c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);paint(f,l,b)}
function paint(f,l,b){if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=b;c.lineWidth=l;c.stroke()}}
function path(d,f,l=0,b=ink){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=l;c.strokeStyle=b;c.stroke(p)}}
function line(x,y,u,v,b,l){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,l,b)}
function grad(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g)}
function at(x,y,z,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(z,z)}
function end(){c.restore()}
function label(s,x,y,size,col){c.font=size+'px Archivo, "Yu Gothic",sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(s,x,y)}
function scissors(t){
 at(278,440,1.03+t*.055,-.28+.04*S(t*3))
 for(let i of [-1,1]){
 at(0,0,1,i*(.045+.19*(1+C((t-2.86)*2*pi/.41))))
 c.scale(i,1)
 path('M-11 17 L-22 -177 Q-20 -292 1 -342 L14 -10 L44 114 L20 132Z',grad(-22,0,15,0,'#ff424b','#51111d','#e9abb2','#ffebdf'),2)
 path('M1 -340 L12 -24 L6 -18Z','#fff1e9')
 path('M-18 -210 Q-14 -279 0 -340 L-3 -262 L-12 -219 L-8 -251Z','#9e0619')
 oval(37,157,34,62,null,20,ink);oval(37,157,34,62,null,13,'#a9152a');oval(37,157,38,66,null,2,'#ff6768')
 end()}
 oval(0,0,14,14,'#d1a0a6',4);line(-7,3,7,-3,ink,4);end()
}
const cam=new PerspectiveCamera(62,9/16,.1,100)
const grain=document.createElement('canvas');grain.width=grain.height=600
let gc=grain.getContext('2d'),pixels=gc.createImageData(600,600)
for(let i=0;i<pixels.data.length;i+=4){pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.random()*255;pixels.data[i+3]=14}
gc.putImageData(pixels,0,0)


import * as T from 'three'
let time=0
const web=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
web.setSize(window.list?540:1224,window.list?660:1496,false)
const stage=new T.Scene(),lens=new T.OrthographicCamera(-360,360,440,-440,.1,2800)
lens.position.z=1250
const sphere=new T.SphereGeometry(1,36,24)
function group(parent,x=0,y=0,z=0){
 let m=new T.Group();m.position.set(x,y,z);parent.add(m);return m}
const mats=new Map()
function mesh(p,geo,col,shine=15){
 let tag=col+'-'+shine
 if(!mats.has(tag))mats.set(tag,shine<0?new T.MeshBasicMaterial({color:col}):new T.MeshPhongMaterial({color:col,shininess:shine,specular:shine>35?0x565656:0x191921,side:T.DoubleSide}))
 let o=new T.Mesh(geo,mats.get(tag));p.add(o);return o
}
function ball(p,x,y,z,w,h,d,col,shine=15){
 let o=mesh(p,sphere,col,shine);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
function strand(p,points,w,col,shine=15){
 let line=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 return mesh(p,new T.TubeGeometry(line,20,w,8,false),col,shine)}
function cloth(p,n,m,fn,col,shine=15){
 let geo=new T.PlaneGeometry(1,1,n,m),o=mesh(p,geo,col,shine)
 function update(){for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)geo.attributes.position.setXYZ(j*(n+1)+i,...fn(i/n*2-1,j/m))
 geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()}
 update();return update
}
const key=new T.DirectionalLight(0xffdbbb,2.25),edge=new T.DirectionalLight(0x80caff,3.7),fire=new T.PointLight(0xff4520,145000,1300,2)
edge.position.set(-4,3,-4);stage.add(edge,key,fire,new T.HemisphereLight(0xd4deff,0x875765,.77))
function rig(g){
 const root=group(stage),h=group(root),eyes=[],locks=[],skin=g?'#dec3b8':'#f4ba97',hair=g?'#100e1b':'#241d2c'
 const coat=g?'#920f21':'#23263c'
 const bust=ball(root,0,-385,-63,271,183,156,coat)
 for(let i of [-1,1]){
 let collar=ball(root,i*94,-239,66,126,52,89,g?'#6a081e':'#35384d')
 collar.rotation.z=i*.36
 ball(h,i*203,-12,0,32,52,24,skin)
 }
 ball(h,0,12,0,209,225,190,skin)
 ball(h,0,67,-68,230,243,191,hair,27)
 ball(h,0,-48,183,21,14,19,skin,36)
 for(let i of [-1,1]){
 let p=group(h,i*83,6,166);p.rotation.y=i*.33
 let lid=group(p),eye=group(lid)
 ball(eye,0,0,0,65,62,34,'#231421')
 ball(eye,0,-2,5,62,58,36,'#eae5df',38)
 let pupil=group(eye)
 ball(pupil,0,0,37,31,34,8,g?'#690d13':'#294763',60)
 ball(pupil,0,1,44,22,24,5,'#060511',86)
 ball(pupil,-10,14,49,7,7,2,'#fff8df',-1)
 ball(pupil,12,-11,49,3,3,2,g?'#ff3621':'#9eeaff',-1)
 strand(eye,[[-62,1,7],[-37,47,18],[0,59,20],[37,46,18],[62,1,7]],4,hair)
 let brow=group(p,0,77,-6)
 strand(brow,[[-52,-3,-6],[0,10,5],[51,-3,-7]],6,hair)
 eyes.push({i,pupil,lid,brow})
 }
 for(let j=-5;j<=5;j++){
 let x=j*37, z=189-0.0026*x*x
 let lock=group(h,x,204-Math.abs(x)*.17,z-36)
 let span=(g?133:143)+18*S(8*j)
 cloth(lock,16,26,(u,v)=>{
 let w=48*(.55+.72*S(pi*v))*(1-v**4)+1
 return [u*w+v*(g?j*2:43)-14*S(v*pi),93-v*(span+66),-119+172*Math.pow(v,.6)+36*S(pi*v)+23*(1-u*u)-j*u*4]
 },hair,30)
 locks.push(lock)}
 for(let i of [-1,1]){
 if(g){for(let j=0;j<5;j++){
 let lock=group(h,i*(176+j*10),154,-80+j*43)
 strand(lock,[[0,14,0],[i*18,-134,11],[i*20,-310,5],[i*(27+6*j),-510,30]],30-j*2,hair,28)
 locks.push(lock)}
 }else for(let j=0;j<4;j++){
 let tuft=ball(h,i*(155+17*j),150-31*j,34,49,99-j*9,76,hair,21)
 tuft.rotation.z=i*(.47-.08*j)
 }}
 if(!g)for(let j=-5;j<=5;j++){
 let x=j*34,z=-68-172*Math.sqrt(1-(x/230)**2)
 let lock=ball(h,x,92+25*S(j*7),z,44,133+32*C(j*11),41,'#231d2b',24)
 lock.rotation.z=.23+.21*S(j*3)
 lock.rotation.x=.13
 }
 let hand=group(root)
 ball(hand,0,0,0,45,60,28,'#d09684')
 for(let j=0;j<4;j++){
 let finger=ball(hand,-27+20*j,35,8,12,43-4*Math.abs(j-1),14,'#f0b99d')
 finger.rotation.z=-.13
 }
 ball(hand,-35,0,15,19,34,20,'#cd9481').rotation.z=.35
 ball(hand,26,-217,0,54,188,51,'#87152a').rotation.z=.1
 let mask=group(h),mouth=group(h),open=0,wide=1
 const front=(x,y)=>190*Math.sqrt(Math.max(.01,1-(x/209)**2-((y-12)/225)**2))
 if(g){
 const maskPoint=(u,v)=>[u*(172-39*v),-37-134*v+u*u*(54*v-15),221-102*u*u-46*v*v+4*S(6*pi*v)]
 cloth(mask,48,42,maskPoint,'#cdd2d7',12)
 for(let v of [0,.31,.63,.96])strand(mask,Array.from({length:15},(_,i)=>maskPoint(i/7-1,v)),2.3,'#a6abb3')
 for(let i of [-1,1])strand(mask,[[i*159,-71,118],[i*196,-34,93],[i*211,8,22]],3,'#beb6b1')
 }
 let lip=(u,v,extra=0)=>{
 let x=u*(g?175*wide:33),y=(g?-106+wide*61*u*u:-115)+(1-u*u)*((g?19:6)+open)*(1-v*2)
 return [x,y,front(x,y)+6+extra]}
 let border=cloth(mouth,48,8,(u,v)=>lip(u,v*1.28-.14,-2),g?'#710b1c':'#57252c')
 let cavity=cloth(mouth,48,8,(u,v)=>lip(u,v),'#100713')

 let flow=0
 const drips=[]
 if(g){
 drips.push(cloth(mouth,72,4,(u,v)=>lip(u,1+v*(.22+.08*S(47*u)),2),'#930217',42))
 for(const [q,len,w] of [[-.88,45,4],[-.69,51,2.6],[-.56,19,2],[-.26,48,4.2],[-.18,25,1.9],[.08,19,2.3],[.35,56,3.8],[.61,24,2],[.77,61,4],[.89,25,2.4]]){
 drips.push(cloth(mouth,8,22,(u,v)=>{
 let [a,b]=lip(q,1),dist=v*flow
 let x=a-8*q*dist+2*S(9*dist+q*14)+u*w*(.6+1.35*(1-v)**6+.65*Math.exp(-((v-.92)**2)*220))*Math.sqrt(Math.min(1,(1-v)*13))
 let y=b+2-dist*len
 return [x,y,front(x,y)+5.8+1.3*(1-u*u)]
 },'#a00514',45))
 }
 for(let i of [-1,1])for(let j=0;j<12;j++){
 let x=i*(126+39*S(j*34)),y=-90+24*S(j*46+i),r=1.4+.9*S(j*17)
 ball(mouth,x,y,front(x,y)+3,r,r*1.3,1,'#800919',30)}
 }
 let teeth=g?Array.from({length:21},(_,j)=>cloth(mouth,5,4,(u,v)=>lip((j-10+u*(.47-.14*v*v))/11,.03+v*(.42+.1*S(j*42)+([4,16].includes(j)?.3:0)),3),'#f4dcc0',32)):[]
 if(g){
 for(let i of [-1,1]){
 for(let j=0;j<3;j++){
 let x=i*(110+21*j),y=-84+13*j
 let stroke=[[-7,8],[-2,1],[-4,-6],[2,-17]].map(([u,v])=>[x+i*u,y+v,front(x+i*u,y+v)+3])
 strand(mouth,stroke,1.7,'#681223')
 }}
 }
 return {root,bust,pose(drop,sleep,voice,smile,back){
 let t=sleep?0:time
 const ramp=(a,d)=>{let u=Math.min(1,Math.max(0,(t-a)/d));return u*u*(3-2*u)}
 const beat=(a,d)=>Math.exp(-(((t-a)/d)**2))
 const threat=drop*(.3+.7*smile)
 const tilt=ramp(16.96,.55)-ramp(18.22,.39)-ramp(23.85,.7)+ramp(25.2,.42)+ramp(35.86,.26)-ramp(37.32,.21)
 const fear=sleep?0:Math.min(1,.2+.76*ramp(18.92,.32)+.3*beat(4.7,.4))
 const dart= -1+2*ramp(4.19,.12)-1.2*ramp(4.92,.23)-.59*ramp(19.03,.11)+1.54*ramp(19.65,.13)-1.25*ramp(22.24,.13)+.64*ramp(23,.23)
 const lunge=ramp(59.82,.5)
 const shiver=threat*(.017*S(42*t)+.018*S(28*t))*(beat(30,.22)+beat(36.23,.24)+lunge)
 
 hand.visible=g&&time>24.72&&time<27.36
 if(hand.visible){
 let u=Math.min(1,(time-24.72)/.85)
 hand.position.set(125+123*drop,-491+381*u*u*(3-2*u)-500*drop,336)
 hand.rotation.z=-.16-.4*drop
 }
 root.rotation.y=back?Math.PI:0
 h.rotation.y=(sleep?-.18:g?.072*S(t*1.12)+.068*tilt+shiver:back?.26*S(1.58*t)+.58*beat(12.61,.42):.27*dart+.05*S(t*2))*(back?.43:1)
 h.rotation.z=sleep?0:g?.054*S(t*1.13)+.28*tilt+shiver+.17*lunge:.058*S(3.5*t)-.1*beat(19.28,.29)
 h.rotation.x=sleep?.13:g?.042+.04*C(2*t)+.13*tilt-.15*beat(28.7,.48)+.18*beat(45.57,.49):.075*S(t*3)-.17*beat(38.7,.38)
 h.position.y=4*S(3.5*t)-5*tilt;h.scale.setScalar(1+(g?.08*lunge+.03*beat(36.2,.39):.024*beat(38.65,.31)))
 locks.forEach((o,j)=>o.rotation.z=.04*S(t*2.6+j*.32)-.072*tilt)
 mask.visible=g&&drop<.997;mask.position.set(146*drop,-498*drop-voice*3,132*drop)
 mask.rotation.z=-.49*drop
 mouth.visible=!g||drop>.03;mouth.scale.z=1
 wide=.48+.52*smile;open=g?voice*19+threat*(5+3*S(3*t)+11*lunge):voice*23+(sleep?-5:3+fear*7+3*S(t*6))
 if(mouth.visible){flow=Math.min(1,.18+.82*Math.max(0,time-26)/4)*drop;drips.forEach(f=>f());border();cavity();teeth.forEach(fn=>fn())}
 for(let {i,pupil,lid,brow} of eyes){
 let blink=g?beat(9.85,.063):beat(4.15,.055)+beat(19.61,.058)+beat(22.14,.061)+beat(38.1,.06)
 lid.scale.y=sleep?.044:(g?.69+.18*threat+.07*S(2*t)-.09*tilt+.22*lunge:.87+.19*fear)*(1-.95*blink)
 lid.rotation.z=i*(g?.22:-.13)
 pupil.position.x=g?-i*4-5*S(t*1.12)-5*tilt:17*dart-i*4
 pupil.position.y=g?5*tilt-10*beat(45.68,.54):6*S(3*t)+6*fear;pupil.scale.setScalar(g?1-.34*threat-.13*lunge:1-.2*fear);pupil.scale.z=1; if(g){const fade=1-ease(time,23.66,.30);pupil.visible=fade>0;pupil.scale.x*=fade;pupil.scale.y*=fade}
 brow.rotation.z=i*(g?.21+.18*threat:-.23-.15*fear)+.08*tilt+.045*S(t*3)
 brow.position.y=(g?63+10*i*tilt:80+11*fear)+5*S(t*3+i*.34)
 }
 }}
}
const models=[rig(false),rig(true)]
function portrait(t,g,drop=0,sleep=false,voice=0,smile=1,back=false){
 let id=g?1:0
 models[1-id].root.visible=false
 let r=models[id];r.root.visible=true
 r.pose(drop,sleep,voice,smile,back)
 key.position.set(-3+S(time*1.2),3,4)
 fire.position.set(356+50*S(time*3),-90,80)
 web.render(stage,lens)
 c.drawImage(web.domElement,-90,-30,720,880)
}

const wideLens=new T.OrthographicCamera(-155,155,383,-24,.1,2800);wideLens.position.z=1250
function body(g){
 let root=group(stage),torso=group(root,0,157,0),limbs=[]
 let col=g?'#921327':'#262841',skin=g?'#e8c2aa':'#e1a383',dark='#17131f'
 let coat=mesh(torso,new T.CylinderGeometry(g?38:45,g?64:47,g?143:100,36),col)
 coat.position.y=g?-34:-12
 ball(torso,0,26,0,52,26,43,col)
 if(!g){ball(torso,0,11,-35,52,32,28,'#393a58')}
 if(g)for(let j=0;j<4;j++)ball(torso,0,6-j*28,44+j*5,4,4,4,dark)
 for(let side of [-1,1]){
 let arm=group(torso,side*43,26,0),lower=group(arm,0,-45,0)
 ball(arm,0,-21,0,15,34,16,col)
 ball(lower,0,-22,0,14,34,15,col)
 ball(lower,0,-54,0,13,15,14,skin)
 let hip=group(root,side*20,103,0),knee=group(hip,0,-45,0)
 ball(hip,0,-24,0,14,32,14,dark)
 ball(knee,0,-24,0,12,28,12,dark)
 ball(knee,0,-46,6,15,11,24,'#110d17')
 ball(knee,0,-52,6,15,5,24,g?'#1a1020':'#878695')
 limbs.push({side,arm,lower,hip,knee})
 }
 return {root,torso,limbs}}
const bodies=[body(false),body(true)]
function person(x,y,k,t,g,unmasked=false){
 let n=+g,b=bodies[n],r=models[n],walk=!g&&time<47,phase=t*9.3,run=time>46&&time<47
 bodies[1-n].root.visible=false;models[1-n].root.visible=false
 b.root.visible=r.root.visible=true
 b.root.rotation.y=g?-.04:pi
 let bob=walk?-(run?10:5)*S(phase)**2:2*S(3*time)
 b.torso.position.y=157+bob;b.torso.rotation.z=walk?.047*S(phase):.025*S(time*2);b.torso.rotation.x=run?.18:.024*C(time*2)
 b.torso.rotation.y=walk?.16*S(phase):.04*S(time*2)
 for(let {side,arm,lower,hip,knee} of b.limbs){
 arm.visible=!(g&&side===1&&time>=20.28&&time<22)
 let st=walk?side*S(phase):0
 hip.rotation.x=st*(run?.58:.36)
 knee.rotation.x=walk?Math.max(0,-side*C(phase))*(run?1.05:.61):0
 arm.rotation.z=side*(g?.21+.028*S(time*3):.16+.07*st)
 arm.rotation.x=-st*(run?.87:.44)
 lower.rotation.x=run?-.91+.18*st:-.14-.13*st
 }
 r.pose(unmasked?1:0,false,0,1,!g)
 r.root.scale.setScalar(.337);r.root.position.y=258+bob;r.root.position.x=walk?4*S(phase):0
 key.position.set(-3,3,4);fire.position.set(136,-3+222,55);fire.intensity=23000
 r.bust.visible=false;web.render(stage,wideLens);r.bust.visible=true
 at(x,y,k);oval(0,0,87,11,'#01020aaa');c.drawImage(web.domElement,-155,-383,310,407);end()
 fire.intensity=145000;r.root.scale.setScalar(1);r.root.position.y=0;r.root.position.x=0;b.root.visible=false
}







const nightLane=(()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,9/16,.06,80)
 scene.background=new T.Color('#1a2d47');scene.fog=new T.FogExp2('#354f69',.055)
 scene.add(new T.HemisphereLight(0xb4d2ff,0x532936,1.14))
 const moon=new T.DirectionalLight(0x98bfff,1.37);moon.position.set(5,9,-6);scene.add(moon)
 const light=new T.PointLight(0xff3422,14,10);scene.add(light)
 let seed=443,rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 function texture(w,h,fn){
  const el=document.createElement('canvas');el.width=w;el.height=h;fn(el.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;return tex
 }
 const asphalt=texture(512,1024,(p,w,h)=>{
 p.fillStyle='#1b2638';p.fillRect(0,0,w,h)
 for(let i=0;i<25000;i++){p.fillStyle=rand()<.5?'#8aa4bf3a':'#0101195a';p.fillRect(rand()*w,rand()*h,rand()*7,1+rand())}
 for(let j=0;j<14;j++){p.fillStyle='#02081a52';p.beginPath();p.ellipse(rand()*w,rand()*h,55*rand()+10,35*rand()+5,0,0,7);p.fill()}
 })
 asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.y=7
 const road=new T.Mesh(new T.PlaneGeometry(6,63),new T.MeshPhongMaterial({map:asphalt,shininess:29,specular:0x475979}))
 road.rotation.x=-Math.PI/2;road.position.z=-24;scene.add(road)
 const halo=texture(128,128,p=>{let g=p.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.22,'#ffffff55');g.addColorStop(1,'#ffffff00');p.fillStyle=g;p.fillRect(0,0,128,128)})
 const sheen=texture(256,512,(p,w,h)=>{
 for(let i=0;i<3000;i++){let y=rand(),x=(rand()-.5)*(1.2-y)
 p.fillStyle='rgba(255,255,255,'+(.28*(1-y)*Math.exp(-10*x*x))+')';p.fillRect(116+205*x,h*y,24*rand(),rand()*3)}
 })
 let lit=[],dark=[]
 function cube(x,y,z,w,h,d,color,emit=false){(emit?lit:dark).push([x,y,z,w,h,d,color])}
 const signs=['居酒屋','薬 局','入口','ラーメン','喫茶店'].map((words,i)=>new T.MeshBasicMaterial({map:texture(128,512,p=>{
 p.fillStyle=i%2?'#f7c384':'#bf1623';p.fillRect(0,0,128,512);p.strokeStyle='#ffdfad';p.lineWidth=6;p.strokeRect(4,4,120,504)
 p.textAlign='center';p.textBaseline='middle';p.font='bold 98px Yu Gothic';p.fillStyle=i%2?'#221220':'#fff2d3'
 ;[...words].forEach((s,k)=>p.fillText(s,64,(k+.5)*512/words.length))
 })}))
 const lanternGeo=new T.SphereGeometry(1,16,12),lanternMat=new T.MeshBasicMaterial({color:0xffc781})
 const wireMat=new T.LineBasicMaterial({color:0x090a12})
 for(let s of [-1,1]){
 for(let j=0;j<12;j++){
 let z=-j*4.6+s*1.05,H=5+rand()*4
 cube(s*4.7,H/2,z,4,H,4.58,j%2?'#343040':'#283141')
 cube(s*2.5,.09,z,.77,.18,4.56,'#4a4650')
 cube(s*2.08,.024,z,.06,.014,4.48,'#9a8d79')
 cube(s*2.66,1.54,z,.16,2.8,3.8,'#16162a')
 cube(s*2.39,3.04,z,.88,.22,4.58,'#17131b')
 for(let k=0;k<20;k++)cube(s*2.53,.23+.134*k,z,.09,.041,3.83,'#52424b')
 for(let k=0;k<4;k++){
 cube(s*2.65,4.31,z-1.42+k*.94,.17,1.48,.79,rand()<.25?'#e59056':'#080e1b',true)
 cube(s*2.35,3.71,z-1.42+k*.94,.54,.81,.052,'#171422')}
 cube(s*2.43,3.31,z,.74,.13,4.3,'#101220')
 cube(s*2.03,3.88,z,.08,.08,4.4,'#0e1621')
 let x=s*1.99
 if(j%2===0){
 cube(x,3.12,z,.67,2.18,.25,'#150914')
 let sign=new T.Mesh(new T.PlaneGeometry(.56,2.03),signs[(j+(s<0?1:0))%5])
 sign.position.set(x,3.12,z+.14);scene.add(sign)
 }else{
 let lamp=new T.Mesh(lanternGeo,lanternMat);lamp.scale.set(.24,.41,.24);lamp.position.set(x,2.41,z);scene.add(lamp)
 for(let k=0;k<9;k++)cube(x,2.04+k*.092,z,.035,.012,.48,'#842821')
 cube(x,2.92,z,.12,.33,.12,'#0a0910')
 }
 const tint=j%2?0xff8c38:0xff201a
 let sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color:tint,transparent:true,opacity:.84,depthWrite:false,blending:T.AdditiveBlending}))
 sprite.position.set(x,j%2?2.4:3.1,z+.29);sprite.scale.set(3.2,3.2,1);scene.add(sprite)
 let reflection=new T.Mesh(new T.PlaneGeometry(1.94,4.53),new T.MeshBasicMaterial({map:sheen,color:tint,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}))
 reflection.rotation.x=-Math.PI/2;reflection.position.set(x*.76,.013,z+2.3);scene.add(reflection)
 if(j%2===1){
 cube(s*2.23,3.43,z+1.5,.135,6.86,.14,'#17101b')
 cube(s*2.23,6.07,z+1.5,1.64,.12,.14,'#100e19')
 for(let k=0;k<3;k++){
 let pts=Array.from({length:15},(_,l)=>new T.Vector3(s*(1.51+k*.5),6.12-(.5+k*.18)*Math.sin(l*Math.PI/14),z+1.5-l*9.2/14))
 scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),wireMat))}
 }
 if(s===1&&j%3===2){
 cube(2.29,1.17,z+1.15,.93,2,.82,'#b42333')
 cube(2.29,1.59,z+1.57,.79,.87,.04,'#96bdda',true)
 for(let k=0;k<18;k++)cube(1.98+k%6*.125,1.31+Math.floor(k/6)*.26,z+1.6,.085,.19,.03,['#ae1830','#ef9928','#305383'][k%3])
 cube(2.29,.49,z+1.58,.59,.25,.04,'#130e18')
 }
 }}
 for(let a of [lit,dark]){
 let ob=new T.InstancedMesh(new T.BoxGeometry(),a===lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),a.length)
 a.forEach(([x,y,z,w,h,d,col],i)=>{ob.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));ob.setColorAt(i,new T.Color(col))});scene.add(ob)}
 return (t,d)=>{
 camera.position.set(.18*Math.sin(t*.83),1.5+.026*Math.sin(5*t),-d)
 camera.lookAt(0,.61,-d-10)
 light.position.set(1.67,2.3,-d-3.1);light.intensity=11+3*Math.sin(7*t)+1.5*Math.cos(41*t)
 web.render(scene,camera);c.drawImage(web.domElement,0,0,540,960)
 for(let j=0;j<114;j++){let y=(j*47.19+t*(389+j*1.9))%1010-24,x=(j*143.32-y*.11+550)%570;line(x,y,x-1.7,y+16,'#cfebff31',.87)}
 }
})()
function street(t,travel=0){nightLane(t,travel)}


function apartment(t){
 const ease=(start,d)=>.5-.5*C(pi*Math.min(1,Math.max(0,(t-start)/d)))
 const rect=(x,y,w,h,r,fill,border=0,edge=ink)=>{
  c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,border,edge)
 }
 const metal=(y,h)=>grad(0,y,0,y+h,'#364050','#cce2ed','#778b9b','#212639','#080c15')
 const skin=grad(80,380,340,760,'#ffdac6','#b27760','#422438','#130e1b')
 box(0,0,540,960,grad(0,0,430,900,'#25374d','#111521','#06050b'))
 if(t<48.5){
  let z=t-47,shut=ease(47.29,.62)
  let shock=Math.exp(-15*Math.abs(t-47.91))
  at(270+14*(1-shut)+8*shock*S(68*t),453+10*shock*C(51*t),1.1+z*.11+.24*ease(48.23,.3),.06*(1-shut)-.08*ease(48.19,.32));c.translate(-270,-465)
  box(0,686,540,274,grad(0,686,0,960,'#08060c','#322338'))
  for(let j=-5;j<=5;j++)line(270+j*36,686,270+j*153,960,ink,2)
  for(let j=0;j<5;j++)line(-30,736+j*j*13,580,736+j*j*13,'#0b0810',3)
  box(68,104,405,604,grad(65,0,479,0,'#111325','#566376','#0a0810'))
  box(86,118,368,579,ink);box(98,131,344,552,'#fd5037')
  path('M98 683 H442 L579 960 H-120Z','#e3341740')
  glow(250,390,410,'#ff433085')
  // Foreshortened corridor and an approaching silhouette through the door.
  c.save();c.beginPath();c.rect(98,131,344,552);c.clip()
  box(98,131,344,552,grad(100,180,228,681,'#140714','#8e1923','#ff6743'))
  for(let j=0;j<8;j++){
   const d=1/(1+j*.36),x=208-123*d,y=409-308*d
   rect(x,y,283*d,616*d,0,'#16081760',5*d,'#c75047')
   box(208-45*d,y+6*d,90*d,8*d,'#ffb086')
   glow(208,y+12*d,80*d,'#ff290983')
  }
  glow(148,394,180,'#ff2e13af')
  at(167-56*shut,385,.66+shut*.48,.14)
  oval(0,-24,74,98,'#130818')
  path('M-74 -9 Q-80 77 -123 134 L-160 470 H160 L127 134 Q70 73 74 -9Z','#130818')
  for(let i of [-1,1])oval(29*i,-21,4,2,'#ff4b30')
  end();c.restore()
  let x=160*(1-shut)
  let bevel=27*(1-shut)
  box(98+x-bevel,131,bevel+.1,552,grad(98+x-bevel-1,0,98+x,0,'#ffb386','#7b271c','#32121a'))
  at(98+x,131,(344-x)/344);c.scale(1,344/(344-x))
  box(0,0,344,552,grad(0,0,300,470,'#394254','#191a28','#080913'))
  rect(38,49,268,203,4,'#181a28',6,'#303143')
  rect(38,309,268,198,4,'#151724',6,'#2a2b3d')
  oval(172,155,10,10,metal(145,20),3);oval(172,155,5,5,ink)
  oval(34,277,15,15,metal(262,30),2);rect(27,272,54,11,4,metal(272,11))
  end()
  box(98,131,3,552,'#ff5a32')
  glow(90,416,330,'#ff63304d')
  c.save();c.globalAlpha=1-shut
  path('M98 683L-120 960H457L130 683Z',grad(0,683,0,940,'#ffbc56bd','#ff351700'))
  c.restore()
  glow(374,131,247,'#8fb9ff51')
  oval(279,749,106,22,'#050513b0')
  person(316-56*shut,748,1.16,t,false)
  end()
 }else if(t<50){
  let slam=ease(48.91,.21),x=128-118*slam
  at(202+129*slam+22*ease(49.35,.6),447+13*S(t*73)*Math.exp(-Math.abs(t-49.12)*17),1.09+(t-48.5)*.17,-.11+.06*slam)
  c.translate(-270,-440)
  box(-120,-170,820,1320,grad(0,-100,420,900,'#566077','#151521','#08070c'))
  box(142,-80,21,1240,ink);box(148,-80,4,1240,'#f74422')
  glow(146,335,233,'#ff5d354d')
  for(let j=0;j<56;j++){
   let x=(89*j)%559,y=180+(j*117)%502
   line(x,y,x+1,y+20+7*S(j),'#dfedff11',.8)}
  for(let b of [45,185]){
   let w=b==45?90:275
   rect(b+12,361,w,164,8,'#03030d80')
   rect(b,344,w,164,7,metal(324,200),5)
   for(let u of [b+16,b+w-16])for(let v of [360,491]){
    oval(u,v,8,8,'#11121a');line(u-4,v+4,u+4,v-4,'#74758a',3)}
  }
  rect(92+x,395,341,58,8,metal(395,58),4)
  for(let b of [44,185,394])rect(b,373,b==44?91:65,102,8,metal(373,102),4)
  for(let b of [44,185,394])line(b+3,380,b+(b===44?89:62),380,'#ffd6ae98',3)
  glow(64+318*slam,391,71,'#e2fbff64')
  rect(302+x,439,23,107,9,'#05061799')
  rect(289+x,427,23,107,9,metal(427,107),3)
  oval(300+x,531,26,25,metal(506,50),4)
  at(x+ease(49.24,.46)*345,0,1)
  path('M640 620 L455 510 Q391 477 364 498 L301 553 Q265 595 350 637 L545 840Z',skin,5)
  for(let j=0;j<3;j++)rect(302+j*9,524+j*31,97,42,20,grad(310,519+j*31,339,561+j*31,'#fcb398','#724251'),3)
  end();end()
 }else if(t<52.4){
  let q=ease(50,1.2)
  at(286-28*q,456+9*S(2*t),1.09+.1*q+.05*ease(51.4,.86),-.035+.04*q);c.translate(-270,-456)
  box(-50,107,660,572,grad(0,110,0,600,'#0e1427','#384664','#bc564b'))
  oval(404,231,41,41,'#bacadb');glow(404,231,142,'#94ceff9c')
  for(let k=-1;k<22;k++){
   let x=k*34-33*q,y=336+35*C(k*24)
   box(x,y,34,261,'#30354d')
   for(let j=0;j<9;j++)box(x+5+j%3*9,y+11+11*Math.floor(j/3),4,5,(k+j)%7?'#424d68':'#ceb18a')
  }
  for(let k=-1;k<10;k++){
   let x=k*82-96*q,h=374+78*S(k*19)
   box(x,h,85,360,'#16182b')
   box(x,h-3,85,3,'#7f8196')
   box(x+6,h-21,30,18,'#14182a')
   line(x+52,h,x+52,h-40,ink,2);line(x+37,h-32,x+64,h-32,ink,2)
   for(let j=0;j<6;j++)box(x+11+j%2*32,h+22+Math.floor(j/2)*37,23,19,j==k%5?'#efb97f':'#242e43')
  }
  for(let k=0;k<4;k++)path('M-70 '+(230+k*20)+' q300 200 700 50',null,3,ink)
  box(-50,516,680,179,'#191629');box(-50,530,680,34,'#101120')
  let pole=155-81*q
  line(pole,671,pole,381,'#090817',10)
  line(pole,381,pole+48,381,'#090817',9)
  box(pole+27,383,24,5,'#ffeeac')
  glow(pole+39,388,98,'#ff793ca9')
  // Momentary figure on the far side of the glass before the room goes quiet.
  const blink=ease(50.75,.33)*(1-ease(51.16,.15))
  if(blink>0){
   c.save();c.globalAlpha=blink*.85
   at(390-60*q,420,.36+.08*blink,-.24)
   c.translate(-270,-410);portrait(10,true,1);end()
   c.restore()
   c.save();c.globalAlpha=.24*blink;box(-20,120,590,545,'#97dcff');c.restore()
  }
  path('M-60 282 L174 119 H222 L-60 319Z','#c8e6ff18')
  path('M365 112 H396 L-48 523 V487Z','#a1caff0c')
  for(let j=0;j<40;j++){
   let x=(j*79)%540,y=125+(j*137+(t-50)*(1+j%4))%525
   oval(x,y,1.6,3,'#03061755');oval(x-.5,y+2,1,1,'#f0faffaa')
  }
  for(let j=0;j<102;j++){let x=j*153.7%600-20,y=114+(j*71+t*(25+j))%542;line(x,y,x-4,y+16,'#a8ceff49',1.6)}
  box(-60,677,720,380,'#0b0a15');box(-60,671,720,25,metal(670,34))
  box(-60,83,720,39,ink);box(350-139*q,111,28,563,ink)
  let post=350-139*q
  box(post+22,121,15,551,grad(post+22,0,post+37,0,'#131323','#5a7995'))
  path('M-52 649 H604 L655 676 H-85Z',grad(0,649,0,676,'#121523','#68809a'))
  box(-50,676,661,6,'#8da3b8')
  for(let i of [-1,1]){
   at(270,0,1);c.scale(i,1)
   for(let j=0;j<6;j++){
    let x=107+100*q+j*32+5*S(t*3+j)
    box(x,-30,43,1030,grad(x,0,x+43,0,'#070819','#353753','#0e0d1b'))}
   end()}
  end()
 }else{
  let buzz=t<53.32?S(t*133)*6:0,rise=ease(52.63,1.32),reveal=ease(59.09,.9)
  let tremor=Math.exp(-14*Math.abs(t-60.26)),lunge=ease(60.22,.24)
  for(let j=0;j<7;j++){
   let x=50+j*77-83*rise
   box(x,-70,39,1100,grad(x,0,x+39,0,'#06080e','#1a2231'))
   glow(x+14,650+103*S(j*31),14+j*2,'#ffb3444d')
  }
  glow(90,140,310,'#ff6b3e50')
  glow(318,491,430,'#658fff45')
  at(270+buzz+S(t*3)*3+10*tremor*S(t*66),575-140*rise+5*S(t*3)+13*tremor*C(t*92),.64+.4*rise+.032*(t-54)+.12*reveal+.19*lunge,-.29+.285*rise+buzz*.005+.017*S(t*2)-.046*lunge)
  path('M-340 512 L-249 64 Q-246 16 -169 -17 L121 52 Q181 283 -64 466 L-112 553Z',skin,5)
  for(let j=0;j<3;j++)rect(150,-81+j*76,93-j*8,75,35,grad(141,0,244,0,'#281c2a','#db9378','#623a3d'),4)
  const edge=18-13*rise+7*S(t*2)
  rect(-194-edge,-358,389+edge,743,57,grad(-194,-310,-194,390,'#b1d4ee','#0a1221','#7e90a2','#121427','#352332'),3)
  rect(-196-edge,-201,7,99,3,metal(-201,99))
  rect(-196-edge,-83,7,51,3,metal(-83,51))
  rect(-194,-362,388,735,55,grad(-194,0,195,0,'#ffc4a6','#1d2535','#798fb0'),6)
  rect(-188,-356,376,721,50,'#03050d')
  c.save();c.beginPath();c.roundRect(-178,-344,356,694,41);c.clip()
  box(-178,-344,356,694,grad(-178,-344,190,320,'#203350','#0c101d','#160a14'))
  if(t<54){
   label('02:13',0,-130,75,'#f4fafc')
   rect(-156,-48,312,112,20,'#a7c5ef34')
   label('UNKNOWN',0,-6,20,'#c6dafa');label('Sent a photo',0,31,24,'white')
  }else{
   let slide=ease(56.9,.55)
   at(0,-178*slide,1)
   c.save();c.beginPath();c.roundRect(-163,-171,326,319,17);c.clip()
   box(-163,-171,326,319,'#354968')
   rect(-161,-156,303,224,47,grad(-100,-140,135,66,'#a7c3da','#364465'))
   at(-3,-17,.44,-.58);c.translate(-270,-410);portrait(4.3,false,0,true);end()
   path('M-192 6 Q-30 115 183 48 L185 187 H-190Z',grad(0,53,0,172,'#586c97','#17233f'),5,'#182540')
   box(-163,-171,326,319,'#0c254e65')
   for(let j=0;j<3;j++)line(-164,-154+j*66,165,-30+j*66,'#02082050',21)
   c.restore()
   label('LAST NIGHT',0,185,22,'#f6d1ac')
   if(slide===0){label('UNKNOWN',0,-223,18,'#dfeafe');label('02:13',0,-197,14,'#a8bdd8')};end()
   if(slide>0){
    at(0,145-62*slide,slide)
    rect(-157,-42,314,93,18,'#303e56')
    if(t<58){for(let j=-1;j<=1;j++)oval(j*23,5+4*S(t*12+j),6,6,'#cfdae6')}
    else{label('You looked',0,-4,24,'#fff');label('prettier before.',0,28,24,'#fff')}
    end()
   }
   if(reveal>0){
    box(-178,-344,356,694,'rgba(0,0,0,'+(.95*reveal)+')')
    c.save();c.globalAlpha=reveal
    glow(114,-85,220,'#bb1625a1')
    at(105-82*reveal-30*lunge,-125+65*reveal+21*lunge,.31+.21*reveal+.55*lunge,-.23+.18*lunge)
    c.translate(-270,-410);portrait(10,true,1,false,.28*lunge,1);end()
    box(-178,-344,356,694,grad(0,-339,0,202,'#08031980','#2454781f','#161b3878'))
    at(-84-72*lunge,147+70*lunge,.32,.09);c.translate(-270,-410);portrait(4.98,false);end()
    path('M-178 12L174 -236L179 -204L-178 45Z','#b1e8ff0f')
    glow(144,40,84,'#ec163051')
    if(lunge>0){
     c.globalAlpha=.35*lunge
     box(-178,-344,356,694,'#aa0618')
     c.globalAlpha=lunge
     for(let j=0;j<11;j++){
      let a=j*2.4,x=122,y=88
      for(let k=0;k<6;k++){
       let u=x+65*C(a+.32*S(k*18+j)),v=y+80*S(a+.24*C(k*14))
       line(x,y,u,v,'#e0eef890',k?1:2)
       if(k==1)line(u,v,u+34*C(a+1),v+56*S(a+1),'#ecfdff77',.9)
       x=u;y=v
      }
     }
    }
    c.restore()
   }
  }
  at(0,-52*rise+28*S(t*2),1)
  path('M-180 -210 L124 -345 H189 L-180 -111Z','#b3dfff10')
  path('M-180 -102 L189 -327 L189 -317 L-180 -93Z','#e5f4ff12')
  end()
  rect(-51,-333,102,24,14,'#02040b');oval(36,-321,6,6,'#173153')
  rect(-65,322,130,5,3,'#f7ffff')
  c.restore()
  at(-181,138+32*S(t*2),1,.4);rect(-42,-96,76,202,38,grad(-42,0,35,0,'#592638','#be7667','#f6b896'),4);rect(-18,-77,42,56,19,'#ebb1a0');end()
  end()
 }
}


function spin(t){let u=Math.min(1,Math.max(0,(t-.55)/3.35));return -Math.PI*4.75*(1-u)**2.4*(1+2.4*u)}
const arena=new T.Scene(),carousel=group(arena),camera6=new T.PerspectiveCamera(39,9/16,.1,90)
arena.fog=new T.FogExp2(0x150919,.059)
const spot6=new T.PointLight(0xffc498,47,9),rim6=new T.PointLight(0xff1920,100,12)
spot6.position.set(-1,4,10);rim6.position.set(2,2,4)
arena.add(spot6,rim6,new T.HemisphereLight(0xb0cbff,0x630931,1.15))
const titles=['KUCHISAKE-ONNA','ONI','HANAKO-SAN','KAPPA','AKA MANTO','YUKI-ONNA','TENGU','KITSUNE']
const pods=titles.map((_,j)=>{
 let a=j*pi/4,p=group(carousel,6*S(a),0,6*C(a));p.rotation.y=a
 let tint=['#b61a19','#cf3010','#95263b','#468864','#c61524','#bedced','#6a1724','#f0ede0'][j]
 function cyl(y,r,h,col){let obj=mesh(p,new T.CylinderGeometry(r,r,h,48),col);obj.position.y=y}
 cyl(-.39,1.82,.73,'#1d1425');cyl(-.05,1.78,.08,'#ff9413')
 for(let r of [1.36,1.68]){let ring=mesh(p,new T.TorusGeometry(r,.021,6,70),'#ff5934',-1);ring.rotation.x=pi/2}
 for(let s of [-1,1]){
 ball(p,s*1.6,1.9,-.95,.065,2,.065,'#d11812')
 ball(p,s*1.6,3.2,-.95,.19,.35,.19,'#ff7140',-1)}
 ball(p,0,3.86,-.95,2,.11,.13,'#871514')
 if(j===0)return p
 let robe=mesh(p,new T.CylinderGeometry(.41,.69,1.56,32),tint);robe.position.y=.89
 let skull=group(p,0,2.15)
 ball(skull,0,.08,-.18,.91,.98,.75,j==5?'#d9ffff':j==4?tint:'#171121')
 ball(skull,0,0,0,.8,.83,.77,[0,'#cd2417','#eee0d5','#679649','#eee8ce','#ccf1fd','#d61913','#ffffef'][j])
 for(let s of [-1,1]){
 ball(p,s*.51,1,0,.18,.61,.2,tint).rotation.z=s*.19
 ball(skull,s*.3,.06,.7,.19,.15,.085,'#090412')
 ball(skull,s*.3,.065,.78,.059,.072,.022,j==5?'#63ecff':'#ff471a',-1)
 ball(skull,s*.31,.26,.71,.22,.041,.05,'#140814').rotation.z=s*.4
 if([1,7].includes(j)){let horn=mesh(skull,new T.ConeGeometry(j==1?.14:.3,.79,18),'#ffedbc');horn.position.set(s*.52,.82,.17);horn.rotation.z=-s*.34}
 if([2,4,5].includes(j))ball(skull,.81*s,-.28,0,.16,1.03,.32,j==4?tint:j==5?'#cee2ee':'#181122')
 }
 ball(skull,0,-.32,.69,.29,.082,.08,'#180510')
 if(j===3){ball(skull,0,-.2,.77,.4,.15,.27,'#ffaf1b');ball(skull,0,.86,0,.6,.1,.51,'#dbbf67')}
 if(j===6)ball(skull,0,-.1,1,.13,.13,.6,'#e12511')
 return p})
function intro(t){
 time=t
 let a=spin(t),i=(Math.round(-a*4/pi)+80)%8,zoom=ease(t,3.86,1.19)
 carousel.rotation.y=a
 let head=models[1],body6=bodies[1]
 pods[0].add(head.root,body6.root);head.root.visible=body6.root.visible=true
 head.bust.visible=false;head.root.scale.setScalar(.003);head.root.position.y=2.3;body6.root.scale.setScalar(.009)
 head.pose(0,false,0,1,false)
 camera6.position.set(0,3.74-1.37*zoom,14.6-4.97*zoom);camera6.lookAt(0,1.63+.53*zoom,6)
 box(0,0,540,960,'#060711');glow(270,402,420,'#c01721ef')
 web.render(arena,camera6);c.drawImage(web.domElement,0,0,540,960)
 stage.add(head.root,body6.root);body6.root.visible=false;body6.root.scale.setScalar(1);head.bust.visible=true;head.root.scale.setScalar(1);head.root.position.y=0
 box(0,0,540,960,grad(0,0,0,960,'#030311cc','#05031100','#05041100','#03020aff'))
 label('M I D N I G H T',270,105,19,'#fda55e')
 label('SPIRIT DRAW',270,154,44,'#fff4df')
 if(t<4.22)path('M245 188 L295 188 L270 228Z','#ff381c',3,'#ffc879')
 label(t<3.9?'J A P A N   /   0 '+(i+1):'口 裂 け 女',270,744,25,'#ffc488')
 label(titles[i],270,804,43,t>=3.9?'#ff442b':'#fff4ec')
 if(t>=3.9)label('THE SLIT-MOUTHED WOMAN',270,849,21,'white')
 for(let j=0;j<56;j++)glow((j*167+S(t+j)*17)%540,960-(j*53+68*t)%960,5,'#ff892abd')
 if(t>=3.9)box(0,0,540,960,'rgba(255,90,60,'+.62*Math.exp(-24*(t-3.9))+')')
 if(t>6)box(0,0,540,960,'rgba(0,0,0,'+ease(t,6,.29)+')')
}


import cues from './cues5.json'
const ease=(x,a,l)=>{let u=Math.min(1,Math.max(0,(x-a)/l));return u*u*(3-2*u)}
function frame(t,check){
 time=t;let cue=cues.find(([a,b])=>t>=a&&t<b)
 let streetShot=t<47, travel=!streetShot?0:t<5.45?t*.48:t<11?1+(t-5.45)*1.34:t<16.82?1+(t-11)*.7:t<45?5+.5*S(t):5+Math.max(0,t-46)*8
 let fall=ease(t,25.52,1.55),smile=ease(t,27.43,1.59)
 let ghostVoice=(t>=35.88&&t<37.45||t>=16.95&&t<18.62)?.57+.41*S(t*18):0
 if(check){
 if(!Number.isFinite(travel)||travel>15||travel<0||fall<0||fall>1||cue&&cue[2].length>20)throw Error('timing '+t)
 return}
 function face(g,scale=1,x=270,y=405,tilt=0){
 at(x,y,scale,tilt);c.translate(-270,-410)
 portrait(g?9.95+.62*S(t*1.52):4.64+.67*S(t*4),g,fall,false,g?ghostVoice:t>37.8&&t<39.6?.86:0,smile)
 end()}
 function blades(x,y,k,a,phase){at(x,y,k,a);c.translate(-278,-440);scissors(phase);end()}
 function candy(x,y,k,a,j){
 at(x,y,k,a)
 let col=['#e72e21','#f4b339','#30aa8e'][j%3]
 for(let i of [-1,1]){at(0,0,1);c.scale(i,1);path('M14 0 L43 -18 L39 0 L46 15Z',col,2);line(19,0,37,-6,'#ffede399',2);end()}
 oval(0,0,21,20,grad(-12,-20,7,26,'#fff1be',col,ink),2);oval(-6,-9,7,4,'#ffffffae');end()}
 if(streetShot){
 if(t<3.86||t>=5.45&&t<16.82||t>=19&&t<23.5||t>=37.8&&t<48){
 at(270,415,t>46?1.08:1,t>46?.018*S(t*14):0);c.translate(-270,-415)
 street(t,travel);end()
 }else{box(0,0,540,960,'#090915');glow(266,402,480,'#ae1926df')}
 if(t<3.86){
 box(0,0,540,960,'#030713ad');glow(370,313,307,'#2454948a')
 blades(267+25*S(t*1.5),467,.84+.085*t,.18*S(t),t+.175)
 }else if(t<5.45)face(false,1+(t-3.86)*.16)
 else if(t<11){
 let d=ease(t,7.32,2.02)
 if(t>7.32){c.save();c.globalAlpha=d;person(272,589+d*100,.59+.48*d,9.1,true);end()}
 if(t>9.31){box(0,0,540,960,'#04071877');face(true,.78+.22*(t-9.31))}
 }else if(t<14){
 person(285+65*S(t*1.5),734,1.37+.04*(t-11),t,false)
 }else if(t<16.82){
 person(215,718,1.37+.15*(t-14),10.2,true)
 person(480+32*(t-14),906,2.12,t,false)
 }else if(t<19){
 face(true,.9+.19*(t-16.82),270,415,.11*S(t*3))
 }else if(t<20.28) face(false,1.11,302,444,.09)
 else if(t<22){
 box(0,0,540,960,'#07031177');person(160,823,1.87,9.7,true)
 let lift=ease(t,20.3,.66)
 let wrist=843-292*lift
 line(234,487,294,636,grad(214,490,305,483,"#ec3947","#690920","#310614"),58)
 line(294,636,332,wrist,grad(280,605,351,623,"#3c0613","#b51b29","#4b0a11"),50)
 blades(364,wrist-119,.72,.6,t-18.1)
 oval(332,wrist,29,32,grad(300,wrist,362,wrist,"#a76654","#f7c3a1","#77291d"),2)
 for(let j=0;j<3;j++)oval(312+j*15,wrist-12,10,19,grad(312,wrist-31,310,wrist+5,"#ebbb9d","#a6554a"),1)
 }else if(t<23.5)face(false,.91+.25*(t-22))
 else if(t<29){
 face(true,.86+.24*ease(t,23.65,1.23)+.25*smile,270,401-38*smile)
}else if(t<31.76){
 face(true,1.59,270+84*S((t-29)*1.96),248,-.04)
 }else if(t<33.18)face(true,1.15,278,375,.14)
 else if(t<35.75)face(true,1.36+.14*(t-33.18),281,421,.03)
 else if(t<37.8)face(true,1.08+.45*ease(t,35.86,1.29),270,355,-.16)
 else if(t<39.6){face(false,1.1,264+3*S(t*14),412);blades(433,850-248*ease(t,38.2,1),.84,-.24,t-36.8)}
 else if(t<42.92){
 face(true,1.01,270,395);blades(121+265*ease(t,39.8,2.7),721,.94,.24,t-39.85)
 }else if(t<44.96){
 let k=ease(t,42.9,.69)
 at(270,831-349*k,1.46,-.13)
 path('M-244 200 L-112 -14 Q-50 -82 35 -43 L174 -81 Q202 -51 136 -6 Q66 72 -56 78 L-140 201Z',grad(-40,-65,18,110,'#ffc88d','#8c4847','#231428'),4)
 for(let j=0;j<3;j++)candy(-55+57*j,-42-36*(j%2),1.18,j-.7,j)
 end()
 }else if(t<46.16){
 person(268,643,1.16,10,true,true)
 for(let j=0;j<9;j++){
 let u=Math.max(0,t-44.96-j*.026),x=270+S(j*14)*230*u,y=780-210*u-435*Math.abs(S(u*6.3))*Math.exp(-2*u)
 candy(x,y,1.35-u*.72,5*u+j,j)}
 }else person(266+53*S(t*11),771,1.56,t*1.48,false)
 }else apartment(t)
 let shade=c.createRadialGradient(270,400,147,270,417,572)
 shade.addColorStop(0,'#03061300');shade.addColorStop(1,'#010008f4')
 box(0,0,540,960,shade)
 c.drawImage(grain,-45+38*S(t*21),-10,650,1010)
 if(cue){
 let [a,e,w,danger]=cue
 at(270,748,1+.055*Math.exp(-36*(t-a)))
 c.font='42px Archivo';c.lineWidth=5;c.strokeStyle=ink;c.textAlign='left'
 let width=c.measureText(w).width,left=-width/2;c.scale(Math.min(1,492/width),1)
 for(let word of w.split(' ')){
 c.strokeText(word,left,0);c.fillStyle=danger||/SCISSORS|NIGHT|LATE|WOMAN|MASK|KILL|SMILE|SPLIT|SCREAM|CANDY|RUN|GONE|SLEEPING|NO,|YES/.test(word)?'#ff472e':'#fffaf2'
 c.fillText(word,left,0);left+=c.measureText(word+' ').width}end()}
 if(t>=60.55)box(0,0,540,960,'black')
}
async function main(){
 document.fonts.add(await new FontFace('Archivo','url('+font+')').load())
 const list=window.list||Array.from({length:2019},(_,i)=>i)
 if(window.list){canvas.width=360;canvas.height=640}
 c.scale(canvas.width/540,canvas.width/540);c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<1830;i++)frame(i/30,true)
 for(let i=0;i<list.length;i+=8){
 let batch=[]
 for(let f of list.slice(i,i+8)){
 f<189?intro(f/30):frame((f-189)/30,false)
 batch.push(new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.944)))}
 await fetch('frame',{method:'POST',body:new Blob(await Promise.all(batch))})}
}
main()


