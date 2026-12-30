import * as T from 'three';
import {buildRoblox,poseRoblox} from '../../engine/chars/roblox';
import {frames,story} from './timing.json';
import font from '@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2';
const proof=window.list, W=proof?432:1080,H=W*16/9;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const g=canvas.getContext('2d');g.scale(W/540,W/540);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,9/16,.04,75);
const key=new T.DirectionalLight(0xfff1d9,2.24);key.position.set(-3,6,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.009;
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
 cam.fov=36;cam.updateProjectionMatrix();root.clear();mi=0;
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
 const ext=is('ride')&&u<.56||is('far')&&u>.51
 const chrome='#c3dcea',ruby='#c52536',navy='#18335b',h=.64+.017*sin(19*t)
 obj(0,-.11,0,26,.2,60,'#454963')
 for(let i=-5;i<=5;i++){
 let z=i*5-(t*8)%5
 obj(-2,0,z,.12,.012,2,white)
 for(let a of [-1,1]){
 let x=a*5.8
 obj(x,2,z,3.6,5,4.95,[teal,'#f7916b',blue,gold][(i+8)%4])
 obj(x-a*1.9,2.34,z,.62,.14,4.9,red)
 for(let k of [-1,0,1])obj(x-a*1.83,1.32,z+k*1.4,.08,1.62,1.13,navy)
 obj(a*4,.03,z,1.42,.19,5,chrome)
 tube(a*3.5,1.6,z,.1,3.2,'#834132');ball(a*3.5,3.2,z,1.56,1.88,1.6,'#53b954')
 }}
 obj(0,h-.13,0,2.44,.23,5.6,navy)
 obj(0,h+1.8,-.1,2.61,.15,5.76,ruby)
 obj(0,h+1.71,-.1,2.58,.055,5.77,chrome)
 for(let a of [-1,1]){
 obj(a*1.2,h+.29,0,.09,.89,5.6,teal)
 for(let y of [.09,.55,.71,1.6])obj(a*1.25,h+y,0,.06,.055,5.65,y==.55?gold:chrome)
 obj(a*.97,h+.19,-.68,.42,.13,4, ruby)
 obj(a*1.12,h+.46,-.68,.09,.38,4,ruby)
 for(let z of [-2.74,-1.61,-.53,.53,1.58,2.75])tube(a*1.2,h+1.18,z,.077,1.02,chrome)
 obj(a*.63,h+1.58,-.63,.045,.045,4.3,chrome)
 for(let z of [-2,-1,0,1])obj(a*.63,h+1.47,z,.17,.21,.17,gold,'ring').rotation.y=1.57
 for(let z of [-1.9,2.82]){
 for(let [x,d,c] of [[1.17,.95,ink],[1.345,.64,chrome],[1.37,.4,ruby],[1.4,.24,gold]]){
 let tire=obj(a*Number(x),.48,z,Number(d),x===1.17?.32:.05,Number(d),c,'tube');tire.rotation.z=pi/2}
 obj(a*1.16,h+.42,z,.57,.13,1.45,gold)
 }}
 for(let z of [-2,-.5,1])obj(0,h+1.67,z,.14,.03,.78,'#fffbe0')
 const far=is('far'),stop=is('stop')
 for(const [who,side,z] of [['kid',-1,0],['maya',-1,1.05],['sam',-1,-1.06],['nina',1,-1.6],['leo',1,1.04],['dad',1,-.42]] as const){
 let main=who==='kid',turn=main?(stop?-.47:far?-.52:-.18):-.55*side*Math.sign(z)*ease((t-story[10].start)*3)
 actor(who,side*.94,z,main?(stop||far?'wow':is('wait')?'worried':'smile'):far?'grin':'smile',-side*pi/2,{sit:1,sitFix:true,look:turn+.09*wave,tilt:.067*sin(t*6+z),nod:.05*sin(12*t+z)+(main?.13*lip:0),talk:main?lip:0,lean:main?.13*pulse:.03,hands:main&&stop?{r:[-.44,1.29+.13*pulse,.29]}:undefined,wave:main&&stop?Math.min(1,6*u):0,waveT:t*2},h+(who==='leo'?.08:0))
 }
 if(ext){
 actor('ollie',-.5,2.12,'smile',0,{sit:1},h+.19)
 obj(0,h+.33,2.92,2.05,.69,1.72,teal)
 obj(0,h+.69,3.16,1.78,.12,1.3,ruby)
 obj(0,h+1.68,2.89,2.6,.28,.29,navy)
 sign('CUBAO  •  QUIAPO',0,h+1.68,3.05,2.47,.24,gold,ink)
 obj(0,h+1.15,2.76,.06,.85,.06,chrome)
 obj(0,h+.27,3.81,1.06,.81,.13,chrome)
 for(let i=-4;i<=4;i++)obj(i*.105,h+.26,3.887,.058,.66,.035,ink)
 for(let a of [-1,1]){
 obj(a*1.37,h+1.12,2.68,.27,.37,.12,navy)
 obj(a*1.24,h+.97,2.67,.38,.04,.05,chrome)
 for(let x of [.71,1.05]){
 ball(a*x,h+.29,3.79,.36,.36,.18,chrome);ball(a*x,h+.29,3.87,.26,.26,.1,'#ffffbc')}
 obj(a*.48,h+1.02,2.79,.63,.034,.034,ink).rotation.z=.31
 }
 obj(0,h-.21,3.93,2.72,.2,.24,chrome)
 sign('KKP  199',0,h-.19,4.07,.79,.22,gold,ink)
 if(far){sign('BULACAN',0,3.62,-.5,2.85,.56,'#09794d');for(let a of [-1,1])tube(a*1.37,1.7,-.5,.12,3.4,chrome)}
 point(0,far?1.83:1.38,2.35,far?9.4+1.7*e:11-3.1*e,.16-.14*(far?1-e:e),.09-.14*e)
 }else{
 if(is('ride')||is('wait')&&u<.43){
 cam.fov=78;cam.updateProjectionMatrix()
 cam.position.set(.15*wave,h+1.13,-4.26+1.23*(is('ride')?(u-.56)/.44:u/.43))
 cam.lookAt(-.05,h+.78,.1)
 actor('ollie',-.5,2.12,'smile',0,{sit:1},h+.19)
 obj(0,h+.54,2.02,2.4,1,.18,teal)
 sign('BARYA LANG PO',0,h+1.5,1.9,1.43,.19,gold,ink)
 }else{
 cam.fov=stop?65:76;cam.updateProjectionMatrix()
 cam.position.set(.47,.94+h+.13*wave,stop?.84-.56*e:is('wait')?-.8+1.31*e:.95-.33*e)
 cam.lookAt(-.89,h+(stop?.91:.69),.02);cam.rotateZ(.033*wave)}
 }

}else if(ad){
 scene.background=new T.Color(is('ad')?'#27c4b3':'#ff8554')
 actor('mom',0,0,'grin',.26*wave,{...mouth,wave:.8,waveT:t*1.6,lean:.1*wave})
 if(is('foodad'))meal(0,.92,.57)
 else for(let l of [-1,1]){
 let y=1.15+.14*sin(t*9+l)
 obj(l*.53,y,.37,.48,.07,.07,ink)
 for(let a of [-1,1])obj(l*.53+.158*a,y,.37,.115,.25,.25,pink,'tube',0,0).rotation.z=pi/2
 }
 point(0,1.31,0,4.28-.98*e,.33-.56*e,.18-.28*e)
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
 
 for(let i=-5;i<6;i++){obj(i*.68,.002,0,.009,.004,12,'#d19b69');obj(0,.002,i*.68,10,.004,.009,'#d19b69')}
 obj(0,.88,-2.24,12,.08,.1,white)
 if(j<=4){
 for(let y of [.55,1.34]){obj(0,y,-1.976,1.22,.63,.022,'#076e70');obj(0,y,-1.96,1.14,.55,.021,teal)}
 
 obj(0,1.19,-2.18,1.69,2.38,.19,'#903e28')
 obj(0,1.14,-2.04,1.48,2.28,.12,teal)
 sign('C R',0,1.92,-1.94,.85,.38,blue);ball(.56,1,-1.9,.14,.14,.13,gold)
 }else{
 
 for(let a of [-1,1]){
 obj(a*.89,1.79,-2.28,.68,.86,.055,'#984834')
 obj(a*.89,1.79,-2.24,.57,.75,.04,white)
 obj(a*.89,1.79,-2.21,.5,.67,.01,'#60dada')
 ball(a*.9,1.88,-2.18,.34,.34,.03,gold)
 ball(a*.84,1.56,-2.16,.45,.19,.03,teal)
 }
 obj(0,.43,-1.84,2.65,.74,.68,'#9f4e33')
 obj(0,.83,-1.84,2.8,.1,.76,'#f7c582')
 for(let k=-1;k<=1;k++){obj(k*.86,.45,-1.47,.78,.59,.04,'#ce7344');ball(k*.86,.63,-1.42,.09,.09,.075,gold)}
 tube(.87,1,-1.8,.28,.31,blue)
 for(let i=-2;i<=2;i++)ball(.87+.09*i,1.28,-1.8,.13,.44,.13,'#389752').rotation.z=-i*.42
 tube(-.85,.94,-1.8,.47,.13,white)
 for(let i=-1;i<=1;i++)ball(-.85+.13*i,1.05,-1.8,.19,.19,.19,i?red:gold)
 
 }
 if(is('hook')){
 let punch=ease((s-.42)*5)
 actor('kid',0,0,punch>.45?'angry':'wow',.09*wave,{...mouth,lean:.13*punch,tilt:.09*sin(10*t),arms:{abd:.15+1.18*punch,flex:.43,elbow:.68}})
 point(0,1.29,0,3.63-.97*punch-.18*u,.13-.22*u,.09-.15*punch)
 cam.rotateZ(.055*sin(34*s)*Math.exp(-6*Math.abs(s-.55)))
 }else if(is('question')){
 actor('kid',0,0,u<.6?'grin':'wow',.09*wave,{...mouth,look:.13*wave,tilt:.12*wave,arms:{abd:.64+.28*wave,flex:.51,elbow:.9}})
 slipper(.53,1.48+.04*wave,0,-.48+.13*wave,.67)
 point(.065,1.18,0,4.42-.34*e,-.11+.2*e,.02)
 }else if(is('run','door')){
 let z=is('run')?2.85-4*u:-1.15
 actor('kid',-.31,z,'worried',pi-.24,{walk:is('run')?u*7:0,run:is('run')?1:0,hands:is('door')?{r:[-.43,1,.49]}:undefined})
 point(0,1.22,z-.4,is('run')?4.66-1.27*e:3.68-.46*e,.38-.43*e,.19-.31*e)
 }else if(is('mama','home')){
 actor('mom',.32,-.41,'angry',-.27,{talk:is('mama')?lip:0,lean:.16*pulse,tilt:.12*wave,hands:{r:[-.51,1.37,.29]}})
 slipper(-.25,1.57+.09*wave,-.01,.48+.24*wave)
 if(is('home'))actor('kid',-.47,.4,'worried',2.58,{nod:.14*wave})
 point(.05,1.32,0,is('home')?5.6-.91*e:3.78-.7*e,-.28+.46*e,-.16+.18*e)
 }else{
 let x=is('sys','dodge','no')?-.08:0
 let expr=is('no')?'wow':is('yes')&&u>.36?'grin':yell?'angry':alert?'worried':is('free','rice')?'grin':is('hook','no')?'wow':'smile'
 let hand= .82+.35*ease(s*1.25)
 let opt:any={...mouth,tilt:.12*wave+.07*sin(10*t),nod:.11*lip+.08*sin(8*t),lean:yell?.19*pulse:.08*wave,look:.18*wave,arms:{abd:.22+(yell||is('free')?1.87:.49)*pulse,flex:.29+.5*pulse,elbow:.36}}
 if(kitchen&&!yell){
 obj(0,.67,.85,3,.11,.94,'#934534');meal(0,.74,.76)
 if(is('two'))hand=1.17-.2*e+.03*sin(25*t)
 opt.hands={r:[-.34,hand,.37]};obj(-.24,hand,.42,.38,.026,.038,'#b8cadc');ball(-.072,hand,.42,.15,.047,.116,'#9caecc');ball(-.07,hand+.05,.42,.125,.08,.11,white)
 }
 if(is('price','pay')){opt.hands={l:[.3,.96,.33]};obj(.27,1.06,.42,.27,.46,.051,ink);sign('PAY',.27,1.07,.452,.22,.14,mint,ink)}
 if(is('yes'))opt.hands={r:[-.35,.93+.17*wave,.39]};if(is('free'))opt.arms={abd:2.32,flex:.24}
 if(is('sys','dodge')){opt.walk=t*4;opt.run=1}
 actor('kid',x,0,expr,.12*wave,opt,is('free')?.38*Math.abs(sin(pi*u*2)):0)
 if(end)slipper(.46-.4*e,1.7-.41*e,is('no')?.3+1.1*e:-.56,12*t,is('no')?1+e:.94)
 let d=yell?2.92-.57*e:kitchen?3.53-.29*e:is('free')?5.4:is('hook')?3.7-1.17*e:3.9-.75*e
 point(0,kitchen&&!yell?1.12:1.28,0,d+(yell?.38*Math.exp(-9*s):0),(j%2?1:-1)*(.31-.56*e),kitchen?.22-.18*e:.15-.26*e)
 }
}

 if(!road)cam.rotateZ((yell?.067:.02)*sin(5*t)*pulse)
 if(ad){
 for(let k=0;k<18;k++){let a=k*pi/9+t*.35;obj(3*cos(a),1+3*sin(a),-2,.31,5,.04,is('ad')?'#55dfc7':'#ffaa53').rotation.z=a-pi/2}
 }
 r.render(scene,cam);g.drawImage(r.domElement,0,0,540,960)

 const shade=g.createRadialGradient(270,415,170,270,415,645);shade.addColorStop(0,'#22113700');shade.addColorStop(1,'#1d103656');g.fillStyle=shade;g.fillRect(0,0,540,960)
 scene.background=new T.Color('#72cafa')
 function adbar(label,seconds,y=610){
panel(31,y,478,79,ink,14);paint(label,196,y+35,26,white,286,0);panel(352,y+10,141,48,gold,8);paint(seconds+'s',422,y+36,30,ink,125,0);panel(42,y+65,453,6,'#596276',3);panel(42,y+65,453*(1-seconds/31),6,gold,3)
}
if(is('hook')){
 badge('CR LOCKED',pink,128,pop)
 adbar('MANOOD NG AD',30-Math.floor(s),590)
}
if(is('question')){
 panel(30,78,480,112,ink,22)
 paint('ALIN ANG MAS',270,112,33,white,428,0)
 paint('MABILIS?',270,158,48,gold,432,0)
 for(let i=0;i<2;i++){
 let y=581+i*78,hot=i?u>.56&&u<.87:u>.28&&u<.56
 panel(42,y,443,68,hot?gold:ink,17)
 paint(i?'B   TSINELAS NI MAMA':'A   SKIP AD',264,y+35,34,hot?ink:white,402,0)
 }
 paint('A o B? Comment mo!',265,780,43,white,425,8)
}
if(is('door')&&u>.51)adbar('BUKSAN ANG CR',30,460)
if(ad){badge(is('ad')?'7 DAYS LANG!':'GUTOM KA?',gold,168,pop);adbar('ADVERTISEMENT',30-Math.floor(s))}
if(is('two'))adbar('AD 1 OF 2',30-Math.floor(s))
if(is('wait')&&u>.43)adbar('PARA PO!',Math.ceil(30*(1-u)/.57))
if(is('far')&&u>.53)badge('LAGPAS NA!',gold,109)
if(is('price','pay','free')){badge(is('price')?'P199 / MONTH':is('free')?'AD-FREE!':'LIFE PREMIUM',mint,155,pop)}
if(is('sys','dodge','no')){
badge(is('sys')?'CANCELLED':'IWASAN?',pink,155,pop)
adbar('IWAS TSINELAS',30-Math.floor(t-story[18].start))
}
if(!is('question')&&q.words.length&&s<q.dur+.15){
let n=Math.max(0,q.words.findLastIndex(a=>a[1]<=s+.025)),k=n-n%2
let text=q.words.slice(k,k+2).map(a=>a[0]).join(' ').replace('C R','CR')
if(is('hook'))text=n<2?'PATI PAGTAE,':'MAY ADS?!'
if(is('pre'))text=n<2?'Pitong araw?!':n<5?"Buksan mo 'to,":'DALAWANG KILO AGAD!'
if(is('mama'))text=n<1?'ABA!':n<3?'PERA KO,':'PREMIUM KA?!'
if(is('no'))text=n<1?'MA!':'PA-SKIP NAMAN!'

if(is('stop'))text=n<1?'MANONG!':'PARA PO!'
paint(text,260,753,yell?60:46,yell?gold:'white',451,10)
}
if(is('no')&&s>=q.dur+.07)panel(0,0,540,960,'rgba(255,206,56,'+cl((1-u)*4)+')',0)
}


async function render(){
 const face=new FontFace('Archivo','url('+font+')');await face.load();document.fonts.add(face);
 let pending=Promise.resolve();for(const f of proof||Array.from({length:frames},(_,k)=>k)){
 frame(f);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));await pending;pending=fetch('frame',{method:'POST',body:blob})
 }}
render()





