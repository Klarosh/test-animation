import * as T from 'three';
import {buildRoblox,poseRoblox} from '../../engine/chars/roblox';
import {frames,story} from './timing.json';
import font from '@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2';
const proof=window.list, W=proof?360:720,H=W*16/9;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const g=canvas.getContext('2d');g.scale(W/540,W/540);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,9/16,.04,75);
const key=new T.DirectionalLight(0xfff1d9,2.24);key.position.set(-3,6,4);key.castShadow=true;key.shadow.mapSize.set(512,512);key.shadow.normalBias=.009;
const rim=new T.DirectionalLight(0xffbc8b,2.4);rim.position.set(2,3,-4);
const fill=new T.HemisphereLight(0xeef7ff,0xffd3bb,1.54), root=new T.Group();
scene.add(root,key,rim,fill);scene.background=new T.Color('#72cafa');scene.fog=new T.Fog('#bae5ff',8,30);
const cache=new Map(),actors=new Map(),geo=new Map(),meshPool=[];let mi=0;
const white='#fff5cb',red='#d4303d',blue='#186ca3',teal='#089d93',gold='#ffbc24',ink='#142038',mint='#45ffad',pink='#ff5068';
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)),sin=Math.sin,cos=Math.cos,pi=Math.PI;
function obj(x,y,z,w,h,d,c,kind='box',rot=0,ry=0){
 const tag=typeof c==='string'?c:c.uuid;
 if(!cache.has(tag))cache.set(tag,typeof c==='string'?new T.MeshStandardMaterial({color:c,roughness:.74}):c);
 if(!geo.has(kind))geo.set(kind,kind==='box'?new T.BoxGeometry():kind==='ball'?new T.SphereGeometry(.5,18,14):kind==='ring'?new T.TorusGeometry(.5,.018,8,72):new T.CylinderGeometry(.5,.5,1,28));
 let o=meshPool[mi]??(meshPool[mi]=new T.Mesh());mi++;o.geometry=geo.get(kind);o.material=cache.get(tag);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rot,ry,0);o.receiveShadow=true;o.castShadow=kind!=='ring'&&h<3&&w<5;root.add(o);return o;
}
const ball=(x,y,z,w,h,d,c)=>obj(x,y,z,w,h,d,c,'ball'),tube=(x,y,z,w,h,c)=>obj(x,y,z,w,h,w,c,'tube');
function sign(txt,x,y,z,w,h,bg=red,fg=white){
 const tag=txt+bg+fg;
 if(!cache.has(tag)){
 const a=document.createElement('canvas');a.width=768;a.height=Math.round(768*h/w);const c=a.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,768,a.height);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font=a.height*.69+'px Archivo';c.fillText(txt,384,a.height*.54,728);
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;cache.set(tag,new T.MeshBasicMaterial({map}))}
 return obj(x,y,z,w,h,.018,cache.get(tag));
}
function point(x,y,z,dist,az=0,el=0){
 cam.position.set(x+sin(az)*dist*cos(el),y+dist*sin(el),z+cos(az)*dist*cos(el));cam.lookAt(x,y,z);cam.updateMatrixWorld()
}
function paint(txt,x,y,size,col='white',max=495,edge=7){
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=edge;g.strokeStyle='#121128';g.font=size+'px Archivo';if(edge)g.strokeText(txt,x,y+2,max);g.fillStyle=col;g.fillText(txt,x,y,max)
}
function panel(x,y,w,h,bg,br=20){g.fillStyle=bg;g.beginPath();g.roundRect(x,y,w,h,br);g.fill()}
function badge(txt,col,y=115,scale=1){
 const w=Math.min(482,Math.max(178,txt.length*31+64));g.save();g.translate(270,y);g.scale(scale,scale);panel(-w/2,-48,w,103,col,25);panel(-w/2+5,-43,w-10,92,ink,22);paint(txt,0,3,51,col,w-28,0);g.restore()
}
function food(x,y,z){
 tube(x,y,z,.68,.045,'#fffaf4');for(let i=-2;i<3;i++)obj(x+i*.095,y+.06,z,.077,.37,.077,i%2?'#d97522':'#ffb644','tube',pi/2,.07*i)
}
function frame(f){
 const t=f/30,j=story.findLastIndex(q=>q.start<=t+.0001),q=story[j],id=q.id,s=t-q.start,u=cl(s/((story[j+1]?.start??frames/30)-q.start)),e=ease(u),lip=q.lip[Math.round(s*30)]||0;
 const is=(...args)=>args.includes(id),wave=sin(t*5),pop=1+.19*Math.exp(-s*9)*sin(22*s);
 root.clear();mi=0;
 function actor(who,x,z,expr='smile',ry=0,opt={},y=0){
 const k=who+expr;
 if(!actors.has(k))actors.set(k,buildRoblox(who,expr));const rig=actors.get(k);
 poseRoblox(rig,{who,t,p:[x,y,z],expr,ry,blink:true,nod:wave*.04,tilt:.035*sin(4*t),look:.08*sin(3*t),...opt});
 rig.root.position.set(x,y,z);rig.root.rotation.set(0,ry,0);root.add(rig.root);return rig.root
 }
const pulse=sin(pi*u),mouth={talk:lip,tilt:.08*wave,nod:.08*sin(t*11)+.1*lip},road=is('ride','stop','wait','far'),ad=is('ad','foodad'),kitchen=is('rice','two','yes'),end=j>=16
const yell=is('pre','yes','stop','no'),alert=is('two','wait','sys','dodge','door')
function slipper(x,y,z,a,size=1){
 let group=new T.Group();root.add(group)
 let begin=mi
 ball(0,0,0,.32,.66,.082,red);ball(0,.01,.03,.29,.62,.065,gold)
 for(let k of [-1,1])obj(k*.06,.065,.088,.043,.25,.042,red).rotation.z=k*.56
 for(let m=begin;m<mi;m++)group.add(meshPool[m])
 group.position.set(x,y,z);group.rotation.z=a;group.scale.setScalar(size)
}
function meal(x,y,z){
 tube(x,y,z,.69,.05,white);ball(x-.09,y+.062,z,.37,.17,.35,'#fffaf4')
 for(let l=0;l<2;l++)obj(x+.12+l*.075,y+.08,z,.082,.32,.082,'#db3526','tube',pi/2,.12)
 ball(x-.08,y+.135,z,.26,.045,.24,white);ball(x-.08,y+.166,z,.108,.056,.1,gold)
}
if(road){
 obj(0,-.12,0,16,.2,42,'#525a70')
 for(let k=-2;k<5;k++){
 let z=-k*4+((t*7)%4)-6
 obj(0,0,z,.11,.01,2,white)
 for(let side of [-1,1]){
 let x=side*3.4
 obj(x,1.5,z,2.4,3,3.9,[teal,'#ed8f67',blue,gold][(k+4)%4])
 for(let a of [-1,0,1])obj(x-side*1.22,1.9,z+a,.09,1,.69,ink)
 tube(side*2,1,z, .1,2,'#744833');ball(side*2,2.4,z,1.1,1.4,1.1,'#32ae57')
 }}
 let h=.032*sin(t*15)
 for(let side of [-1,1]){
 obj(side*.93,1.12+h,-.22,.09,1.97,.1,'#b5d6ed')
 obj(side*.88,.58+h,-.16,.3,.76,2,teal)
 obj(side*.88,.92+h,-.16,.31,.13,2,red)
 obj(side*.92,1.1+h,-.15,.08,.09,2,gold)
 }
 obj(0,.12+h,0,2,.19,2,'#b8bed3');obj(0,2.13+h,0,2.15,.23,2.3,red)
 sign(is('far')?'BULACAN':'CUBAO   •   QUIAPO',0,2.1+h,1.17,1.91,.265,gold,ink)
 actor('kid',0,0,is('ride')?'smile':is('stop')?'wow':'worried',.14*wave,{...mouth,wave:is('stop')?1:.1,lean:.09*pulse},.21+h)
 point(0,1.31+h,0,is('far')?7.7-1.1*e:is('stop')?2.58:4.65-.43*e,.13*wave,.025)
}else if(ad){
 scene.background=new T.Color(is('ad')?'#27c4b3':'#ff8554')
 actor('mom',0,0,'grin',.26*wave,{...mouth,wave:.8})
 if(is('foodad'))meal(0,.92,.57)
 else for(let l of [-1,1]){
 let y=1.15+.14*sin(t*9+l)
 obj(l*.53,y,.37,.48,.07,.07,ink)
 for(let a of [-1,1])obj(l*.53+.158*a,y,.37,.115,.25,.25,pink,'tube',0,0).rotation.z=pi/2
 }
 point(0,1.31,0,4.7-.49*e,0,.05)
}else{
 obj(0,-.06,0,16,.12,18,'#efbd88')
 obj(0,2,-2.5,14,4,.22,'#ffbd7d')
 obj(0,.43,-2.34,14,.85,.13,teal)
 for(let x of [-2.15,2.15]){
 obj(x,1.77,-2.27,1.7,1.45,.12,'#7ad5ff')
 for(let k of [-1,1])obj(x+k*.79,1.76,-2.13,.38,1.74,.24,red)
 obj(x,1.77,-2.11,.07,1.54,.07,white);obj(x,1.76,-2.11,1.6,.07,.07,white)
 tube(x,.32,-1.71,.46,.64,'#b95031')
 for(let a=-1;a<=1;a++)ball(x+.16*a,.88,-1.71,.24,.81,.26,'#258f52').rotation.z=-a*.45
 }
 if(j<=4){
 obj(0,1.19,-2.18,1.69,2.38,.19,'#903e28')
 obj(0,1.14,-2.04,1.48,2.28,.12,teal)
 sign('C R',0,1.92,-1.94,.85,.38,blue);ball(.56,1,-1.9,.14,.14,.13,gold)
 }else{
 sign(kitchen?'KAIN TAYO!':'BAHAY NAMIN',0,2.12,-2.25,2.26,.39,teal)
 }
 if(is('run','door')){
 let z=is('run')?2.85-4*u:-1.15
 actor('kid',-.31,z,'worried',pi-.24,{walk:is('run')?u*7:0,run:is('run')?1:0,hands:is('door')?{r:[-.43,1,.49]}:undefined})
 point(0,1.22,z-.4,is('run')?4.95-1.36*e:3.68-.31*e,.26-.22*e,.09)
 }else if(is('mama','home')){
 actor('mom',.32,-.41,'angry',-.27,{talk:is('mama')?lip:0,lean:.16*pulse,tilt:.12*wave,hands:{r:[-.51,1.37,.29]}})
 slipper(-.25,1.57+.09*wave,-.01,.48+.24*wave)
 if(is('home'))actor('kid',-.47,.4,'worried',2.58,{nod:.14*wave})
 point(.05,1.32,0,is('home')?5.6-.91*e:3.78-.7*e,-.08,-.06)
 }else{
 let x=is('sys','dodge','no')?-.08:0
 let expr=yell?'angry':alert?'worried':is('free','rice')?'grin':is('hook','no')?'wow':'smile'
 let hand= .82+.35*ease(s*1.25)
 let opt:any={...mouth,lean:yell?.16*pulse:.05*wave,look:.18*wave,arms:{abd:.22+(yell||is('free')?1.87:.49)*pulse,flex:.29+.5*pulse,elbow:.36}}
 if(kitchen&&!yell){
 obj(0,.67,.85,3,.11,.94,'#934534');meal(0,.74,.76)
 if(is('two'))hand=1.17
 opt.hands={r:[-.34,hand,.37]};obj(-.24,hand,.42,.38,.026,.038,'#b8cadc');ball(-.072,hand,.42,.15,.047,.116,'#9caecc');ball(-.07,hand+.05,.42,.125,.08,.11,white)
 }
 if(is('price','pay')){opt.hands={l:[.3,.96,.33]};obj(.27,1.06,.42,.27,.46,.051,ink);sign('PAY',.27,1.07,.452,.22,.14,mint,ink)}
 if(is('free'))opt.arms={abd:2.32,flex:.24}
 if(is('sys','dodge')){opt.walk=t*4;opt.run=1}
 actor('kid',x,0,expr,.12*wave,opt,is('free')?.38*Math.abs(sin(pi*u*2)):0)
 if(end)slipper(.46-.4*e,1.7-.41*e,is('no')?.3+1.1*e:-.56,12*t,is('no')?1+e:.94)
 let d=yell?2.5-.44*e:kitchen?3.53-.29*e:is('free')?5.4:is('hook')?3.7-1.17*e:3.56-.45*e
 point(0,kitchen&&!yell?1.12:1.28,0,d,.19-.37*e,kitchen?.14:.02)
 }
}
r.render(scene,cam);g.drawImage(r.domElement,0,0,540,960)
scene.background=new T.Color('#72cafa')
function adbar(label,seconds,y=610){
panel(31,y,478,79,ink,14);paint(label,196,y+35,26,white,286,0);panel(352,y+10,141,48,gold,8);paint(seconds+'s',422,y+36,30,ink,125,0);panel(42,y+65,453,6,'#596276',3);panel(42,y+65,453*(1-seconds/31),6,gold,3)
}
if(is('hook')){badge(u<.46?'BUHAY PINOY':'MAY ADS?!',gold,145,pop);if(u>.46)adbar('SKIP AD IN',30-Math.floor(s-2))}
if(is('door')&&u>.51)adbar('BUKSAN ANG CR',30,460)
if(ad){badge(is('ad')?'7 DAYS LANG!':'GUTOM KA?',gold,168,pop);adbar('ADVERTISEMENT',30-Math.floor(s))}
if(is('two'))adbar('AD 1 OF 2',30-Math.floor(s))
if(is('wait'))adbar('PARA PO!',Math.ceil(30*(1-u)))
if(is('far')&&u>.34)badge('LAGPAS NA!',gold,164)
if(is('price','pay','free')){badge(is('price')?'P199 / MONTH':is('free')?'AD-FREE!':'LIFE PREMIUM',mint,155,pop)}
if(is('sys','dodge','no')){
badge(is('sys')?'TRIAL EXPIRED':'DODGE?',pink,155,pop)
adbar('DODGE TSINELAS',30-Math.floor(t-story[18].start))
}
if(q.words.length&&s<q.dur+.15){
let n=Math.max(0,q.words.findLastIndex(a=>a[1]<=s+.025)),k=n-n%2
let text=q.words.slice(k,k+2).map(a=>a[0]).join(' ').replace('C R','CR')
if(is('door')&&n>=2)text='ng CR'
if(is('no'))text='AYOKO NAAA!'
if(is('yes'))text='MALAMANG!'
if(is('stop'))text='PARA!'
paint(text,260,753,yell?60:46,yell?gold:'white',451,10)
}
if(is('no')&&s>=q.dur+.07)panel(0,0,540,960,'black',0)
}


async function render(){
 const face=new FontFace('Archivo','url('+font+')');await face.load();document.fonts.add(face);
 let pending=Promise.resolve();for(const f of proof||Array.from({length:frames},(_,k)=>k)){
 frame(f);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));await pending;pending=fetch('frame',{method:'POST',body:blob})
 }}
render()



