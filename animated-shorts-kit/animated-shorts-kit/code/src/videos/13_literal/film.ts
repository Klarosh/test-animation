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
const chrome='#d1e2f2',snow=new T.MeshStandardMaterial({color:'#ffffff'});function frame(f){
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
const a=s-q.dur+.025, fx=q.fx&&a>=0,changed=fx&&a>.296
const school=j>=8&&j<=16,space=j>=26&&j<=30||is('fly')&&changed
const jump=Math.abs(sin(8*t)),w=sin(7*t),zoom=.5*e+.28*ease(4*s)
scene.background=new T.Color(space?'#110d37':'#7ed6ff')
scene.fog=null
key.intensity=space?1.68:2.24
rim.color.set(space?'#6fffff':'#ffba8b')
function toon(name,x,z,face,speaks,turn=0,y=0,opts={}){
 let b=actor(name,x,z,face,turn,{talk:speaks?lip:0,lean:.06*w,tilt:.09*wave,nod:.067*sin(9*t)+(speaks?.13*lip:0),arms:{abd:.27+(speaks?.61:.09)*pulse,flex:.24+.2*wave,elbow:.51+.28*w},...opts},y)
 let head=actors.get(name+face).head
 head.scale.setScalar(1)
 if(name==='mom'&&(j>22||is('hair')&&changed))head.getObjectByName('hair').traverse(o=>{if(o.material)o.material=snow})
 return b
}
function pet(pig,x,z,size){
 let c=pig?'#ff8398':'#c27539',y=.48+.06*jump
 let start=mi
 ball(0,y,-.1,.88,.76,1.1,c)
 obj(0,y+.17,.36,.74,.64,.56,c)
 for(let d of [-1,1]){
 obj(d*.27,y+.49,.39,.18,pig?.24:.47,.16,pig?'#f7577d':'#763816').rotation.z=-d*.28
 ball(d*.2,y+.22,.65,.115,.15,.072,ink);ball(d*.2-.02,y+.25,.687,.041,.04,.021,white)
 for(let b of [-1,1])obj(d*.23,.17+.065*sin(18*t+b*d),b*.29,.17,.29,.17,c)
 }
 ball(0,y+.06,.68,.37,.19+.085*lip,.15,pig?'#ff5472':ink)
 if(pig){for(let d of [-1,1])ball(.078*d,y+.06,.755,.048,.085,.025,ink)
 for(let k=0;k<16;k++)ball(.38+.1*cos(k*.54)+.016*k,y+.07+.1*sin(k*.54)+.05*w,-.39,.069,.069,.069,c)
 }else{obj(0,y-.07,.82,.61,.056,.44,blue,'box',.33);sign('HOMEWORK',0,y-.151,1.031,.58,.106,white,ink)}
 let group=new T.Group();for(let i=start;i<mi;i++)group.add(meshPool[i]);root.add(group)
 group.position.set(x,0,z);group.rotation.y=-.46+.17*wave;group.scale.setScalar(size)
}
if(!space){
 obj(0,-.07,0,18,.14,18,school?'#9ccbc2':'#edaf79')
 for(let k=-5;k<6;k++){obj(.79*k,.001,0,.009,.003,12,'#99796b');obj(0,.001,.79*k,12,.003,.009,'#99796b')}
 obj(0,2,-2.36,15,6,.12,school?'#ffce7c':'#ffa573')
 obj(0,.51,-2.25,15,1,.09,school?blue:teal)
 obj(0,1.02,-2.18,15,.055,.12,white)
 for(let d of [-1,1]){
 let x=d*2.29
 obj(x,1.9,-2.19,1.36,1.47,.09,'#83d8fa')
 for(let k of [-1,1])obj(x+.7*k,1.84,-2.07,.24,1.71,.16,red)
 obj(x,1.9,-2.08,.05,1.52,.05,white);obj(x,1.9,-2.08,1.4,.05,.05,white)
 tube(x,.25,-1.73,.45,.5,'#b34b32')
 for(let i=-2;i<=2;i++)ball(x+i*.11,.81,-1.76,.17,.87,.16,'#37954e').rotation.z=-i*.34
 }
 if(school){
 obj(0,1.82,-2.13,3.14,1.53,.11,'#784530')
 obj(0,1.82,-2.05,2.99,1.41,.07,'#11504e')
 sign('POP QUIZ',0,2.21,-1.99,1.63,.34,'#11504e',white)
 sign('2 + 2 = ?',0,1.69,-1.99,1.44,.27,'#11504e',white)
 for(let d of [-1,1]){
 toon(d===1?'sam':'leo',d*1.11,-1.22,j>=10?'wow':'smile',false,-d*.42)
 obj(d*1.12,.67,-.72,1.03,.086,.53,'#bc6335')
 for(let k of [-1,1])tube(d*1.12+k*.42,.33,-.72,.053,.66,ink)
 }
 }else{
 obj(0,.4,-1.58,2.87,.47,.84,'#ab2e45')
 obj(0,.76,-1.92,2.94,.98,.31,red)
 for(let d of [-1,1]){obj(d*.71,.63,-1.55,1.38,.15,.77,'#ee5353');obj(d*1.01,.96,-1.65,.47,.5,.17,gold).rotation.z=d*.22}
 obj(0,2,-2.16,1.36,.96,.075,ink);obj(0,2,-2.1,1.24,.83,.058,'#42badd')
 ball(.19,2.1,-2,.48,.48,.04,gold);ball(-.1,1.7,-1.97,.98,.21,.04,teal)
 }
}else{
 for(let k=1;k<=124;k++){let r=.013+.026*Math.abs(sin(k*73));ball(sin(k*49)*5,1+cos(k*83)*5,-4,r,r,r,k%4?white:mint)}
 ball(-1.17,-1.54,-2.86,5.2,5.2,5.2,blue)
 for(let i=0;i<20;i++)ball(-1.17+1.65*sin(i*43),.36+.38*cos(43*i),-1.73,.63,.34,.29,teal)
 ball(1.45,2.84,-3.9,1.02,1.02,1.02,'#ffe6bc')
}
let wide=false,D=4.15,Y=1.19,X=0,az=(j%2?1:-1)*(.27-.54*e),el=.12-.22*e
const kid=(face='wow',x=0,y=0,opt={})=>toon('kid',x,0,face,true,.12*wave,y,opt)
const mom=(x=0,y=0,z=0)=>toon('mom',x,z,is('save','wish','follow')?'grin':'angry',true,-.1*wave,y)
if(is('pig','son','save','hair','boil','wish','fly')&&!changed||is('hair','boil','save')){
 mom();D=is('pig')?3.25:3.89;Y=1.36
 if(is('boil')&&changed)steam(0,1.61)
}else if(is('pig','tail','dont','rule','back')&&(!changed||is('pig'))){
 pet(true,.07,0,.98);Y=.73;D=4.21;az=-.21+.29*e
}else if(is('sis')&&!changed){
 toon('nina',0,0,'grin',true,.18*wave);D=3.52
}else if(is('sis','brain')){
 kid('worried',-.4);D=5.05;Y=.96
 let x=is('sis')?.02:.05+.68*u,y=is('sis')?1.7-.99*cl((a-.29)*2.33):.49+.12*jump
 for(let k=0;k<8;k++)ball(x+.166*sin(k*.8),y+.106*cos(k*.8),.4,.26,.24,.28,k%2?'#ff7194':'#ff99b0')
 for(let d of [-1,1]){ball(x+d*.09,y,.56,.05,.09,.05,ink);obj(x+d*.09,y-.22,.41,.058,.25,.06,ink).rotation.x=d*sin(21*t);obj(x+d*.09,y-.34,.43+.1*d*sin(21*t),.12,.083,.19,red)}
}else if(is('teach','thick')&&!changed){
 toon('mrsgreen',0,0,'angry',true,-.13);D=3.7
}else if(is('bite')||is('dog')&&changed){
 kid('wow',-.38);pet(false,.41,.38,.92);D=5.04;Y=.92
}else if(is('desk','thick')){
 kid('worried');actors.get('kidworried').head.scale.set(2.72,1.33,2.46);D=4.97;Y=1.29;az=.64-e*.89
}else if(is('crush','water','flag')&&!(is('flag')&&changed)){
 toon('maya',.47,-.11,is('flag')?'angry':'smile',is('flag'),-.52)
 toon('kid',-.45,0,is('flag')||changed?'wow':'grin',!is('flag'),.64,changed?.24*jump:0)
 D=5.35;Y=1.1
 if(changed||is('flag')){
 let y=is('flag')?.88:.98*ease((a-.29)*3)
 el=.085;obj(0,y-.6,-.59,12,1.2,4.7,'#26badb')
 for(let i=0;i<26;i++)ball(2*sin(i*11+t),y+.05*sin(t*12+i),2*cos(i*13),.5,.14,.33,i%4?'#52dafa':white)
 }
}else if(is('flag','pole')){
 let x=-.37+.13*wave
 tube(x,1,0,.045,1.94,chrome)
 for(let i=0;i<24;i++)obj(x+i*.036,1.51+.04*sin(8*t-i*.31),.086*sin(6*t-i*.32),.045,.56,.055,red)
 for(let d of [-1,1]){ball(x+.39+d*.12,1.53,.15,.093,.14,.04,ink);obj(x+d*.1,.12,.17*d*w,.17,.17,.27,ink)}
 ball(x+.39,1.36,.15,.14,.07+.1*lip,.06,ink)
 D=4.3;Y=1.24
}
else if(is('fly')){
 let v=cl((a-.29)*1.65);kid('wow',0,-1.9+v*2.36,{arms:{abd:2.5,flex:.2,elbow:.2}}).rotation.z=v*6.28;D=5.9
}else if(space){
 let reveal=is('follow')&&changed
 if(reveal){
 let v=ease((a-.29)/.82)
 mom(0,.14*wave,-3+3*v)
 slipper(-.43,1.63+.14*wave,-2.73+3*v,.47,1.29)
 D=5.47-2.19*v;Y=1.37;az=.05
 }else{
 kid(is('space','ask')?'grin':'wow',0,.14*wave,{arms:{abd:1.25+.44*w,flex:.29,elbow:.31}}).rotation.z=.18*wave
 D=is('scream')?3.18:4.72;Y=1.17
 if(is('scream'))slipper(.5-.5*e,1.57,.42+1.18*e,14*t,1+1.32*e)
 }
}else if(is('last','wish')){
 kid('angry',-.13,0,{hands:{l:[.36,.94,.31]}})
 obj(.24,.68,.41,.052,1.31,.053,'#9c422b').rotation.z=.2*wave
 obj(.24+.12*wave,.07,.41,.58,.13,.21,gold)
 tube(-.48,.24,.51,.43,.48,blue);tube(-.48,.49,.51,.46,.05,white)
 for(let k=0;k<12;k++)ball(-.48+.17*sin(9*k),.53+.056*sin(k+t*5),.51+.15*cos(k),.13,.13,.13,white)
 D=4.83;Y=.94
}else{
 let happy=is('back','idea','rich','money')
 kid(happy?'grin':is('broke','dog')?'worried':'wow',0,happy?.14*jump:0,happy?{arms:{abd:1.86+.51*wave,flex:.22,elbow:.16}}:{})
 D=is('tea','broke')?3.48:4.06
 if(is('tea'))D=3.68
 if(is('rich')){
 D=5.14;Y=1.05
 obj(0,.42,-.74,2.64,.51,.88,red)
 obj(0,.68,-.77,2.22,.14,.73,red)
 obj(0,.9,-.89,1.8,.42,.49,ink)
 obj(0,1.16,-.91,1.82,.11,.56,red)
 obj(0,.39,-.27,1.59,.24,.08,ink)
 for(let side of [-1,1]){
 obj(side*1.07,.53,-.28,.37,.12,.08,white)
 obj(side*1.12,.21,-.77,.31,.42,.63,ink)
 obj(side*1.19,.87,-.81,.35,.13,.19,red)
 }
 let h=actors.get('kidgrin').head;for(let d of [-1,1])h.add(obj(d*.354,.15,.64,.67,.42,.13,ink))
 for(let i=-6;i<=6;i++)ball(i*.034,.82+.14*jump+.004*i*i,.199,.058,.064,.056,gold)
 }
}
if(is('rich')||is('money')&&changed||is('save')&&!changed){
 for(let i=0;i<30;i++){let x=1.69*sin(i*67),y=3.52-((t*2.03+i*.843)%3.8)
 obj(x,y,Math.abs(x)<.41?-.49:.64*cos(i),.35,.16,.023,'#68e79b','box',t+i).rotation.z=.62*sin(5*t+i)}
}
function steam(x,y){
 for(let d of [-1,1])for(let k=0;k<6;k++){let v=(t*1.88+k/6)%1;ball(x+d*(.27+.38*v),y+v*.66,0,.12+.12*v,.11+.13*v,.13,white)}
}
point(X,Y,0,D-zoom,az,el);cam.rotateZ(.025*wave+(fx?.084*sin(56*a)*(1-cl(a)):.012*w))
r.render(scene,cam);g.drawImage(r.domElement,0,0,540,960)
const shade=g.createRadialGradient(270,415,170,270,415,645);shade.addColorStop(0,'#22113700');shade.addColorStop(1,'#1d10365c');g.fillStyle=shade;g.fillRect(0,0,540,960)
if(fx&&a<.67){
 let n=Math.min(2,Math.floor(a/.177))
 if(Math.abs(a-.31)<.045)panel(0,0,540,960,'#fff3c074',0)
 for(let k=0;k<=n;k++){g.save();g.translate([138,380,262][k],[148,229,670][k]);g.rotate(k===1?.17:-.14);paint('HUSS!',0,0,k===2?81:58,k===1?pink:gold,330,11);g.restore()}
}else{
 if(is('rule'))badge('WORDS = REALITY',mint,133)
 if(is('rich'))badge('P1,000,000',mint,139)
 if(is('broke'))badge('P0.00',pink,146)
 if(is('brain'))badge('BRAIN OFFLINE',gold,128)
 if(is('ping','follow')&&!changed){panel(35,84,470,119,ink);paint('MOM   •   NOW',265,116,29,mint,420,0);paint(is('ping')?'1 NEW MESSAGE':"I’LL FOLLOW YOU.",267,164,36,white,428,0)}
 if(is('ask','last')){panel(35,82,470,110,ink);paint('WHAT WOULD YOU',270,116,35,white,420,0);paint('SAY FIRST?',270,162,45,gold,426,0)}
}
if(!fx&&q.words.length){
 let n=Math.max(0,q.words.findLastIndex(a=>a[1]<=s+.03)),words=q.text.split(' '),k=n-n%2
 let txt=words.slice(k,k+2).join(' ').toUpperCase()
 if(is('pig'))txt=n<2?"YOU'RE SUCH":"A PIG!"
 if(is('scream'))txt='OH, SH—'
 if(is('last')&&s>1.25)txt='COMMENT BELOW!'
 paint(txt,258,737,54,n>=words.length-2?gold:'white',452,11)
}
if(is('scream')&&s>1.08)panel(0,0,540,960,'black',0)
}

async function render(){
 const face=new FontFace('Archivo','url('+font+')');await face.load();document.fonts.add(face);
 let pending=Promise.resolve();for(const f of proof||Array.from({length:frames},(_,k)=>k)){
 frame(f);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));await pending;pending=fetch('frame',{method:'POST',body:blob})
 }}
render()






