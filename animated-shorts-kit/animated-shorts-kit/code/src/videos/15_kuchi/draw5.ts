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
 let x=u*(g?175*wide:33),y=(g?-106+wide*61*u*u:-115)+(1-u*u)*((g?15:6)+open)*(1-v*2)
 return [x,y,front(x,y)+6+extra]}
 let border=cloth(mouth,48,8,(u,v)=>lip(u,v*1.28-.14,-2),g?'#710b1c':'#57252c')
 let cavity=cloth(mouth,48,8,(u,v)=>lip(u,v),'#100713')
 let teeth=g?Array.from({length:21},(_,j)=>cloth(mouth,5,4,(u,v)=>lip((j-10+u*.46)/11,.04+v*(.47+.055*S(j*42)),3),'#f4dcc0',32)):[]
 return {root,bust,pose(drop,sleep,voice,smile,back){
 let t=sleep?0:time
 hand.visible=g&&time>24.72&&time<27.36
 if(hand.visible){
 let u=Math.min(1,(time-24.72)/.85)
 hand.position.set(125+123*drop,-491+381*u*u*(3-2*u)-500*drop,336)
 hand.rotation.z=-.16-.4*drop
 }
 root.rotation.y=back?Math.PI:0
 h.rotation.y=(sleep?-.18:g?.13*S(t*1.35):.33*Math.tanh(2*S(1.58*t)))*(back?.43:1)
 h.rotation.z=sleep?0:g?.095*S(t*1.23):.045*S(3.5*t)
 h.rotation.x=sleep?.13:g?.09+.075*C(2*t):.09*S(t*3)
 h.position.y=4*S(3.5*t)
 locks.forEach((o,j)=>o.rotation.z=.028*S(t*3+j*.32))
 mask.visible=g&&drop<.997;mask.position.set(146*drop,-498*drop-voice*3,132*drop)
 mask.rotation.z=-.49*drop
 mouth.visible=!g||drop>.03
 wide=.48+.52*smile;open=g?voice*18:voice*24+(sleep?-5:6+4*S(t*4))
 if(mouth.visible){border();cavity();teeth.forEach(fn=>fn())}
 for(let {i,pupil,lid,brow} of eyes){
 let blink=Math.pow(Math.max(0,C(2*pi*(t-.49)/(g?4.7:2.34))),g?260:91)
 lid.scale.y=sleep?.044:(g?.79+.08*S(2*t):1)*(1-.95*blink)
 lid.rotation.z=i*(g?.22:-.13)
 pupil.position.x=g?-i*5-7*S(t*1.55):19*Math.tanh(5*S(t*1.58+.41))-i*4
 pupil.position.y=g?0:6*S(3*t)
 brow.rotation.z=i*(g?.24:-.21)+.05*S(t*3)
 brow.position.y=(g?64:83)+7*S(t*3+i*.34)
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
 let bob=walk?-5*S(phase)**2:2*S(3*time)
 b.torso.position.y=157+bob
 b.torso.rotation.y=walk?.16*S(phase):.04*S(time*2)
 for(let {side,arm,lower,hip,knee} of b.limbs){
 let st=walk?side*S(phase):0
 hip.rotation.x=st*(run?.58:.36)
 knee.rotation.x=walk?Math.max(0,-side*C(phase))*(run?1.05:.61):0
 arm.rotation.z=side*(g?.21:.16)
 arm.rotation.x=-st*(run?.87:.44)
 lower.rotation.x=run?-.91:-.1
 }
 r.pose(unmasked?1:0,false,0,1,!g)
 r.root.scale.setScalar(.337);r.root.position.y=258+bob
 key.position.set(-3,3,4);fire.position.set(136,-3+222,55);fire.intensity=23000
 r.bust.visible=false;web.render(stage,wideLens);r.bust.visible=true
 at(x,y,k);oval(0,0,87,11,'#01020aaa');c.drawImage(web.domElement,-155,-383,310,407);end()
 fire.intensity=145000;r.root.scale.setScalar(1);r.root.position.y=0;b.root.visible=false
}


function spin(t){let u=Math.min(1,Math.max(0,(t-.55)/3.35));return -Math.PI*4.75*(1-u)**2.4*(1+2.4*u)}
const gold='#e5b679',ivory='#fff0d5'
const names=['KUCHISAKE-ONNA','ONI','HANAKO-SAN','KAPPA','AKA MANTO','YUKI-ONNA','TENGU','KITSUNE']
function spirit(i){
 const color=['#dfc7b6','#bd2e22','#eab7a9','#85ae84','#efe4c6','#bcdbea','#b32a1e','#f7e7c9'][i]
 let hair=i==4?'#a51121':i==5?'#6896ad':'#100c16'
 oval(0,0,44,44,grad(-36,-40,30,50,'#ead7b2','#564135','#e9ae58'),2,ink)
 oval(0,0,41,41,grad(0,-40,0,36,'#091122','#651929'),2,ink)
 c.save();c.beginPath();c.arc(0,0,40,0,2*pi);c.clip()
 oval(0,41,39,26,i==0||i==4?'#ac1021':hair)
 if([0,2,4,5].includes(i))path('M-34 36 Q-40 -40 0 -38 Q40 -40 34 36 L18 25 L-17 25Z',hair)
 if(i==7||i==1)for(let s of [-1,1]){
 at(0,0,1);c.scale(s,1);path('M10 -17 L26 -36 L27 -3Z',i==7?ivory:gold);path('M16 -15L24 -27L23 -10Z','#af1720');end()}
 oval(0,1,26,29,grad(-23,-25,24,24,ivory,color,'#49212d'),2)
 for(let s of [-1,1]){
 at(0,0,1);c.scale(s,1)
 oval(11,0,7,i==4?9:5,ink);oval(10,0,2.5,2.6,i==3?ivory:'#ff4231')
 if(i!=2)line(4,-4,19,-10,i==7?'#be1423':ink,3)
 if(i==7)line(12,9,25,5,'#b00917',3)
 end()}
 if([0,2,5].includes(i))path('M-28 3 Q-33 -36 0 -33 Q29 -31 27 3 L19 -13 L16 -8 L10 -18 L9 -11 L-14 -10 L-17 -18Z',hair)
 if(i==0)path('M-24 5 Q0 -1 24 5 L19 21 Q0 36 -19 21Z',ivory,1,'#80524a')
 if(i==1){path('M-19 7 Q0 13 19 7 Q0 40 -19 7',ink);for(let x of [-11,8])path('M'+x+' 10l5 0 -3 10Z',ivory)}
 if(i==3){oval(0,-24,23,6,gold,3,ink);oval(0,12,20,8,'#eeaa37',2);line(-16,12,16,12,ink,2)}
 if(i==6){path('M-6 2 L28 14 Q36 22 -6 13Z','#f34821',2);path('M-15 -20L-10 -35H10L15 -20Z',ink)}
 if(i==2||i==5||i==7)oval(0,14,5,3,'#780919')
 if(i==4)path('M-14 12 Q0 28 14 12 Q0 18 -14 12',ink,2)
 c.restore()
}
function scene(t,check){time=t;
 const angle=spin(t),hit=t>=3.9,zoom=Math.min(1,Math.max(0,(t-4.24)/.42))**3
 if(check){if(hit&&Math.abs(angle)>.001)throw Error('alignment');return}
 box(0,0,540,960,grad(0,0,0,960,'#050711','#241320','#080610'))
 glow(270,453,440,'#ad0b1ad0')
 for(let s of [-1,1]){
 at(270,0,1);c.scale(s,1)
 for(let j=0;j<8;j++){let y=250+j*47;line(270,y,80,484,'#ff88531c',1)}
 box(213,68,24,840,'#110914');box(215,70,4,820,'#6e1922')
 path('M0 91 Q210 94 294 56 L274 100 Q120 128 0 119Z','#08050a')
 box(0,135,270,9,'#7b1620')
 end()}
 if(t<4.66){
 if(t<4.32)label('M I D N I G H T',270,135,19,gold)
 if(t<4.32)label('SPIRIT DRAW',270,185,48,ivory)
 at(270,475+153*zoom,1+zoom*2.25)
 oval(0,8,242,242,ink,4,'#48121d')
 oval(0,0,240,240,grad(-100,-240,60,240,'#fff6de','#885135','#301920','#cc8840'),4)
 oval(0,0,231,231,'#140c15',3,ink)
 at(0,0,1,angle)
 for(let i=0;i<8;i++){
 at(0,0,1,i*pi/4)
 c.beginPath();c.moveTo(0,0);c.arc(0,0,215,-5*pi/8,-3*pi/8);c.closePath()
 paint(grad(0,0,0,-215,ink,hit&&!i?'#ff351b':i%2?'#253044':'#771224',hit&&!i?'#ff9951':ink),2,'#ad784c')
 for(let j=-2;j<=2;j++){at(0,0,1,j*pi/20);oval(0,-223,3,3,j==0?ivory:gold);end()}
 at(0,-153,1,-angle-i*pi/4);spirit(i);end()
 end()}
 end()
 for(let r of [61,73,88,211])oval(0,0,r,r,null,1.6,gold)
 oval(0,0,66,66,ink,5,gold)
 let h=hit?1:Math.max(.03,1-Math.exp(-((t-1.83)**2)*80))
 at(0,0,1);c.scale(1,h)
 path('M-52 0 Q0 -56 52 0 Q0 56 -52 0',ivory,2,gold)
 let px=hit?0:18*S(angle*.52);oval(px,0,24,25,'#ca0b12',2);oval(px,0,10,22,ink);oval(px-7,-9,5,5,'white');end()
 at(0,-249,1,hit?0:.26*Math.exp(-6*((angle*4/pi+100.5)%1)))
 path('M-22 -4 L0 49 L22 -4 L0 -19Z',grad(-22,0,22,0,'#a02117','#ffddb0','#e83b17'),3,ink);oval(0,0,7,7,ink,2,gold);end()
 if(hit){glow(0,-153,88,'#ff2b1999');at(0,-153,1.25);spirit(0);end()}
 end()
 let index=(Math.round(-angle*4/pi)+80)%8
 if(t<4.32)label(hit?'C H O S E N':'J A P A N E S E   L E G E N D S',270,776,15,gold)
 if(t<4.32)label(names[index],270,828,40,hit?'#ff4730':ivory)
 }else{
 glow(270,410,370,'#ff2416ff');portrait(9.45+(t-4.66)*.89,true)
 box(0,528,540,432,grad(0,528,0,900,'#06041000','#060410','#060410'))
 label('口 裂 け 女',270,649,30,gold)
 label('KUCHISAKE',270,709,58,ivory);label('ONNA',270,771,66,'#ff361f')
 label('THE SLIT-MOUTHED WOMAN',270,818,21,ivory)
 }
 for(let j=1;j<63;j++){let x=(j*149.4+16*S(j+t))%540,y=960-(j*53+t*(34+j*1.4))%960;glow(x,y,6,'#ff552460');oval(x,y,1,2,'#ffaf77')}
 c.drawImage(grain,-42,-20,640,1020)
 for(let a of [3.9,4.66])if(t>=a){c.globalAlpha=.72*Math.exp(-19*(t-a));box(0,0,540,960,'#ffad78');c.globalAlpha=1}
 if(t>6)box(0,0,540,960,'rgba(0,0,0,'+((t-6)*3)+')')
}
async function main(){
 document.fonts.add(await new FontFace('Archivo','url('+font+')').load())
 c.scale(2,2);c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<189;i++)scene(i/30,true)
 for(let i=0;i<189;i++){
 scene(i/30,false)
 let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95))
 await fetch('frame',{method:'POST',body:blob})}
}
main()



