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
 if(!mats.has(tag))mats.set(tag,shine<0?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,roughness:shine>35?.31:shine>20?.52:.74,metalness:0,side:T.DoubleSide}))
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
const key=new T.DirectionalLight(0xffc197,1.7),edge=new T.DirectionalLight(0x80caff,4.6),fire=new T.PointLight(0xff4520,145000,1300,2)
edge.position.set(-4,3,-4);stage.add(edge,key,fire,new T.HemisphereLight(0xd4deff,0x875765,.51))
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








function spin(t){let u=Math.min(1,Math.max(0,(t-.55)/3.35));return -Math.PI*4.75*(1-u)**2.4*(1+2.4*u)}
const arena=new T.Scene(),carousel=group(arena),camera6=new T.PerspectiveCamera(39,9/16,.1,90)
arena.fog=new T.FogExp2(0x150919,.059)
const spot6=new T.PointLight(0xffc498,47,9),rim6=new T.PointLight(0xff1920,100,12)
spot6.position.set(-1,4,10);rim6.position.set(2,2,4)
arena.add(spot6,rim6,new T.HemisphereLight(0xb0cbff,0x630931,1.15))
const titles=['TEKE TEKE','ONI','HANAKO-SAN','KAPPA','AKA MANTO','YUKI-ONNA','TENGU','KITSUNE']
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
 animateBeast(t);pods[0].add(beast);beast.visible=true;beast.position.y=1.53+.61*zoom;beast.scale.setScalar(.0069-.0017*zoom); camera6.position.set(0,3.74-1.37*zoom,14.6-4.4*zoom);camera6.lookAt(0,1.63+.53*zoom,6)
 box(0,0,540,960,'#060711');glow(270,402,420,'#c01721ef')
 web.render(arena,camera6);c.drawImage(web.domElement,0,0,540,960)
 stage.add(beast);beast.visible=false;beast.position.y=0;beast.scale.setScalar(1)
 box(0,0,540,960,grad(0,0,0,960,'#030311cc','#05031100','#05041100','#03020aff'))
 label('M I D N I G H T',270,105,19,'#fda55e')
 label('SPIRIT DRAW',270,154,44,'#fff4df')
 if(t<4.22)path('M245 188 L295 188 L270 228Z','#ff381c',3,'#ffc879')
 label(t<3.9?'J A P A N   /   0 '+(i+1):'テケテケ',270,744,25,'#ffc488')
 label(titles[i],270,804,43,t>=3.9?'#ff442b':'#fff4ec')
 if(t>=3.9)label('THE LAST TRAIN',270,849,21,'white')
 for(let j=0;j<56;j++)glow((j*167+S(t+j)*17)%540,960-(j*53+68*t)%960,5,'#ff892abd')
 if(t>=3.9)box(0,0,540,960,'rgba(255,90,60,'+.62*Math.exp(-24*(t-3.9))+')')
 if(t>6)box(0,0,540,960,'rgba(0,0,0,'+ease(t,6,.29)+')')
}



const ease=(x,a,l)=>{let u=Math.min(1,Math.max(0,(x-a)/l));return u*u*(3-2*u)}
import captions from './captions.json'
const rail=new T.Scene(),rc=new T.PerspectiveCamera(72,9/16,.05,85)
rail.fog=new T.FogExp2(0x19283a,.056);rail.background=new T.Color(0x142235)
const blocks=[]
function brick(x,y,z,w,h,d,col){blocks.push([x,y,z,w,h,d,col])}
brick(0,-.09,-19,10,.17,88,'#263141')
brick(0,4.4,-19,11,.24,88,'#111322')
for(let i=-6;i<36;i++){
 let z=-2*i
 brick(0,.005,z,9,.01,.026,'#070916')
 for(let side of [-1,1]){
 brick(side*2,.02,z,.36,.015,2,'#d59235')
 brick(side*1.78,.021,z,.04,.02,2,'#f1c970')
 brick(side*3.27,1.73,z,1.1,3.5,1.99,side==1?'#657483':'#1a2031')
 brick(side*2.7,2.13,z,.05,1,1.62,side==1?'#091624':'#290f19')
 brick(side*2.69,1.33,z,.06,.21,2,'#bd2028')
 brick(side*2.66,2.56,z,.06,.044,1.49,'#a3b099')
 if(i%2==0){
 brick(side*1.47,2.17,z,.34,4.34,.41,'#4c5362')
 brick(side*1.47,1.54,z,.36,.52,.43,'#9a1a24')
 brick(side*1.47,.23,z,.46,.46,.49,'#101521')
 brick(side*1.47,3.1,z+.23,.21,.12,.045,'#ff391f')
 }}
 if(i%2==0){
 brick(0,4.05,z,2.8,.24,.21,'#080811')
 brick(0,3.88,z,1.8,.11,.15,i%6?'#f4ebde':'#ff412e')
 for(let j=0;j<10;j++)brick(.25*S(i+j),.021,z+j*.07,.32+.24*S(j),.012,.029,i%6?'#50596b':'#762430')
 }}
const neon=[]
function lamp(...args){neon.push(args)}
for(let j=-3;j<17;j++){
 let z=-j*4
 for(let i of [-1,1]){
 for(let p=0;p<2;p++){
 brick(i*2.63,2.13,z+p*2,.055,.97,.045,'#0a111c')
 lamp(i*2.658,2.48,z+p*2,.05,.038,1.36,'#ffe4a8')
 brick(i*2.63,1.01,z+p*2,.05,.085,1.94,'#142136')}
 brick(i*1.47,2.85,z+.24,.32,.88,.03,'#101625')
 lamp(i*1.47,3.06,z+.27,.23,.12,.04,'#ff3119')
 for(let f=0;f<4;f++)brick(i*1.47,2.85-f*.082,z+.273,.18,.035,.025,'#efdeb3')
 brick(i*1.47,3.91,z,.82,.24,.58,'#171c25')
 for(let p=0;p<4;p++)brick(i*(.86+.1*p),4.19,z,.055,.06,4,'#423442')
 for(let f=0;f<32;f++){
 brick(i*1.95,.032,z+f*.125,.23,.017,.04,'#664820')
 lamp(i*(1.48+.25*S(f*17)),.027,z+f*.031,.3+.15*C(f),.006,.024,f%3?'#6c2521':'#312432')}
 }
 lamp(0,3.86,z,1.8,.12,.16,j%3?'#c8ecff':'#ff503c')
 if(j%3==0){
 brick(0,3.35,z,2.26,.51,.21,'#050913')
 for(let x of [-.86,.86])brick(x,3.8,z,.04,.71,.04,'#253443')
 const cv=document.createElement('canvas');cv.width=768;cv.height=160
 let ctx=cv.getContext('2d');ctx.fillStyle='#070c15';ctx.fillRect(0,0,768,160);ctx.fillStyle='#ff9331';ctx.font='bold 74px "Yu Gothic", sans-serif';ctx.fillText('02   終電   23:59  →',25,109)
 const board=new T.Mesh(new T.PlaneGeometry(2.2,.46),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)}));board.position.set(0,3.35,z+.12);rail.add(board)}
}
let floorCanvas=document.createElement('canvas');floorCanvas.width=floorCanvas.height=512
let brush=floorCanvas.getContext('2d')
let seed5=57
function rnd(){seed5=(Math.imul(1664525,seed5)+1013904223)>>>0;return seed5/4294967296}
brush.fillStyle='#11151b';brush.fillRect(0,0,512,512)
for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 let b=48+Math.floor(rnd()*13)
 brush.fillStyle='rgb('+b+','+(b+8)+','+(b+16)+')';brush.fillRect(i*64,j*64,63,63)
}
for(let j=0;j<9500;j++){
 brush.fillStyle=j%2?'#ffffff17':'#03060e33'
 brush.fillRect(512*rnd(),512*rnd(),1+rnd()*4,1)}
const ft=new T.CanvasTexture(floorCanvas);ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(1,18);ft.colorSpace=T.SRGBColorSpace
let pavement=new T.Mesh(new T.PlaneGeometry(3.52,86),new T.MeshPhongMaterial({map:ft,bumpMap:ft,bumpScale:.014,shininess:53,specular:0x414652}))
pavement.rotation.x=-pi/2;pavement.position.set(0,.016,-19);rail.add(pavement)
for(let j=-2;j<9;j++){
 let z=-4*j
 for(let s of [-1,1]){
 let board=document.createElement('canvas');board.width=160;board.height=640
 let p=board.getContext('2d');p.fillStyle=j%3===0?'#7a181a':'#132039';p.fillRect(0,0,160,640)
 p.textAlign='center';p.fillStyle='#ffe5ac';p.font='bold 84px Arial';p.fillText(s>0?'02':'01',80,101)
 p.fillRect(16,131,128,7);p.font='bold 89px "Yu Gothic"'
 Array.from(s>0?'非常口':'新宿駅').forEach((a,k)=>p.fillText(a,80,250+107*k))
 p.fillText(s>0?'→':'←',80,588)
 let mt=new T.CanvasTexture(board);mt.colorSpace=T.SRGBColorSpace
 let sign=new T.Mesh(new T.PlaneGeometry(.316,1.26),new T.MeshBasicMaterial({map:mt}))
 sign.position.set(s*1.47,1.99,z+.225);rail.add(sign)
 for(let k=0;k<3;k++)brick(s*(1.67+k*.09),3.76,z,.042,.055,4,'#7d6261')
 for(let k=0;k<6;k++)brick(s*1.47,.22+.105*k,z+.224,.34,.044,.037,k%2?'#e7aa35':'#090b10')
 brick(s*1.47,.09,z,.61,.15,.63,'#141521')
 brick(s*1.47,3.6,z,.67,.12,.56,'#292d34')
 lamp(s*1.28,2.9,z+.25,.03,.46,.06,'#f74123')
 }}


const lamps=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),neon.length)
neon.forEach(([x,y,z,w,h,d,col],j)=>{lamps.setMatrixAt(j,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));lamps.setColorAt(j,new T.Color(col))});rail.add(lamps)
const cold=new T.PointLight(0xa4dcff,13,7),hot=new T.PointLight(0xff2715,11,6)
rail.add(cold,hot,new T.HemisphereLight(0xaccdff,0x57344a,.72))


const boxes=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshPhongMaterial({shininess:42,specular:0x364552}),blocks.length)
blocks.forEach(([x,y,z,w,h,d,col],j)=>{boxes.setMatrixAt(j,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));boxes.setColorAt(j,new T.Color(col))});rail.add(boxes)
const chasing=t=>(t>=2.13&&t<4.2)||(t>=5.9&&t<12.5)||(t>=17.5&&t<21.5)
const shadowTex=document.createElement('canvas');shadowTex.width=shadowTex.height=128
let sh=shadowTex.getContext('2d'),shadeTex=sh.createRadialGradient(64,64,3,64,64,64);shadeTex.addColorStop(0,'#000000f9');shadeTex.addColorStop(1,'#00000000');sh.fillStyle=shadeTex;sh.fillRect(0,0,128,128)
let blot=new T.Mesh(new T.PlaneGeometry(2.2,2.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowTex),transparent:true,depthWrite:false}));blot.rotation.x=-pi/2;rail.add(blot)
let kiss=new T.PointLight(0xff3c29,1.66,2.6),moon=new T.PointLight(0xa4d6ff,1.42,3.1)
rail.add(kiss,moon)
function steps(t){
 let h=t<5?t-2.13:t<17?t-5.9:t-17.5
 return t<5?h*1.21+.125*h*h:t<17?h*1.33+.032*S(4*h):h*1.19+.11*h*h
}
function solve(t){
 let q=steps(t),phase=2*pi*q,load=S(phase-.62)
 let bob=8*C(2*phase-.7)
 chest.position.set(24*load,-99+bob,-101)
 chest.rotation.set(.06*S(phase*2),.21*C(phase),-.12*load)
 skull.position.set(16*S(phase-.88),6+bob*.68+3*S(3*t),28+9*C(phase*2-1))
 skull.rotation.z+=.042*load
 for(let {i,upper,lower,hand,elbow} of arms){
 let cycle=q+(i<0?.5:0),u=cycle-Math.floor(cycle)
 let r=Math.max(0,(u-.59)/.41),flight=S(pi*r)**2
 let z=221+301*(ease(r,0,1)-u)
 hand.position.set(i*(146+28*flight),-195+78*flight,z)
 hand.rotation.set(-.35*flight,-i*(.15+.12*flight),i*.1*flight)
 hand.children.slice(1).forEach((f,j)=>f.rotation.x=flight*(.53+.13*C(j)))
 let a=new T.Vector3(i*111+21*load,-81+bob+12*i*load,-45-i*26*C(phase))
 let d=hand.position.clone().sub(a),len=d.length();d.normalize()
 let dir=new T.Vector3(i*.96,-.54+flight*.67,-.32)
 dir.addScaledVector(d,-dir.dot(d)).normalize()
 elbow.position.copy(a).lerp(hand.position,.5).addScaledVector(dir,Math.sqrt(Math.max(0,171**2-len*len/4)))
 elbow.position.y=Math.max(-181,elbow.position.y)
 connectBone(upper,a,elbow.position);connectBone(lower,elbow.position,hand.position)
 }
}
const pools=[-1,1].map(()=>{let a=blot.clone();a.material=blot.material.clone();a.scale.set(.18,.19,1);rail.add(a);return a})
const portal=new T.PointLight(0xff6335,4.3,3.5);rail.add(portal)
function expression(t){
 let pulse=(a,l)=>Math.exp(-(((t-a)/l)**2))
 let stare=pulse(7.42,.42)+pulse(25.6,.78)+pulse(38.41,.49)
 let gasp=pulse(3.82,.26)+pulse(20.83,.25)+pulse(39.32,.35)
 let dart=ease(t,23.87,.11)-ease(t,24.39,.09)
 for(let {i,eye,brow,iris} of stares){
 eye.rotation.z+=i*(.2*stare-.1*gasp)
 eye.scale.y*=1-.53*stare+.24*gasp-.86*pulse(6.37,.054)
 brow.position.y=44-11*stare+10*gasp
 iris.position.x+=12*dart-i*2*stare
 iris.position.y=4*C(t*2)-4*stare
 }
 jaw.rotation.z=.11*stare
 jaw.scale.x+=.25*stare
 jaw.position.y-=11*gasp
 skull.rotation.y+=dart*.31
}


function onTrack(t,z){
 let active=chasing(t)
 kiss.visible=moon.visible=blot.visible=active
 pools.forEach(p=>p.visible=active);portal.visible=active;if(!active)return
 let dist=t<4.2?4.9-2.47*ease(t,2.1,1.16)-1.31*ease(t,3.49,.48):t<8.5?2.45-1.29*ease(t,5.9,2.6):t<12.5?2.83-1.12*ease(t,8.6,1.25)-.63*ease(t,11.42,.34):4.94-2.12*ease(t,17.52,1.84)-1.31*ease(t,19.49,.76)-.46*ease(t,20.45,.67)
 animateBeast(t)
 rail.add(beast);beast.visible=true;beast.scale.setScalar(.00256)
 
 let step=steps(t)
 beast.position.set(0,.555,-14+step*301*.00256)
 rc.position.z=beast.position.z+dist
 pools.forEach((p,j)=>{let a=arms[j].hand.position;p.position.set(a.x*.00256,.044,beast.position.z+a.z*.00256);p.material.opacity=Math.max(.06,1-(a.y+195)/75)})
 portal.position.set(.37,1.28,beast.position.z-.84)
 cold.position.z=rc.position.z-3.1;hot.position.z=rc.position.z-1.92
 blot.position.set(beast.position.x,.041,beast.position.z)
 kiss.position.copy(beast.position).add(new T.Vector3(.74,.09,.5));moon.position.copy(beast.position).add(new T.Vector3(-.55,.63,.72))
 rc.position.x=.19*S(t*1.7);rc.position.y=.38+.14*C(t*1.72)
 rc.lookAt(beast.position.x,.46,beast.position.z)
 rc.rotation.z=.041*S(t*2)
 if(t>=8.52&&t<10.19||t>=18.58&&t<19.28){
 let i=t<12?1:-1
 rc.position.set(i*.92,.133,beast.position.z+1.13+.32*C(t*3))
 rc.lookAt(i*.28,.248,beast.position.z+.25);rc.rotation.z=.092*i}
 if(t>=11.19&&t<11.68){rc.position.x=-.5;rc.position.y=.15;rc.lookAt(-.26,.2,beast.position.z+.35)}
 
}
function offTrack(){
 if(beast.parent!==rail)return
 stage.add(beast);beast.visible=false;beast.scale.setScalar(1);beast.position.set(0,0,0)
}



function station(t,z,low=false){
 rc.position.set(.12*S(t*9),chasing(t)?.47+.05*S(t*4):1.42+.036*S(t*18),-z);rc.lookAt(0,chasing(t)?.29:1.02,-z-8);rc.rotation.z=.035*S(t*9)
 cold.position.set(-.86,3.12,-z-3);hot.position.set(1.37,1.9,-z-1.8);cold.intensity=11+2*S(t*8);onTrack(t,z);web.render(rail,rc);offTrack();c.drawImage(web.domElement,0,0,540,960)
 for(let sign of [-1,1])glow(270+sign*240,290,210,'#ff1d1542')
 for(let j=0;j<72;j++){let x=(j*47+18*C(t+j))%540,y=(j*79+t*53)%960;oval(x,y,1,1.6,'#ffcf8a66')}
 glow(270,434,140,'#9ccaff16')
}
const beast=group(stage),skull=group(beast),arms=[],stares=[],strands=[]
const viscera='#580617',pale='#c3bdbe',uniform='#19243a',ebony='#0b0912'
let chest=ball(beast,0,-103,-102,130,101,147,uniform)
ball(beast,0,-198,-112,113,14,113,viscera)
ball(skull,0,19,-35,152,166,133,ebony)
ball(skull,0,0,0,133,142,116,pale)
ball(skull,0,-30,114,10,7,7,'#ab9291')
let jaw=group(skull,0,-72,102)
ball(jaw,0,0,0,69,38,16,viscera)
ball(jaw,0,0,4,66,35,15,'#060209')
ball(jaw,0,-19,16,33,10,5,'#571020')
for(let j=-6;j<=6;j++){
 let f=1-(j/7)**2
 let fang=mesh(jaw,new T.ConeGeometry(5,12+10*f+4*S(j*6),10),'#f7d9ac')
 fang.position.set(j*9,22*f,21);fang.rotation.z=Math.PI+j*.043
 ball(jaw,j*8,-24*f,18,4,5,3,'#ceb5a0')}
for(let i of [-1,1]){
 let eye=group(skull,i*53,13,99);eye.rotation.y=i*.29
 ball(eye,0,0,0,46,39,18,'#240c1c')
 let iris=group(eye,0,0,17)
 ball(iris,0,0,0,19,20,6,'#fff1ce',-1)
 ball(iris,0,0,7,8,10,3,'#580414')
 ball(iris,-3,4,10,3,3,1,'white',-1)
 let brow=ball(eye,0,43,-7,42,5,6,ebony)
 stares.push({i,iris,eye,brow})
 for(let j=0;j<3;j++){
 let x=i*(41+13*j)
 strand(skull,[[x,-11,110-j*5],[x+i*3,-24,107-j*5],[x-i*3,-43-j*4,101-j*5],[x,-68-j*4,91-j*6]],2.5-j*.48,viscera)}
 strand(skull,[[i*59,-60,100],[i*79,-47,91],[i*94,-36,78]],3,viscera)
 for(let j=0;j<6;j++){
 let p=group(skull,i*(96+j*6),103,-45+j*20)
 strand(p,[[0,15,0],[i*22,-43,16],[i*20,-140,10],[i*(17+6*j),-245,22],[i*47,-286,68]],16-j,ebony,23)
 strands.push(p)}
 let upper=ball(beast,0,0,0,31,70,32,uniform),lower=ball(beast,0,0,0,23,70,23,pale)
 let hand=group(beast,i*125,-183,119)
 ball(hand,0,0,0,38,15,39,pale)
 for(let j=-2;j<=2;j++){
 let digit=group(hand,j*13,0,20)
 digit.rotation.y=j*.14
 ball(digit,0,-5,16,7,9,26-2*Math.abs(j),pale)
 ball(digit,0,-10,38,5,5,11,'#690e1d')}
 let elbow=ball(beast,0,0,0,30,28,31,'#540f1d')
 arms.push({i,upper,lower,elbow,hand})}
for(let j=-6;j<=6;j++){let lock=ball(skull,j*19,111-j*j*.75,89-j*j*1.5,22,65+18*S(j*14),22,ebony,24);lock.rotation.z=.14+.13*S(j*3)}
const yAxis=new T.Vector3(0,1,0)
function connectBone(m,a,b){
 m.position.copy(a).lerp(b,.5);m.scale.y=a.distanceTo(b)/2+14;m.quaternion.setFromUnitVectors(yAxis,b.clone().sub(a).normalize())}

// Hair slips across the eyes and lifts as the jaw opens.
const wisps=[]
for(let s of [-1,1]){
 for(let n=0;n<13;n++){
 let p=group(skull,s*(27+7*n),126-n*1.5,91-3*n)
 let q=n<5?88+n*21:200+47*S(n*14)
 strand(p,[[0,0,0],[s*(11+1.4*n),-40,25],[s*(22+4*S(n)),-q*.63,47-2*n],[s*(26+18*C(n*7)),-q,36-2*n]],1.2+1.9*(1+C(n*3)), '#0c0812',24)
 wisps.push({s,p,n})}
 for(let n=0;n<5;n++){
 let x=(35+9*n)*s
 strand(skull,[[x,-4,113-n*3],[x-4*s,-24,109-n*3],[x+2*s,-48,102-n*3],[x+s*7,-62-n*4,95-n*4]],1.5,'#52000c',37)
 }
 for(let n=0;n<8;n++){
 let tooth=mesh(jaw,new T.ConeGeometry(3.7,11+8*Math.abs(S(n)),9),'#dcae89')
 tooth.position.set(s*(3+6*n),-21+n*n*.18,22);tooth.rotation.z=s*n*.055
 }}
const stain=group(skull)
for(let i=-4;i<5;i++){
 let x=i*11
 strand(stain,[[x,-87,108],[x+2,-105,95],[x+5,-123+5*C(i),85],[x+2,-132+7*S(i),68]],2.4,'#7c0711',27)}
function nightmare(t){
 const snap=(a,l)=>ease(t,a,l),strike=Math.max(snap(3.65,.23)-snap(4.15,.1),snap(11.55,.18)-snap(12.3,.16),snap(20.45,.2)-snap(21.34,.12),snap(38.89,.26))
 const cock=snap(7.2,.14)-snap(8.19,.31)+snap(24.67,.18)-snap(26.8,.34)+snap(37.91,.23)-snap(38.8,.14)
 skull.rotation.z+=cock*.49+strike*.14*S(25*t)
 skull.rotation.x+=.16*(1-strike)-.32*strike
 skull.position.y-=17*(1-strike)
 jaw.scale.y+=.26*strike+.25*cock
 jaw.position.y=-69-11*strike
 stain.visible=strike>.1||t>20
 for(let {p,s,n} of wisps){p.rotation.z=s*(.09*S(t*4+n*.25)+.16*strike)-.21*cock}
 for(let {iris,eye,i} of stares){
 iris.position.x=-i*2+2*S(3*t)
 iris.scale.x=iris.scale.y=.67-.32*strike+.07*C(t*6)
 eye.scale.y*=.92+.22*cock
 iris.visible=!(t>10.38&&t<11.51||t>25.15&&t<26.1)
 }
}
function dread(t){
 let shade=0
 for(let [start,stop] of [[2.13,3.58],[6,7.24],[10.29,11.59],[17.56,18.43],[19.21,19.57],[20.21,20.5],[26.65,27.68],[31.27,32.86],[36.86,37.73]]){
 if(t>start&&t<stop)shade=Math.max(shade,.35*ease(t,start,.15)*(1-ease(t,stop-.12,.12)))}
 if(shade){box(0,0,540,960,'rgba(0,2,11,'+shade+')')}
 if(t>29.36&&t<31.38){
 c.save();c.globalAlpha=.74*ease(t,29.36,.39)*(1-ease(t,31.05,.31))
 crawl(461,195,.62,t,.4);end()}
 if(t>35.68&&t<36.84){
 c.save();c.globalAlpha=.45*ease(t,35.68,.34)*(1-ease(t,36.45,.39))
 glow(170,577,289,'#fa0b16ee');end()}
}


function animateBeast(t){
 let rush=t>37.4?ease(t,37.54,.36):0
 let still=t>=21.5&&t<29.2||t>37.5
 let phase=still?.6:t<4.2?t*7+t*t*.86:t<17.5?(t-11.25)*8.4+pi/2:(t-17.5)*8+(t-17.5)**2*.63
 let power=still?.03:1,sway=power*18*S(phase),lift=power*15*C(2*phase)
 chest.position.set(sway,-108+lift,-103)
 skull.position.set(sway*1.33,4+lift+5*S(t*4),22+16*power*S(phase*2))
 let turn=ease(t,6.63,.19)-ease(t,8.1,.36)+ease(t,24.34,.15)-ease(t,26.68,.5)
 skull.rotation.set(.08+.095*power*C(2*phase),.14*S(t*3)-.19*turn,.46*turn+.085*power*S(phase)-rush*.29)
 strands.forEach((p,j)=>p.rotation.z=.09*S(phase-.3*j)*power-.17*turn)
 let shriek=Math.max(ease(t,3.32,.66)-ease(t,4.2,.3),ease(t,20.33,.44)-ease(t,21.6,.17),rush)
 jaw.scale.set(1.08-.17*shriek,.25+.24*turn+shriek*(.74+.19*S(t*22)),1)
 for(let {i,iris,eye,brow} of stares){
 eye.scale.y=(.71+.34*shriek+.18*turn)*(1-.96*Math.exp(-((t-6.52)**2)*420))
 eye.rotation.z=i*(.09+.27*turn)
 iris.position.x=-i*3-6*S(t*3);iris.scale.setScalar(1-.63*shriek)
 iris.scale.z=1;brow.rotation.z=i*(.18+.21*shriek)}
 for(let {i,upper,lower,hand,elbow} of arms){
 let p=phase+(i<0?pi:0),cycle=(p/(2*pi)+30)%1,up=cycle<.4?S(cycle/.4*pi)**2*power:0,reach=power*(cycle<.4?2*ease(cycle,0,.4)-1:1-2*(cycle-.4)/.6)
 let shoulder=new T.Vector3(i*101+sway,-83+lift,-59)
 elbow.position.set(i*(176+16*up)+sway*.5,-182+65*up,12+94*reach)
 hand.position.set(i*(133+18*up),-193+74*up,138+117*reach)
 hand.rotation.x=-up*.45;hand.rotation.y=-i*.18
 connectBone(upper,shoulder,elbow.position);connectBone(lower,elbow.position,hand.position)};nightmare(t);if(chasing(t))solve(t);expression(t)
}
beast.visible=false
const huntCam=new T.PerspectiveCamera(47,720/880,1,2400)
huntCam.position.set(0,154,1003);huntCam.lookAt(0,0,0)
function crawl(x,y,k,t,tilt=0){
 models.forEach(r=>r.root.visible=false);beast.visible=true;animateBeast(t)
 key.position.set(-4,3,3);fire.position.set(257,-86,155)
 web.render(stage,huntCam);beast.visible=false
 at(x,y,k);oval(0,214,236,28,'#03020bb8');c.drawImage(web.domElement,-360,-440,720,880);end()
}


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
function textLine(w,y,col,size=43){c.textAlign='center';c.font=size+'px Archivo';c.strokeStyle=ink;c.lineWidth=6;c.strokeText(w,270,y,486);c.fillStyle=col;c.fillText(w,270,y,486)}
function panel(x,w){box(x,0,w,960,grad(x,0,x+w,0,'#111725','#667283','#212c40'));box(x+18,164,w-36,439,'#050712');box(x,660,w,57,'#941322');box(x+18,183,w-36,394,'#1c3041')}
const car=new T.Scene(),inside=new T.PerspectiveCamera(48,9/16,.02,50)
car.background=new T.Color('#080e1a')
function slab(x,y,z,w,h,d,color,rot=0){
 let o=mesh(car,new T.BoxGeometry(w,h,d),color);o.position.set(x,y,z);o.rotation.x=rot;return o}
slab(0,0,0,7,.05,8,'#293344')
slab(0,1.4,-.58,7,3,.12,'#61687b')
slab(0,1.65,-.49,6,1.24,.14,'#070c16')
for(let i=-4;i<=4;i++){
 let x=i*.56
 slab(x,.49,-.15,.55,.11,.67,'#7c8492')
 ball(car,x,.56,-.15,.282,.084,.38,'#72182b')
 slab(x,.84,-.405,.542,.61,.14,'#711427',-.14)
 for(let j=-3;j<=3;j++)slab(x+j*.065,.86,-.33,.008,.41,.015,'#962b39',-.14)
 slab(x,.24,-.4,.034,.48,.084,'#1e2433')
 slab(x,1.65,-.39,.033,1.02,.05,'#455269')
 for(let j=1;j<6;j++)slab(x,.029,j*.53,.555,.005,.525,'#252c3e')
}
for(let i of [-1,1]){
 ball(car,.72*i,1.2,.15,.025,1.6,.025,'#a6b2cd',53)
 let z=.52
 ball(car,.195*i,.286,z,.103,.314,.116,'#242338')
 ball(car,.195*i,.55,z-.15,.112,.115,.22,'#282940')
 ball(car,.195*i,.102,z+.046,.118,.093,.207,'#141424')
 ball(car,.195*i,.053,z+.046,.117,.041,.214,'#58525a')
 for(let j=0;j<4;j++)slab(.195*i,.18-j*.008,z+.113+j*.025,.127,.009,.015,'#978f91')
}
const lampC=new T.PointLight(0xffb67e,2,4),redC=new T.PointLight(0xff1936,1,3)
lampC.position.set(.6,1.89,.77);redC.position.set(-.7,.65,.95)
const bounce=new T.PointLight(0xffcc9e,1.48,2.1);bounce.position.set(-.36,.56,1.36);car.add(bounce);car.add(lampC,redC,new T.HemisphereLight(0xadcaff,0x26192a,.6))
const under=group(car)
for(let i of [-1,1]){
 ball(under,i*.053,.28,.143,.026,.016,.014,'#fff4d2',-1)
 ball(under,i*.053,.28,.159,.008,.011,.004,'#a60a13',-1)
}
const grip=group(car),fore=ball(car,0,0,0,.046,.22,.046,'#aa8a89')
ball(grip,0,0,0,.068,.075,.03,'#ba9d97')
let knuckles=[]
for(let j=0;j<5;j++){
 let g=group(grip,-.032,.05-j*.026,0)
 ball(g,-.043,0,0,.059,.014,.014,'#cca59d')
 let joint=group(g,-.09,0,0)
 ball(joint,-.03,0,0,.041,.013,.014,'#b98981')
 ball(joint,-.067,0,0,.017,.011,.011,'#431121')
 knuckles.push(joint)}
function cabin(t){
 let dip=ease(t,31.2,1.82),lurch=ease(t,34.7,.64)
 under.visible=t>33.47&&t<34.8;under.position.x=.067*S(3.3*t);fore.visible=grip.visible=t>34.74
 grip.position.set(.04-.173*lurch,.31-.11*lurch,.15+.5*lurch)
 connectCar(fore,new T.Vector3(.06,.32,.08),grip.position)
 knuckles.forEach((o,j)=>o.rotation.y=-1.58*ease(t,35.24+.045*j,.25))
 lampC.intensity=1.8+S(t*8)*.19-1.4*ease(t,31,.3)
 redC.intensity=.32+.28*C(t*4)+lurch*.74
 inside.position.set(.022*S(t*3),1.21-.79*dip,2.09-.3*dip-.17*lurch)
 inside.lookAt(0,1.12-.78*dip,0)
 web.render(car,inside);c.drawImage(web.domElement,0,0,540,960)
 dread(t);if(t<31.56){at(270,317+122*ease(t,29.2,.69)+310*ease(t,31.2,.36),1+.11*ease(t,30,1.6));c.translate(-270,-410);portrait(4,false,0,t>30&&t<30.53,.15);end()}
 if(t>37.63)crawl(270+45*S(4*t),467,.74+.37*ease(t,37.63,1.15)+1.38*ease(t,38.93,.21),t,.25)
}
function connectCar(o,a,b){o.position.copy(a).lerp(b,.5);o.scale.y=a.distanceTo(b)*.56;o.quaternion.setFromUnitVectors(yAxis,b.clone().sub(a).normalize())}



function passing(t){
 let u=t-4.2
 // The runner sees her reflection in the passing train.
 box(0,0,540,960,grad(0,0,0,960,'#03060c','#172537','#070a10'))
 at(270,440,1.08,-.061);c.translate(-270,-440)
 for(let j=0;j<12;j++){
 let x=(j*114-u*370+1400)%1350-300
 box(x,80,5,700,'#53658052')
 box(x,196,79,9,'#ffc47748')}
 at(194+18*u,446,1.08+.13*u,-.08);c.translate(-270,-410)
 portrait(4,false,0,false,.61);end()
 if(u>.48){c.save();c.globalAlpha=.86*ease(u,.48,.23);c.beginPath();c.ellipse(448,325,106,108,0,0,2*pi);c.clip();crawl(448,325,.68,u+24.03,.12);end()}
 box(-70,0,710,960,'#10243962')
 for(let j=0;j<4;j++){
 let x=((1430*u+284*u*u+j*422)%1688)-550
 box(x,147,38,584,grad(x,0,x+38,0,'#172232','#627486','#0b1017'))
 box(x+38,147,12,584,'#02050b')
 path('M'+(x+52)+' 158 h77 l-125 549 h-75 Z','#d4eaff11')
 box(x,163,339,8,'#d7eaff82')
 }
 for(let j=0;j<149;j++){let y=180+j*161%512,x=(13403+j*93-u*1980)%830-110;line(x,y,x+34,y-1,'#cae8ff28',1)}
 box(-80,-80,760,224,grad(0,0,0,144,'#111825','#4e6373','#05070e'))
 box(-80,710,760,360,grad(0,710,0,956,'#080a0d','#42515e','#050917'))
 box(-80,781,760,52,'#79121c')
 for(let j=0;j<5;j++)box(-80,865+j*12,760,4,'#070b11')
 end()
 glow(492,380,235,'#cc161e69')
}

function frame(t,check){
 if(check){if(!Number.isFinite(t))throw Error('time');return}
 time=t
 
 if(t<21.5){
 let low=t>=8.5&&t<12.5||t>=17.5
 station(t,t<4.2?7-1.3*t:t<12.5?11-(t-5.9)*1.15:t<17.5?2+(t-12.5)*3:11-(t-17.5)*1.2,low)
 if(t>=4.2&&t<5.9){passing(t)}else if(t<2.13||t>=12.5&&t<17.5){
 if(t<1.08||t>=12.5&&t<15.48){if(t>=13.32&&t<14.13){at(274,437,1.28,.08*S(t*10));c.translate(-270,-410);portrait(4,false,0,false,.75);end()}else person(266+14*S(t*8),855,1.94,t*1.64,false)}
 else if(t<2.13){at(270,420,1.24,.09*S(t*12));c.translate(-270,-410);portrait(4,false,0,false,.88);end()}
 else {let q=ease(t,15.48,2)*166;panel(-235+q,270);panel(505-q,270);textLine('終電   LAST TRAIN',117,'#ffb040',29)}
 }else{
 let k=t<4.2?.42+1.77*ease(t,2.14,2.12):t<8.5?.61+.49*ease(t,5.9,2.6):t<11.2?1.06:.94+.09*S(t*8)
 if(t>=17.5)k=.44+.47*ease(t,19.14,.42)+.84*ease(t,20.31,.47)
 
 if(t>=11.2&&t<12.5)textLine('TEKE',725,'#ff432c')
 }
 }else if(t<29.2){
 let drift=Math.max(0,t-26.48)**2*240
 station(t,3);crawl(208-drift,421,.74,t,.34)
 let d=236*(1-ease(t,21.65,2.19))
 for(let i of [-1,1]){at(270,0,1);c.scale(i,1);box(d,0,290,173,'#364153');box(d,596,290,380,grad(0,596,0,950,'#54677a','#111524'));box(d,650,290,42,'#9a1724');box(d-9,0,18,960,'#0b0d15');box(d+242,0,41,960,'#1a2434');end()}
 for(let i=0;i<96;i++){let x=i*97%540,y=182+(i*41+t*(4+i%13))%401;line(x,y,x-2,y+6,"#afd9ef43",1.3)}box(0,173,540,423,'#669fbc26');textLine('終電   LAST TRAIN',119,'#ffb440',28)
 }else{
 cabin(t)
 }
 if(t<29.2||t>31.6)dread(t);if(t<29){glow(30,200,242,"#66acff32");glow(510,460,200,"#ff19152c")}let shade=c.createRadialGradient(270,420,115,270,428,557);shade.addColorStop(0,'#03051200');shade.addColorStop(1,'#01020bf9');box(0,0,540,960,shade)
 
 let cue=captions.find(([a,b])=>t>=a&&t<b)
 if(cue)textLine(cue[2],t>34.8&&t<37.6?302:734,/LEGS|CLOSER|TEKE|ONE|UNDER|ANKLE|RUNNING/.test(cue[2])?'#ff452b':'white')
 if(t>=39.53&&t<39.76){glow(270,480,680,'#f3181460')}
 if(t>=39.76)box(0,0,540,960,'black')
}

async function main(){
 document.fonts.add(await new FontFace('Archivo','url('+font+')').load())
 const list=window.list||Array.from({length:2400},(_,i)=>i)
 if(window.list){canvas.width=360;canvas.height=640}
 c.scale(canvas.width/540,canvas.width/540);c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<1200;i++)frame(i/30,true)
 for(let i=0;i<list.length;i+=8){
 let batch=[]
 for(let f of list.slice(i,i+8)){
 frame(f/60,false)
 batch.push(new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.944)))}
 await fetch('frame',{method:'POST',body:new Blob(await Promise.all(batch))})}
}
main()



