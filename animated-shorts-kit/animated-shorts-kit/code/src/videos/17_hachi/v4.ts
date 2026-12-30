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

import mouth from './mouthV2.json'
import * as T from 'three'
const ease=(t,a,l)=>{let u=Math.min(1,Math.max(0,(t-a)/l));return u*u*(3-2*u)}
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene(),cam3=new T.OrthographicCamera(-160,160,310,-10,1,2000),ball=new T.SphereGeometry(1,28,18),cube=new T.BoxGeometry(2,2,2),mats=new Map(),pool=[]
renderer.setSize(window.list?360:650,window.list?360:650,false);cam3.position.z=900
const key=new T.DirectionalLight(0xffe0c3,2.4),rim=new T.DirectionalLight(0xff3834,4.5),fill=new T.HemisphereLight(0xb7d7ff,0x875978,1.38)
key.position.set(-4,6,5);rim.position.set(4,2,-3);scene.add(key,rim,fill)
let idx=0,root=new T.Group(),parent=root
scene.add(root)
function start3(t){
root.clear();idx=0;parent=root
let night=t<3||t>=10&&t<16||t>=25
key.color.set(night?0xa8cfff:0xffdfbe);rim.color.set(night?0xff2926:0xffb659);fill.intensity=night?.99:1.38}
function obj(col,x,y,z,w,h,d,rot=0,geo=ball){
if(!mats.has(col))mats.set(col,new T.MeshPhongMaterial({color:col,shininess:24,specular:0x17151d}))
let o=pool[idx]??(pool[idx]=new T.Mesh(geo,mats.get(col)));idx++
o.geometry=geo;o.material=mats.get(col);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,0,rot);parent.add(o);return o}
function limb(col,x,y,z,X,Y,Z,r){
let o=obj(col,(x+X)/2,(y+Y)/2,(z+Z)/2,r,Math.hypot(X-x,Y-y,Z-z)/2+r*.57,r)
o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(X-x,Y-y,Z-z).normalize());return o}
function show3(x,y,z,size=320,top=310){
cam3.left=-size/2;cam3.right=size/2;cam3.top=top;cam3.bottom=top-size;cam3.updateProjectionMatrix()
renderer.render(scene,cam3);c.drawImage(renderer.domElement,x-size*z/2,y-top*z,size*z,size*z)}
function human(role,x,y,z,f,a,t){
start3(t)
let g=role==='grandpa',m=role==='grandma',r=role==='teen',tea=a==='tea',sit=tea&&r,skin=m||g?0xe3ad89:0xf4b68d,hair=m||g?0x736c72:0x19131c,b=g?0x68713e:m?0x915690:r||role==='adult'?0x23263c:0x1c2946
let talk=(role==='grandma'&&t>=8&&t<10||g&&t>=10&&t<12||role==='uncle'&&t>=19&&t<22||r&&t>=6&&t<8||role==='adult')?[1,2,3,4,3,2,1].reduce((v,w,j)=>v+w*(mouth[Math.round(t*60)+j-3]||0),0)/16:0
let recoil=ease(t,14,.14)*(1-ease(t,14.16,.46))+ease(t,20.72,.13)*(1-ease(t,20.86,.43))
let breath=S(3.6*t+.3*S(4*t)),look=sit?ease(t,4.31,.35):a==="reach"?ease(t,12.1,.38):role==="adult"?ease(t,26.5,.44):0;let brace=.45*ease(t,6.95,.19)*(1-ease(t,7.14,.56))+recoil;let sh=-10*recoil+3*talk+1.75*breath+5*f+2.5*look,eye=0x150e17,reach=.73*ease(t,12.42,.82)+.27*ease(t,13.49,.47),cup=tea?(sit?171-13*(1-ease(t,3.4,.7))-33*ease(t,4.98,.45):146)+f*1.2*S(t*31):130
oval(x,y,74*z,10*z,'#05031366')
for(let i of [-1,1]){
let u=i*24+(sit?15*S(t*4+i)*(1-ease(t,4.5,.6)):0)
limb(0x1e2336,i*19,92,0,i*24,53,sit?46:3,20)
limb(0x22283d,i*24,56,sit?46:3,u,15,18,16)
obj(r?0xdddbe5:0x332637,u,12,23,19,12,29);obj(0x151220,u,5,23,20,5,30)}
let torso=new T.Group();root.add(torso);torso.position.y=85;parent=torso;torso.rotation.z=.115*brace-.047*look+.012*breath;torso.rotation.y=.095*look;obj(b,0,122+sh*.4,0,49,62,34);obj(b,0,87,0,46,13,32)
obj(skin,0,173,0,22,28,21)
for(let i of [-1,1]){
obj(r||role==="adult"?0x35384d:b,i*23,164+sh,18,34,17,24,i*.37)
if(false)limb(0xe3e1d6,i*13,159,34,i*16,127,35,2)
let u=i*57,v=79,h=21
if(tea||a==='charm'||a==='closed'){u=i*23;v=cup;h=79}
if(a==='point'&&i===(g?-1:1)){u=i*(g?127:96);v=g?132+30*ease(t,10.18,.3):142+131*ease(t,8,.29);h=30}
if(a==='reach'&&i===1){u=78+71*reach-99*recoil;v=145+49*reach-50*recoil;h=42}
if(a==='phone'&&i===-1){u=-68;v=206;h=46;obj(0x14141f,-68,221,39,12,34,6,.12,cube);obj(0x698ba3,-68,224,46,9,26,1,.12,cube)}
let ex=i*58+.43*(u-i*57),ey=(v+148)/2-(h>60?39:10)
limb(b,i*37,149+sh,0,ex,ey,22,18);limb(b,ex,ey,22,u,v,h,15)
obj(skin,u,v,h,13,14,12)
if(a==="reach"&&i===1)limb(skin,u+3,v+4,h,u+12+13*reach,v+13+7*reach,h+6,4);for(let j=-1;j<=1;j++)obj(skin,u+j*6,v+(a==='point'&&v>240?14:1),h+8,3.7,9,5)}
for(let o of torso.children)o.position.y-=85;let head=new T.Group();torso.add(head);parent=head;head.position.set(-9*recoil,138+sh,0)
head.rotation.set(-.23*recoil+.055*C(4*t)-.1*f,(a==='phone'?.55*ease(t,26.6,1):sit?.04:a==='reach'?.06+.41*ease(t,12.26,.63):g?-.24:.08*S(t*3)),.04*S(t*3)+(m?-.1:0))
head.rotation.y+=sit?.49*ease(t,4.52,.62):m?-.38+.33*ease(t,8.53,.19):r&&t>=10&&t<12?.35:r&&t>=19&&t<22?.38*ease(t,20.26,.43):0
head.rotation.y+=.09*ease(t,13.13,.36)-.19*recoil+.11*ease(t,26.38,.34);head.rotation.z+=.07*breath*f-.11*ease(t,27.21,.43);head.rotation.x+=.24*ease(t,6.91,.3)*(1-ease(t,7.65,.35))-.12*look+.06*talk;head.rotation.z+=.14*recoil-.075*talk
if(r||role==='adult'){
let {h,eyes,locks}=classic
head.add(h);h.scale.setScalar(.303);h.position.y=-6
for(let {i,lid,pupil,brow} of eyes){
lid.scale.y=(1-.89*Math.exp(-((t-12.67)**2)/.0028)-.83*Math.exp(-((t-17.22)**2)/.003))*(1-.94*Math.exp(-((t-4.37)**2)/.003)-.93*Math.exp(-((t-27.42)**2)/.003));lid.scale.y*=a==='closed'?1-.96*ease(t,20.82,.12):1-.94*Math.pow(Math.max(0,C(t*2.9)),90)*(1-f)
pupil.position.set(sit?20*ease(t,4.22,.18):a==='reach'?17*ease(t,12.03,.17)-12*ease(t,13.71,.16):role==='adult'?19*ease(t,26.5,1):(r&&t>=20&&t<22?18*ease(t,20.24,.13):5*S(t*3.3)),8*f+4*look-16*ease(t,14.23,.13)*(1-ease(t,16,.22)),0)
pupil.scale.set(1-.3*f-.14*brace,1-.3*f-.14*brace,1);brow.rotation.z=-i*(.32*f+.13*brace)+.06*breath;brow.position.y=69+14*f+6*brace+3*i*look}
locks.forEach((o,j)=>o.rotation.z=.025*S(t*5+j*.6))
let gap=1+2.6*f+9*talk+6*recoil+1.4*f*(1+S(6*t))
obj(0x220e1b,0,-36,50,10+4*f+2*talk,gap,5);obj(0x914052,0,-36-gap*.43,54,6,Math.max(.1,gap*.21),1.4)
if(f>.76)obj(0x90c8e7,46,-14-12*(t%1),36,3,7,3)
}else{
obj(skin,0,0,0,65,65,55)
if(m)obj(hair,-41,54,-23,26,25,26)
obj(hair,0,23,-14,69,51,57)
for(let j=-5;j<=5;j++){
let u=j*11
obj(hair,u,45-.005*u*u+(g?14:0),32-.007*u*u,15,(g?10:m?19:24)+4*S(j*3),17,.42+.23*S(j*4))}
for(let i of [-1,1]){
obj(skin,i*62,-4,0,10,16,10)
let u=i*26,blink=a==='closed'?0:1-Math.pow(Math.max(0,C(t*2.9)),90)*(1-f),eh=1+(14+6*f)*blink
obj(eye,u,1,48,18,eh+2,9)
if(blink>.1){
obj(0xfff5e9,u,0,50,17,eh,10)
let q=u+(sit?6*ease(t,4.1,.6):0)
obj(0x543024,q,2,59,10-4*f,(12-5*f)*blink,4)
obj(eye,q,2,62,7-4*f,(9-5*f)*blink,2)
obj(0xffffff,q-2,5,64,1.9,2,1)}
obj(hair,u,22+9*f,46,16,3.5,4,i*(g?.38:-.32*f))
if(g){for(let j of [-1,1]){obj(eye,u+j*21,0,64,1.4,18,1,0,cube);obj(eye,u,18*j,64,22,1.4,1,0,cube)}obj(eye,0,3,64,5,1.5,1)}}
obj(skin,0,-13,55,7,5,6)
let open=1+3*f+10*talk
obj(0x340f20,0,-32,47,12,open,4);if(open>6)obj(0xa54451,0,-35,50,7,2,2)
if(f>.76)obj(0x90c8e7,46,-14-12*(t%1),36,3,7,3)
}
parent=torso
if(tea){obj(0x70a29d,0,cup,79,23,21,22);obj(0xdfddd2,0,cup+13,80,23,5,22);obj(0x683420,0,cup+15,82,20,4,19)}
if(a==='charm'||a==='closed'){obj(0xffedb7,0,129,85,15,30,2,0,cube);obj(0xac1620,0,139,88,9,9,1)}
for(let o of torso.children.slice(torso.children.indexOf(head)+1))o.position.y-=85;parent=root;show3(x+f*.38*S(t*51),y,z)
}function brim(y){
obj(0xf4f3ff,0,y+24,0,59,39,55)
obj(0x392838,0,y+12,0,60,11,57)
obj(0xffffff,0,y,0,132,10,106,-.046).rotation.x=.16}
function hat(x,y,z){start3(4);brim(0);show3(x,y,z,300,150)}
const gown=new T.LatheGeometry([[0,16],[81,20],[65,83],[42,211],[33,257],[47,312],[43,340],[0,360]].map(([x,y])=>new T.Vector2(x,y)),80)
let pos=gown.attributes.position
for(let j=0;j<pos.count;j++){let w=1+.073*C(16*Math.atan2(pos.getX(j),pos.getZ(j)));pos.setX(j,w*pos.getX(j));pos.setZ(j,w*pos.getZ(j))}
gown.computeVertexNormals()
function woman(x,y,z,t){
start3(t);oval(x,y,90*z,12*z,'#05081877')
obj(0xfaf9ff,0,0,0,1,1,1,0,gown)
obj(0x080613,0,390,0,53,68,46)
for(let i of [-1,1]){
obj(0xeeeaff,i*19,12,3,12,13,22)
limb(0xfefaff,i*39,326,0,i*61,234,0,13)
limb(0xdad8ec,i*61,247,0,i*76,154,20,9)
obj(0xece6f2,i*76,148,21,10,19,7)
for(let j=-2;j<=2;j++)limb(0xf1ebff,i*76+j*4,143,21,i*79+j*6,95+Math.abs(j)*8+4*S(t*4+j),25,2.3)
for(let j=0;j<12;j++){
let u=i*(24+2.5*j)
limb(j%2?0x110d1b:0x080714,u,427,24,u+i*12+6*S(t*2+j*.3),203+48*S(j*5),43,6)}}
let bend=(t===0?0:.39*ease(t,7.36,.22)*(1-ease(t,7.78,.4))-.32*ease(t,13.61,.4)*(1-ease(t,14.31,.5))+.58*ease(t,28.33,.12)-.51*ease(t,28.65,.7)+.48*ease(t,29.72,.08))+.075*S(2*t)+.31*ease(t,19.62,.42)*(1-ease(t,20.17,.3))-.28*ease(t,27.7,.68)
let skull=new T.Group();root.add(skull);skull.position.y=390;skull.rotation.z=bend
for(let o of root.children.slice())if(o!==skull&&o.position.y>=390){o.position.y-=390;skull.add(o)}
parent=skull;brim(46);terror(t);if(t>0){let shock=ease(t,19.7,.25)*(1-ease(t,20.15,.2))+ease(t,28.15,.26)+ease(t,13.56,.29)*(1-ease(t,14.3,.21));if(shock>0)for(let i of [-1,1]){obj(0x650415,14*i,-6,59,6*shock,6*shock,3);let spark=obj(0xffeed5,14*i,-6,63,2.4*shock,2.4*shock,1);spark.material.emissive.set(0xffdbad)}}
for(let i of [-1,1])for(let j=0;j<11;j++){
let u=i*(14+j*3.7),w=5*S(t*2+j*.37)
limb(0x090714,u,37,44,u+13*i+w,-78-j*4,51,3.1)
limb(0x0b0816,u+13*i+w,-78-j*4,51,u+17*i+14*S(t*2+j*.4),-130-j*9,55,2.1)}
parent=root
if(t>28.32)show3(x,y,z,214,500);else show3(x,y,z,530,515)}
function finger3(t){
start3(t)
limb(0xeee4ef,20,0,0,147,-16,0,26)
limb(0xeee4ef,118,-13,0,355,-54,0,33)
obj(0xefe0de,30,6,21,22,13,5,-.1)
for(let j=0;j<3;j++)obj(0xaf99ae,100+j*5,-7,24,1,9,1,.1)
show3(0,0,1,540,270)}
function cover3(t){
start3(t)
limb(0x1c2946,245,-105,0,57,-12,0,41)
obj(0xf4b68d,15,0,4,61,43,27)
for(let j=0;j<4;j++)limb(0xf4b68d,-16,29-j*19,9,-115+Math.abs(j-1)*10,31-j*19,12,11)
limb(0xf4b68d,34,18,20,-33,44,21,14)
show3(0,0,1,400,200)}

const classic=(()=>{const stage=new T.Group();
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

return {h,eyes,locks}} return rig(false)})()

const drawWheel=(()=>{
const web=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
web.setSize(window.list?360:900,window.list?640:1600,false)
let time=0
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

function spin(t){let u=Math.min(1,Math.max(0,(t-.55)/3.35));return -Math.PI*4.75*(1-u)**2.4*(1+2.4*u)}
const arena=new T.Scene(),carousel=group(arena),camera6=new T.PerspectiveCamera(39,9/16,.1,90)
arena.fog=new T.FogExp2(0x150919,.059)
const spot6=new T.PointLight(0xffc498,47,9),rim6=new T.PointLight(0xff1920,100,12)
spot6.position.set(-1,4,10);rim6.position.set(2,2,4)
arena.add(spot6,rim6,new T.HemisphereLight(0xb0cbff,0x630931,1.15))
const titles=['HACHISHAKUSAMA','ONI','HANAKO-SAN','KAPPA','AKA MANTO','YUKI-ONNA','TENGU','KITSUNE']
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

woman(0,0,1,0)
const spirit=root.clone()
pods[0].add(spirit);spirit.scale.setScalar(.0067)
function intro(t){
time=t
let a=spin(t),i=(Math.round(-a*4/pi)+80)%8,zoom=ease(t,3.73,1.73)
carousel.rotation.y=a
spirit.position.y=.09+.075*S(t*4)
spirit.rotation.z=-.09*zoom
camera6.position.set(0,3.74-1.2*zoom,14.6-2.66*zoom);camera6.lookAt(0,1.63+.44*zoom,6)
box(0,0,540,960,'#060711');glow(270,402,420,'#c01721ef')
 web.render(arena,camera6);c.drawImage(web.domElement,0,0,540,960)
  box(0,0,540,960,grad(0,0,0,960,'#030311cc','#05031100','#05041100','#03020aff'))
 label('M I D N I G H T',270,105,19,'#fda55e')
 label('SPIRIT DRAW',270,154,44,'#fff4df')
 if(t<4.22)path('M245 188 L295 188 L270 228Z','#ff381c',3,'#ffc879')
 label(t<3.9?'J A P A N   /   0 '+(i+1):'八尺様',270,744,25,'#ffc488')
 label(titles[i],270,804,i?43:34,t>=3.9?'#ff442b':'#fff4ec')
 if(t>=3.9)label('THE EIGHT-FOOT WOMAN',270,849,21,'white')
 for(let j=0;j<56;j++)glow((j*167+S(t+j)*17)%540,960-(j*53+68*t)%960,5,'#ff892abd')
 if(t>=3.9)box(0,0,540,960,'rgba(255,90,60,'+.62*Math.exp(-24*(t-3.9))+')')
 if(t>6)box(0,0,540,960,'rgba(0,0,0,'+ease(t,6,.29)+')')
}




return u=>intro(.52+2.05*u)})()

const house=new T.Scene(),houseCam=new T.PerspectiveCamera(46,9/16,.1,120),lampA=new T.PointLight(0xffb56b,43,14),lampB=new T.PointLight(0x699dff,40,16)
house.add(lampA,lampB,new T.HemisphereLight(0xffe4cc,0x392139,1))
lampA.position.set(-2,4,2);lampB.position.set(2,4,2)
function beam(x,y,z,w,h,d,col){
let b=new T.Mesh(cube,new T.MeshLambertMaterial({color:col}));b.scale.set(w/2,h/2,d/2);b.position.set(x,y,z);house.add(b)}
for(let i=-6;i<=6;i++){
beam(i,3,-.1,.11,7,.23,0x37191a)
beam(i,6,3,.14,.24,8,0x37191a)
for(let j=0;j<7;j++)beam(i,.002,j,.978,.09,.982,(i+j)%2?0xb39c71:0xa99063)
for(let j=0;j<5;j++)beam(i+j*.2,3,-.14,.025,6,.08,0x66352a)}
for(let j=0;j<18;j++)beam(0,.36*j,-.13,13,.04,.09,0x673a25)
for(let j of [0,4.7,5.6])beam(0,j,0,13,.19,.35,0x2e1417)
beam(0,6.2,2,15,.2,10,0x4c251a)
let paper=new T.Mesh(cube,new T.MeshBasicMaterial());paper.scale.set(7,3,.03);paper.position.set(0,3,-.22);house.add(paper)
for(let i of [-1,1]){
beam(i*1.9,2.7,1,.23,6,.26,0x422124)
for(let j=0;j<4;j++)beam(i*1.9,.13+j*.13,1,.42-j*.04,.13,.42-j*.04,0x241115)}
function houseView(t,night){
paper.material.color.set(night?0x283356:0xeab77d)
lampA.intensity=night?2:52;lampB.intensity=night?39:6
houseCam.position.set(.48*S(t*1.8),2.94+.1*C(t),7.3+.28*C(t*2))
houseCam.lookAt(0,1.85,0);renderer.render(house,houseCam)
c.drawImage(renderer.domElement,-166,-450,872,1410)
glow(night?445:104,260,400,night?'#5286ff44':'#ffb4537b')}


const grove=new T.Scene(),gc3=new T.PerspectiveCamera(42,9/16,.1,120),sun3=new T.DirectionalLight(0xffd59b,2.6)
grove.fog=new T.FogExp2(0x9ab5b2,.058);sun3.position.set(4,6,-2);grove.add(sun3,new T.HemisphereLight(0xc5d8ff,0x594840,1.55))
const pine=new T.ConeGeometry(1,1,32,15,true),bark=new T.CylinderGeometry(.06,.12,1,7),forest=[]
for(let j=0;j<pine.attributes.position.count;j++){let p=pine.attributes.position,theta=Math.atan2(p.getZ(j),p.getX(j)),row=Math.floor(j/33),size=.84+.16*S(theta*13+row*2)+.19*C(row*2.14)+.09*C(theta*7);p.setXYZ(j,p.getX(j)*size,p.getY(j)+.035*S(17*theta+row),p.getZ(j)*size)}pine.computeVertexNormals();for(let k=0;k<4;k++){
let mesh=new T.InstancedMesh(k?pine:bark,new T.MeshLambertMaterial({color:[0x37232a,0x122f32,0x21463b,0x375443][k]}),84)
forest.push(mesh);grove.add(mesh)}
function woods(t,day){
let tmp=new T.Object3D(),v=day?t*.74:t<22?-t*9:-198-8*ease(t,22,1.62)
for(let i=0;i<84;i++){
let z=9+Math.floor(i/21)*5+1.7*C(i*37),x=((i%21*1.9+67+v+5*S(i*55))%40+40)%40-20,h=1.1+2.25*(1+S(i*28.47))*.5
for(let k=0;k<4;k++){
let w=(.275-.035*k)*h
tmp.position.set(x,k?h*(.21+.19*k):h*.3,-z);tmp.scale.set(k?w:1,h*(k?.59:.65),k?w:1);tmp.rotation.y=i*32;tmp.updateMatrix();forest[k].setMatrixAt(i,tmp.matrix)}}
for(let m of forest){m.instanceMatrix.needsUpdate=true;m.frustumCulled=false}
gc3.position.y=day?.69:1.26;gc3.rotation.x=day?-.032:-.027
grove.fog.color.set(day?0xffd486:0x98acb7);renderer.render(grove,gc3)
c.drawImage(renderer.domElement,0,0,540,960)}
const bus=new T.Scene(),car=new T.Group(),driver=new T.OrthographicCamera(-260,260,260,-260,1,2000),sunV=new T.DirectionalLight(0xffdfaf,2.1)
driver.position.z=850;sunV.position.set(-4,7,4);bus.add(car,sunV,new T.HemisphereLight(0xc9e1ff,0x5b5564,1.53))
function part(geo,col,x,y,z,w,h,d){
let p=new T.Mesh(geo,new T.MeshPhongMaterial({color:col,shininess:45}));p.scale.set(w,h,d);p.position.set(x,y,z);car.add(p);return p}
const panel=(col,x,y,z,w,h,d)=>part(cube,col,x,y,z,w,h,d)
panel(0xe6e8dd,0,76,0,210,43,77);panel(0xe6e8dd,23,150,0,184,38,76)
panel(0x162336,22,149,0,186,31,78);panel(0xd4dbde,23,187,0,186,5,78)
panel(0x233244,0,39,0,213,9,79)
const tires=[]
for(let i of [-1,1]){
for(let x of [-158,-62,40,125,202])panel(0xcad6dd,x,149,i*79,4,34,2)
for(let x of [-102,-12,83,164]){panel(0x374d61,x,153,i*79,26,21,1);panel(0x87969f,x,100,i*78,9,2,1)}
panel(0x2a3d4a,0,76,i*78,209,5,1);panel(0xe21416,206,89,i*77,6,23,4)
panel(0xffedb8,-211,91,i*52,3,12,21)
panel(0x171922,-211,61,0,4,10,46)
for(let x of [-138,139]){
let wheel=part(new T.CylinderGeometry(1,1,1,36),0x10111b,x,35,i*76,36,24,36);wheel.rotation.x=pi/2
part(ball,0xafb9be,x,35,i*89,22,4,22).rotation.x=pi/2
let p=new T.Group();car.add(p);p.position.set(x,35,i*94);tires.push(p)
for(let j=0;j<6;j++){let a=j*pi/3,o=part(ball,0x222b37,14*C(a),14*S(a),0,4,4,2);p.add(o)}}}
function movingVan(x,y,k,t){
at(x,y,k);oval(0,0,218,21,'#07132399')
car.rotation.y=.39+.18*C(t*2);car.rotation.x=.16+.035*S(t*4);car.position.y=-101+1.6*S(t*25)
tires.forEach(p=>p.rotation.z=t*15);renderer.render(bus,driver);c.drawImage(renderer.domElement,-260,-361,520,520)
glow(-215,-74,62,'#fff9bc99');glow(174,-96,32,'#f82d2888');end()}
function talons(t,impact){
start3(t)
for(let i of [-1,1]){
let curl=ease(t,13.1,.78)*(1-ease(t,14,.37)),w=impact?1:curl
let x=i*(99-28*w+25*ease(t,28.3,.19)-30*ease(t,28.63,.29)),y=-109+47*w+6*S(t*3+i)
limb(0xdbcede,i*137,-212,-20,x,y,0,13);obj(0xe0d4dc,x,y,4,23,32,13,i*.26)
for(let j=-2;j<=2;j++){
let l=1-Math.abs(j)*.14,X=x+10*j,Y=y+20,A=X+j*6-i*9,B=Y+49*l,E=A+6*j-i*14,F=B+40*l
limb(0xe6d7df,X,Y,4,A,B,19,5);limb(0xb3a2b6,A,B,19,E,F,29,4)
limb(0x482632,E,F,29,E-5*i,F+12,36,2.6)}}
show3(270,458,impact?1.8:1.31,410,205)}
function shatter(t){
let q=ease(t,28.433,.063)
if(!q)return
at(337,533,q)
for(let j=0;j<12;j++){at(0,0,1,j*2.4)
let w=65+j*15
path('M0 0 L29 5 L53 -4 L'+w*.73+' 11 L'+w+' -7 M53 -4 l19 -21 24 3',null,1.1,'#e8f8ff96');end()}end()}


const gateScene=new T.Scene(),gateCam=new T.PerspectiveCamera(43,9/16,.1,100)
const gold=new T.DirectionalLight(0xffc88b,3.5)
gold.position.set(4,6,1);gateScene.add(gold,new T.HemisphereLight(0xcdeaff,0x81442f,1.53))
function woodBeam(x,y,z,w,h,d,col,geo=cube){
let p=new T.Mesh(geo,new T.MeshPhongMaterial({color:col,shininess:12}));p.scale.set(w,h,d);p.position.set(x,y,z);gateScene.add(p);return p}
const lGeo=new T.CylinderGeometry(.73,.73,1,24),slate=0x292735
for(let i of [-1,1]){
let x=1.68*i
woodBeam(x,2,.05,.093,2,.11,0x5a211c)
woodBeam(x,.24,.05,.15,.24,.17,slate)
for(let j of [1.73,2.1,3.46])woodBeam(x,j,.05,.106,.025,.12,0xa87946)
for(let j=0;j<10;j++)woodBeam(i*(1.83+j*.14),1.64,-.1,.055,1.64,.06,0x4d261c)
let a=1.32*i
woodBeam(a,3.44,.24,.012,.31,.012,0x181522)
let lantern=woodBeam(a,3.09,.24,.16,.255,.16,0xff5624,ball)
lantern.material.emissive.set(0x942407)
for(let j=-5;j<=5;j++)woodBeam(a,3.09+j*.044,.24,.222*Math.sqrt(1-(j/6)**2),.011,.222*Math.sqrt(1-(j/6)**2),0x621614,lGeo)
for(let j of [-1,1])woodBeam(a,3.09+j*.24,.24,.09,.028,.09,slate)
}
woodBeam(0,3.64,0,2.66,.1,.18,0x7d2f23)
for(let j=-19;j<=19;j++){
let x=j*.131
woodBeam(x,3.92+.037*x*x,.02,.068,.1,.49,slate).rotation.z=.074*x
woodBeam(x,3.94+.037*x*x,.02,.055,.057,.51,0x464354,ball)}
function veranda(t){
gateCam.position.set(.36*S(t),1.77+.032*C(t*4),6.9-.17*(t-6))
gateCam.lookAt(0,1.9,0);renderer.render(gateScene,gateCam)
c.drawImage(renderer.domElement,154,191,341,605)}
function storm(t){
for(let i=0;i<136;i++){
let v=180+i%11*37,x=60+(i*211%420),y=129+(t*v+i*101)%480
line(x,y,x-3,y+7+i%13,'#b0e3ff32',.6+i%3*.32)}
for(let i=0;i<13;i++){
let u=(t*.61+i*.37)%1,x=65+i*32+3*S(12*u+i),y=135+468*u*u
line(x,y,x+1,y-31*u,'#b5dffc34',1.4);oval(x,y,1.6,3.1,'#d4efff8a')}}
function rupture(t){
let u=t-28.45
if(u<0)return
let hit=u<1.35?u:u-1.35
at(270,480,1);glow(0,0,513,'#bb041822')
for(let j=0;j<42;j++){
let a=j*2.399,v=81+j%7*60,r=hit*v+53+59*S(j*127)
at(C(a)*r,S(a)*r+hit*hit*155,Math.max(0,1-hit*1.2),a+hit*7)
path('M0 -12 L4 6 L-6 13 Z','#c1dbff48',.72,'#c5edffb1');end()}
end()}
function terror(t){
let q=ease(t,28.34,.11),jaw=ease(t,28.51,.27)*(1-.88*ease(t,29.3,.24))+.86*ease(t,29.72,.08)
if(q<=0)return
let h=1+13.7*jaw
obj(0x421022,0,-25,62,21*q,h+1.1,2.1)
obj(0x03020a,0,-25,64,20*q,h,1.7)
for(let i=-9;i<=9;i++){
let u=i*.1,edge=Math.sqrt(1-u*u),v=jaw*edge*(3.5+1.34*C(i*13.2))
for(let s of [-1,1])obj(0xffe3c0,i*2*q,-25+s*(h*edge-v*.81),66,.85*q,Math.max(.015,v),.65,-s*u*.25)}
for(let i of [-1,1]){let eye=obj(0xffdec5,i*14,-6,68,2.5*q,2.9*q,1)
eye.material.emissive.set(0xffd5b4);obj(0x280411,i*14,-6,70,.54,1.9,1)}}


function farm3(t){
 const dawn=t<8,night=t>=10,M=Math,inkF='#241926',oak=night?'#26263c':'#714331'
 function wood(x,y,w,h){
 box(x,y,w,h,grad(x,y,x+w,y,inkF,oak,oak,inkF))
 line(x+3,y,x+3,y+h,night?'#605876':'#d29962',1.3)
 for(let k=1;k<6;k++)line(x+w*(.46+.25*S(k)),y+h*k/7,x+w*(.45+.25*S(k)),y+h*(k+.6)/7,'#120d193f',1)
 }
 function shrubs(x,y,w,h,z){
 at(x,y,z)
 box(0,0,w,h,grad(0,-10,0,h,'#9a9f49','#3c6240','#163740','#142535'))
 for(let i=0;i<125;i++){
 let u=(i*83.7)%w,v=i<38?3+6*S(i*531):i*71.8%h
 oval(u,v,10+8*C(i*12),7+3*S(i),v<12?i%2?'#818d3c':'#abb35b':i%3?'#253b3549':'#c2cd6544')}
 end()}
 function paper(x,y,a){
 at(x,y,1,a);box(-14,-42,28,84,'#efe1b4');box(-10,-36,20,3,'#9e3028')
 for(let i=0;i<6;i++)line(-7*S(i+2),-26+i*9,6*C(i*3),-23+i*9,'#68352a',2)
 oval(0,27,6,6,null,2,'#a63321');end()}
 if(dawn){
 let r=t-3,show=t>=6,shift=show?0:68*r
 box(0,0,540,960,grad(0,0,0,640,'#789ba9','#fbd49e','#ffe09b'))
 oval(438-4*r,217,45,45,'#ffefb6')
 for(let j=0;j<4;j++){
 let y=300+j*50
 at(-shift*(.08+j*.08),y,1)
 path('M0 30 Q140 -130 200 -66 Q255 -16 308 -48 Q410 -116 496 -72 Q555 -50 850 40 V400 H0Z',['#aaa097','#7b8982','#597164','#4e694b'][j])
 for(let k=0;k<70;k++){let x=k*11,h=14+14*S(11*k);path('M'+x+' 14 l8 -'+h+' l5 '+h+'Z','#283f3545')}
 end()}
 woods(t,true);box(0,478,540,482,grad(0,478,0,950,'#d3b86a','#94a643','#677939'))
 for(let j=-10;j<13;j++)line(367+j*16-shift*.3,478,367+j*125-shift*2,925,j%2?'#fbdd8955':'#54682a',10)
 for(let i=0;i<7;i++)box(0,481+i*i*5,540,2+i,'#4b572699')
 glow(423,240,280,'#ffce687f')
 if(!show){
 at(-shift*.73,0,1)
 path('M-40 468V228L95 147L283 260V468Z','#efe0b5')
 path('M-60 250L94 119L305 260L282 290L93 173L-41 283Z','#242f35')
 for(let i=0;i<9;i++)line(105+i*17,137+i*12,97+i*18,174+i*11,'#636767',5)
 box(0,349,280,134,'#8d5c40')
 for(let i=0;i<6;i++){box(i*45,362,39,101,'#bbac88');wood(i*45,354,6,112)}
 end()
 let u=ease(t,3.87,1.98)
 if(t>3.84)hat(597-333*u,460-98*ease(t,3.84,.5)+4*S(6*t),.73)
 shrubs(-shift*.55,414,930,168,1)
 at(49-shift*.84+520*(1-ease(t,3,.25)),0,1)
 path('M-250 527L20 536L487 819H-340Z',grad(0,550,0,820,'#955735','#f1bb72'))
 for(let i=0;i<14;i++)line(-220,550+i*19,47+i*31,550+i*19,'#6e3a29',2)
 wood(6,0,34,545);box(-250,0,850,104,'#2b2425')
 for(let j=0;j<8;j++)wood(j*92-160,0,30,123)
 end()
 let x=184+52*C(r*.88)
 oval(x,619,105,14,'#2d202644')
 human('teen',x,705+4*S(t*6),1.32,.48*ease(t,4.8,.21),'tea',t)
 for(let i=0;i<16;i++){
 let u=(770+i*107-t*64)%760,v=92+(i*167+t*45)%597
 at(u,v,1,t*2+i);oval(0,0,8,3,i%2?'#9b962e':'#ffca51');end()}
 shrubs(-142-shift*.35,819,660,132,1.15)
 }else{
 let tilt=ease(t,6.12,.76),wide=ease(t,6.84,.46),k=2.49-1.37*wide
 at(270,491,k);c.translate(-311,-683+378*tilt-100*wide)
 box(-440,664,1480,310,grad(0,665,0,941,'#d3b06e','#74563d'))
 glow(320,437,340,'#142837d9')
 veranda(t);shrubs(-370,331,519,367,1);shrubs(499,331,560,367,1)
 oval(330,699,107,12,'#18203089')
 woman(326,696,1.08,t)
 if(t>6.82){at(131,765,1,-.36*ease(t,6.99,.25));human('teen',0,0,.92,1,'normal',t);end()}
 end()
 if(tilt>.8&&wide<.82)for(let i=0;i<36;i++){at(270,450,1,i*2.4);line(262+i%5*30,0,570,0,'#2511226b',1+i%4);end()}
 }
 return}
 // Sliding screens, amber lamplight and receding tatami seams.
 let panic=ease(t,8.59,.26),close=ease(t,11.33,.56)
 at(270,438,night?1+.27*(1-ease(t,10,.49)):1+.86*panic)
 c.translate(night?-268:-269-78*panic,-438+64*panic)
 box(-300,-100,1120,1200,night?'#0a1228':'#653d31')
 for(let j=-1;j<4;j++){
 let x=185*j
 box(x,40,182,527,night?grad(x,0,x,565,'#445173','#131835'):grad(x,0,x,565,'#ac7658','#ffdf99'))
 for(let i=0;i<4;i++)box(x+i*46,40,4,527,oak)
 for(let i=1;i<13;i++)box(x,44+i*40,180,4,oak)
 wood(x,0,15,593)}
 box(-320,580,1180,510,grad(0,580,0,980,night?'#29263f':'#c99760',night?'#0e152a':'#735038'))
 for(let i=-6;i<=6;i++)line(270+i*105,578,270+i*338,1070,inkF,8)
 for(let i=0;i<78;i++)box(-310,582+6*i,1180,1,'#ffefbe20')
 box(-330,548,1170,31,oak)
 houseView(t,night)
 if(!night){
 glow(394,265,300,'#ffce777e')
 human('teen',99,682,1.31,.36,'point',t)
 human('grandma',347+panic*2*S(t*85),665,1.27,panic,'tea',t)
 box(-72,599,730,84,'#4e2a20')
 path('M-70 599L79 552H456L656 599Z','#a05f3b')
 glow(348,192,185,'#0b245c'+M.round(122*panic).toString(16).padStart(2,'0'))
 }else{
 box(270,0,270*(1-close),582,'#ffbe65')
 if(close<1){c.save();c.beginPath();c.rect(270,0,270*(1-close),660);c.clip()
 human('grandpa',411,642,1.48,.6,'point',t);end()}
 wood(534-264*close,0,26,582)
 if(close>.01)box(556-264*close,0,264*close,568,'#25223a')
 for(let j=0;j<3;j++){let u=ease(t,10+j*.1,.19);paper(65+j*75,120+330*(1-u),.13*S(j))}
 for(let j=0;j<2;j++){at(48+451*j,600,ease(t,9.96+.13*j,.22));path('M-32 0Q-9 -9 0 -35 Q8 -11 32 0Z','#ecf0fe');end()}
 human('teen',174,741,1.31,.93,'charm',t)
 glow(360,335,306,'#ffb954'+M.round(62*(1-close)).toString(16).padStart(2,'0'))
 }
 end()
}

function escape3(t){
 const sun=ease(t,22,.9),age=ease(t,24.98,.17),breaks=ease(t,25.18,.24)
 function dawn(v){
 box(0,0,540,960,grad(0,0,0,560,'#26405c','#89a7b0',sun>.5?'#fed7a0':'#ecd2b7','#96acab'))
 glow(375,292,245,'#ffcd8399');oval(375,292,32,32,'#fff2d6')
 for(let j=0;j<4;j++){
 let d='M-16 550'
 for(let x=-16;x<580;x+=13){let p=x+v*(.012+.015*j)+j*177;d+=' L'+x+' '+(319+38*j+43*S(p*.009)+27*S(p*.022)+5*C(p*.061))}
 path(d+'V555H-16Z',['#899bab','#617e91','#476677','#2e525a'][j])
 box(0,358+40*j,540,137,grad(0,358+40*j,0,499+40*j,'#d9e3de00','#d9e3de99'))
 }
 box(0,480,540,480,grad(0,480,0,880,'#8eabad','#365453','#152331'))
 for(let j=1;j<18;j++){
 let y=480+j*j*.95
 box(0,y,540,2+j*.47,'#385851')
 for(let r=0;r<22;r++){
 let x=((r*29-v*.0005*j*j)%630+630)%630-45
 line(x,y,x+3,y-1-j*.47,'#546b49',1+j*.1)
 line(x,y+3,x+14,y+3,'#f2dcaf66',1)}
 }
 for(let j=0;j<6;j++){
 let x=(j*220+v*.14)%1320-330
 box(x,436,112,51,'#506064');box(x+13,446,70,39,'#283c42')
 for(let a=0;a<7;a++)box(x+17+a*9,452,7,20,'#dcbb8666')
 path('M'+(x-14)+' 441l35 -34h69l36 34Z','#24333f')
 }
 for(let j=0;j<5;j++){
 let x=(j*363+v*.47)%1815-535
 line(x,540,x,193,'#273841',7);line(x-27,214,x+29,214,'#273841',6)
 for(let k of [-23,0,24])path('M'+(x+k)+' 204q180 80 363 0',null,1.8,'#293948')
 }
 woods(t,false);box(0,490,540,155,grad(0,490,0,645,'#bdd2d77a','#bdd2d700'))
 box(0,650,540,310,grad(0,650,0,920,'#465158','#132338'))
 for(let j=0;j<5;j++)box((v+j*272)%1360-270,770,173,8,'#dfd8be')
 box(0,879,540,8,'#a3afad')
 }
 function van(x,y,k){movingVan(x,y,k,t)}
 function statue(x,y,k){
 at(x,y,k);oval(0,0,143,20,'#111c2b75')
 let rock=grad(-85,0,76,0,'#263339','#657275','#adb1a3','#576462')
 box(-102,-69,204,69,rock);box(-113,-75,226,19,'#5a6661')
 oval(0,-139,74,98,rock,3,'#36454a')
 oval(0,-254,89,88,rock,3,'#36454a')
 for(let i of [-1,1]){
 oval(82*i,-237,12,24,'#667471')
 path('M'+(i*30-15)+' -247q15 11 30 0',null,5,'#28353a')
 oval(i*11,-124,10,28,rock,2,'#36404a')}
 oval(0,-273,6,6,'#c8b78f')
 path('M-70 -197Q0 -167 70 -197L51 -141L0 -157L-51 -141Z','#a6312f',3,'#672b34')
 for(let i=0;i<160;i++){
 let a=i*23.77,b=i<77?-332+Math.abs(43*S(a)):-66+i%9
 oval((i<77?58:94)*C(a),b,(4+i%7)*(1+age*.6),3+age*8,i%2?'#455632':'#748045')}
 if(breaks){c.save();c.beginPath();c.rect(-120,-346,240,347*breaks);c.clip()
 path('M-18 -345L5 -288L-19 -256L8 -221L-2 -200L32 -145L2 -79L26 -12',null,4+breaks*7,'#141923')
 path('M-19 -256l-28 -10 -30 19 M8 -221l25 -31 29 2',null,4,'#141923');c.restore()
 for(let j=0;j<14;j++){let u=t-25.29-j*.014;if(u>0)oval(240*u*C(j*13),-268+980*u*u-56*S(j),3+j%6,6,'#435458')}}
 end()}
 const inside=t>=16.91&&t<17.76||t>=20.24&&t<22||t>=23.62&&t<24.73
 let travel=t*986
 dawn(travel)
 if(inside){
 let safe=t>=23.62,cover=!safe?ease(t,20.76,.15):0
 box(0,0,540,180,grad(0,0,0,180,'#060a15','#3b4754','#070c14'));for(let j=0;j<6;j++)line(0,55+j*12,540,55+j*12,'#ffffff12',2);box(0,552,540,408,'#25313a')
 for(let x of [0,503])box(x,174,36,389,'#121d29')
 box(37,185,466,361,'#5a93b933')
 for(let x of [75,273,473])oval(x,600,119,144,grad(x-119,0,x+119,0,'#121926','#556779','#1d2536'),7,'#1c262e')
 let fright=safe?1-ease(t,23.72,.57):.9
 human('grandpa',27,838,1.51,.5,'normal',t)
 human('uncle',506,836,1.6,.6,'normal',t)
 human('teen',267,903+26*(1-fright),1.75,fright,cover>.5?'closed':'charm',t)
 if(cover){at(579-285*cover,497,1);cover3(t);end()}
 return}
 if(t<16.91){at(270,429,1.1,-.13);box(-470,-20,940,302,'#495966');box(-470,6,940,10,'#c3c1a5');box(-470,230,940,10,'#c3c1a5');end();van(547-381*(t-16),604,.72)}
 else if(t<19){van(290-34*(t-18),685,.98);woman(716-282*ease(t,17.81,.99),834,1.88,t)}
 else if(t<20.24){
 let u=ease(t,19,1)
 woman(284,1137+146*u,2.23,t);talons(t,true)
 box(0,0,540,900,'#203d553b')
 
 box(0,0,540,94,'#111824');box(0,694,540,266,'#14222f');box(0,685,540,11,'#536374')
 }else if(t<23.62){
 let d=620*ease(t,22,1.62)
 woman(412+Math.max(0,d-266),670,.96,t);van(460-d,743,.94)
 statue(-85+d,766,1.03)
 }else{
 box(0,0,540,960,'rgba(17,29,40,'+(.27+.45*age)+')')
 statue(270,798,1.84+.41*ease(t,24.73,.93))}
}


function room(t){
let adult=t>=25.66,mid=t>=12&&!adult,d=adult?t-30:t,p=mid?ease(t,14.56,.34):0
let k=adult?1+.12*ease(t,25.66,1.7)+1.02*ease(t,27.56,.89)+.29*ease(t,28.46,.92)+1.12*ease(t,29.72,.08):mid?1+.55*ease(t,12,2)+2.12*p+.42*ease(t,14.86,.57):4.45-2.47*ease(t,.06,.48)
at(270,480,k);c.translate(-270+-122*p+(d>=0&&d<.2?S(t*100)*4*(1-t*5):0),-480-235*p)
box(-600,-600,1700,2200,grad(0,0,0,940,'#060918','#243449','#070914'))
let cam=new PerspectiveCamera(55,540/960,.1,5000)
cam.position.set(25*S(t),280,740);cam.lookAt(0,210,0);cam.updateMatrixWorld()
function pt(x,z){let v=new Vector3(x,0,z).project(cam);return [270+270*v.x,480-480*v.y]}
for(let j=-6;j<=6;j++)for(let i=-3;i<=3;i++){
let x=i*230,z=j*114
path('M'+pt(x,z)+'L'+pt(x+230,z)+'L'+pt(x+230,z+114)+'L'+pt(x,z+114)+'Z',(i+j)%2?'#233446':'#1a283a',4)}
for(let i=0;i<6;i++)box(18+i*103,0,14,725,'#090e1d')
box(42,107,456,534,'#050713')
c.save();c.beginPath();c.rect(61,131,418,478);c.clip()
box(55,125,430,500,grad(0,130,0,609,'#111534','#689ac1','#15273a','#070f1a'))
glow(329,235,196,'#abdeffbd');oval(329,235,45,45,'#deffff')
for(let i=0;i<80;i++){
let x=i*137%500,y=345+48*S(i*9)+i
if(adult){c.save();c.globalAlpha=1-ease(t,28.9,.9);box(x,y,49,284,'#112035');for(let j=0;j<6;j++)box(x+7,y+13+j*24,8,12,j%3?'#315071':'#d59462');end()}
else oval(x,y,43,58,'#102639')}
oval(260,565,124,25,'#305571')
for(let i=0;i<7;i++)oval(120+i*41,541+i*11,17,5,'#698399')
for(let x of [130,390]){box(x,467,9,69,ink);box(x-9,474,27,25,'#ffcda0');path('M'+(x-23)+' 474l27 -21 27 21Z',ink);glow(x,486,56,'#fea45999')}
if(adult){at(0,0,1);c.globalAlpha=1-ease(t,28.52,.39)
for(let j=0;j<9;j++){
let x=25+j*58+13*S(t*.81),y=302+66*S(j*21)
box(x,y,55,345,grad(x,y,x+55,y,'#25344b','#0a1226'));box(x+11,y-8,19,8,'#142137')
line(x+15,y-45,x+15,y,'#142137',1.7);glow(x+15,y-45,5,'#ff4638ed')
for(let i=0;i<45;i++){let a=x+5+10*(i%5),b=y+10+15*Math.floor(i/5);box(a,b,6,9,S(127*i+17*j)>.5?'#edb789':'#3a5265')}
}end()}
if(adult||mid){let h=mid?ease(t,12,.95):ease(t,27,1.2)
c.save();c.globalAlpha=mid?1:1;let l=ease(t,28.32,.13)+.08*ease(t,28.46,.085)-.08*ease(t,28.55,.19);woman(325-55*l,1233-258*h+703*l-13*ease(t,29.68,.12),1.6+1.58*l,t);end()}
if(!mid&&!adult){
at(270+(d<0?Math.min(320,-d*134):58*(1-ease(t,0,.12))+22*ease(t,.24,.25)),480,1,-.39)
finger3(t);end()
if(!adult){c.save();c.globalAlpha=.59*ease(t,0,.14);human('teen',211,728,1.18,ease(t,.09,.18),'normal',t);end()}}
else if(mid){talons(t,false)
for(let i=0;i<12;i++)box(60+i*36,120,37,495,grad(60+i*36,0,96+i*36,0,'#687e9aa5','#a0bad488','#394260b9'))}
if(adult&&t>=28.31){c.save();c.globalAlpha=ease(t,28.32,.13)*(1-ease(t,29.23,.38));talons(t,true);shatter(t);end()}storm(t);for(let i=0;i<283;i++){
let x=62+i*167%415,y=135+(i*73+(30+d)%30*(i%5===0?15:0))%473
oval(x,y,1+i%3*.45,2+i%4,'#121e395d');line(x-1,y,x,y+1,'#e1faff9c',.9)}
end()
for(let x of [55,470])box(x,108,14,517,'#101426')
box(23,609,495,27,grad(0,609,0,636,'#63789b','#15182b','#050612'))
glow(286,425,330,'#6dacfc24')
if(mid){
oval(392,824,278,67,'#566380',7)
let q=ease(t,14,.24)-.11*ease(t,14.24,.2)
human('teen',103-114*q,762,1.39,1-.65*ease(t,12.3,.7)+.65*q,'reach',t)
if(p>.6){c.globalAlpha=(p-.6)*2.5;box(-100,300,900,550,'#110311cb')}
let a=ease(t,14.86,.55)
at(272,0,1);oval(120,736,62,10,'#090819')
for(let i=0;i<1300;i++){let u=(i%31+.48*C(i*4))/31
oval(120+(S(i*333))*48*u+5*S(13*i)*a,684+49*u+3*C(i)+7*a*u,2,2,u<a?'#0a0714':i%5?'#effaff':'#aac2d2')}
glow(122,700,105,'#ff15153a');end()}
else if(adult)human('adult',244-370*ease(t,26.85,1.65),916,2.19,ease(t,26.28,.54),'phone',t)
else if(t>.9)human('teen',-145+249*ease(t,1,1),986,1.83,1,'normal',t)
end()}
function frame(t,check){
if(check)return
c.save();box(0,0,540,960,ink)
if(t>=28.45){let u=t<29.8?t-28.45:t-29.8;at(270+18*S(u*98)*Math.exp(-14*u),480+11*C(u*74)*Math.exp(-14*u),1+.085*Math.exp(-12*u));c.translate(-270,-480)}

if(t<2.46)drawWheel(t);else if(t>=15.48&&t<16){let z=1+.22*ease(t,15.48,.52);box(0,0,540,960,grad(0,0,500,850,"#132742","#430e19"));glow(425,355,353,"#ad001e99");human("teen",258,459+223*3.45*z,3.45*z,1,"normal",t)}else if(t<3||t>=25.66||t>=12&&t<16)room(t<3?t-2.46:t)
else if(t<12)farm3(t)
else escape3(t)
if(t>=28.45)end();end();rupture(t)
if(t>28.29&&t<29.1||t>14&&t<14.75){let u=t>28?t-28.29:t-14;glow(466,443,480,"#ca091c66");box(0,0,540,960,"rgba(152,0,18,"+(.34*Math.exp(-8*u))+")")}
if(t>3&&t<12){for(let j=0;j<49;j++)glow((j*177+12*t+7*S(t+j))%540,(j*113+8*t)%960,2+j%3,"#ffcf8356")}let v=c.createRadialGradient(270,455,144,270,455,589);v.addColorStop(0,'#05051900');v.addColorStop(1,'#030411b5');box(0,0,540,960,v)
}

async function main(){
 document.fonts.add(await new FontFace('Archivo','url('+font+')').load())
 const list=window.list||Array.from({length:1800},(_,i)=>i)
 if(window.list){canvas.width=360;canvas.height=640}
 c.scale(canvas.width/540,canvas.width/540);c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<1800;i++)frame(i/60,true)
 for(let i=0;i<list.length;i+=8){
 let batch=[]
 for(let f of list.slice(i,i+8)){
 frame(f/60,false)
 batch.push(new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.944)))}
 await fetch('frame',{method:'POST',body:new Blob(await Promise.all(batch))})}
}
main()


