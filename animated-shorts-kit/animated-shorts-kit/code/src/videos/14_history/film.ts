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
const school=j<16,space=false
const jump=Math.abs(sin(8*t)),w=sin(7*t),zoom=.5*e+.28*ease(4*s)
scene.background=new T.Color(space?'#110d37':'#7ed6ff')
scene.fog=null
key.intensity=space?1.68:2.24
rim.color.set(space?'#6fffff':'#ffba8b')
function toon(name,x,z,face,speaks,turn=0,y=0,opts={}){
 let b=actor(name,x,z,face,turn,{talk:speaks?lip:0,lean:.06*w,tilt:.09*wave,nod:.067*sin(9*t)+(speaks?.13*lip:0),arms:{abd:.27+(speaks?.61:.09)*pulse,flex:.24+.2*wave,elbow:.51+.28*w},...opts},y)
 let head=actors.get(name+face).head
 head.scale.setScalar(1)

 return b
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
 if(is('principal','dismiss')){
 for(let i=-13;i<=13;i++)obj(.25*i,1.72,-1.93+.09*cos(i*3),.29,4.2,.16,i%2?'#a82449':'#ce3352')
 sign('ASSEMBLY',0,2.43,-1.75,1.91,.34,ink,gold)
 for(let d of [-1,1]){obj(1.22*d,.62,-1.01,.57,1.25,.6,ink);for(let y of [.36,.94])ball(1.22*d,y,-.7,.4,.4,.05,'#41485d')}
 }else if(school){
 obj(0,1.82,-2.13,3.14,1.53,.11,'#784530')
 obj(0,1.82,-2.05,2.99,1.41,.07,'#11504e')
 sign('POP QUIZ',0,2.21,-1.99,1.63,.34,'#11504e',white)
 if(!fx&&!is('rule','private'))sign('8 x 7 = ?',0,1.69,-1.99,1.44,.27,'#11504e',white)
 for(let d of [-1,1]){
 toon(d===1?'sam':'leo',d*1.11,-1.22,fx?'wow':j>1?'grin':'smile',false,-d*.42)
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
}

const searches={
 notme:['How to cheat without getting caught'],
 lie:['How to lie convincingly'],
 rule:['How to delete my search history'],
 private:['How to turn on incognito mode'],
 teacher:['Grade 5 math answers','What is 8 × 7?'],
 future:['How to marry her without talking to her','Wedding venues near me','Baby names that start with J'],
 principal:['How to become a millionaire','Teaching jobs in Canada','How to resign immediately'],
 first:['How to edit old report cards','Can my son access my school records?'],
 mom:['How to get rid of my husband legally']
}
let reveal=is('rule','private')?s+.7:a-.16
let card=searches[id]&&reveal>=0
const stressed=is('years','date','how','exam','grade','really','detention'),host=is('ask','choices','honest')
let D=stressed?3.21:4.1,Y=1.27,X=0,az=(j%2?1:-1)*(.25-.45*e),el=.11-.2*e
let role='kid',face=stressed?'wow':'smile',gesture:any={},x=0,z=0,y=0,turn=.09*wave,speaks=true
let surprised=card&&!is('rule'),k=cl(a*3)
if(is('exam','teacher','really','detention')){
 role='mrsgreen';face=card?'worried':is('teacher')?'grin':'angry';Y=1.34
 gesture={hands:{r:[-.47,1.22+.07*w,.4]}}
}else if(is('see','like')){
 role='maya';face='grin';speaks=is('like')
 z=is('see')?-1.1+1.25*u:0
 if(is('see')){gesture={walk:u*4};D=4.6;Y=1.09}
 else gesture={wave:.84,waveT:t}
}else if(is('principal','dismiss')){
 role='ollie';face=card||is('dismiss')?'worried':'smile';D=4.75;Y=1.39
 obj(0,.44,.47,1.21,.9,.44,'#72432c')
 obj(0,.93,.47,1.34,.1,.55,'#d09354')
 sign('PRINCIPAL',0,.71,.704,1.02,.21,ink,gold)
 tube(.34,1.11,.47,.023,.38,chrome);ball(.34,1.32,.47,.09,.15,.1,ink)
 if(!card&&s<1.1){
 for(let d of [-1,1])toon(d<0?'nina':'kid',.71*d,1.25,'smile',false,pi+.16*d,-.41)
 D+=1.22*(1-ease(s))
 }
}else if(is('grade','first')||is('edit')&&a>-.07||is('mom')&&card&&a<2.85){
 role='mom';face=card?'worried':is('first')?'grin':'angry';Y=1.42;D=3.9;speaks=!is('edit')
 if(is('edit')){
 let h=ease((a+.1)*1.8)
 gesture={hands:{r:[-.45,.74+.67*h,.28]}}
 slipper(-.45,.69+.91*h,.37,.44+.21*wave,1.04);D=4.33-.64*h
 }
}else if(is('hide','search','mom')){
 role='dad';face=is('mom')&&card?'wow':is('hide')?'grin':'smile'
 Y=1.54;D=4.32;az=.18-.28*e
 if(!is('hide')){let lift=is('search')?1-ease(u*1.35):card?ease((a-2.82)*2.55):0;gesture={hands:{r:[-.37,1.04+.44*lift,.31]}}}
 if(is('hide')){z=-1.12+1.12*ease(s);gesture={walk:4*ease(s),stride:1-ease(s)}}
}else{
 if(is('notme','lie','future'))face=card?'worried':is('notme')?'wow':'grin'
 if(is('private')){face='worried';gesture={hands:{r:[-.33,1.72+.09*w,.06],l:[.33,1.76-.1*w,.04]}}}
 if(is('worth','edit','honest'))face='grin'
 if(is('dad')){turn=.61*e;gesture={look:.51*e}}
 if(is('date')){
 toon('maya',.55,-.24-.99*u,'worried',false,1.74+1.4*e,0,{walk:u*4})
 x=-.34;D=4.86;turn=.58;gesture={hands:{l:[.5,1.31,.27]}}
 }
 if(is('future')){
 toon('maya',.79,-.49,card?'wow':'smile',false,-.73)
 D=5.06;X=.18;turn=card?-.02:.43
 }
 if(stressed)y=.084*pulse
 if(host){D=4.32;Y=1.21;face=is('ask')?'wow':'grin';gesture={wave:is('honest')?.8:0,waveT:t,look:.15*wave}}
}
if(card&&role!=='dad'){
 Y=role==='kid'?1.42:role==='ollie'?1.64:role==='mom'?1.59:1.46
 D=Math.max(4.34,D);el=.04;az=.13*sin(t*1.8)
 gesture={...gesture,nod:-.23+.065*w,look:.26*sin(5*s),tilt:.07*wave}
}
toon(role,x,z,face,speaks,turn,y,gesture)
if(role==='dad'){
 let v=is('hide')?0:is('search')?ease(u*1.35):card?1-ease((a-2.82)*2.55):1
 let head=actors.get(role+face).head
 for(let d of [-1,1])head.add(obj(d*.326-.48*v,.06-1.44*v,.66+.55*v,.59,.34,.114,ink))
 head.add(obj(-.48*v,.08-1.44*v,.66+.55*v,.24,.066,.07,ink))
}
if(is('mom')&&role==='dad'&&card){D=3.94;Y=1.53;az=.06}
let dist=D-(card?.23*ease(reveal):zoom)
point(X,Y,0,dist,az,el)
cam.rotateZ(.018*wave+(stressed?.047*sin(s*16)*Math.exp(-s*3):0)+(fx?.051*sin(46*a)*Math.exp(-3*a):0))
r.render(scene,cam);g.drawImage(r.domElement,0,0,540,960)
let shade=g.createRadialGradient(270,418,150,270,418,604);shade.addColorStop(0,'#22113700');shade.addColorStop(1,'#100e364f');g.fillStyle=shade;g.fillRect(0,0,540,960)
function label(str,x,y,width,size,color){
 g.fillStyle=color;g.textAlign='left';g.textBaseline='middle';g.font=size+'px Archivo';g.fillText(str,x,y,width)
}
function searchUI(list,dt){
 const num=Math.min(list.length,1+Math.floor(dt/1.17)),age=dt-(num-1)*1.17
 let rows=list.slice(0,num).map(v=>{
 let parts=[v]
 if(v.length>27){let i=v.lastIndexOf(' ',23);parts=[v.slice(0,i),v.slice(i+1)]}
 return parts
 })
 let height=44+rows.reduce((n,r)=>n+11+28*r.length,0)+11
 let accent='#61f3da'
 g.save();g.translate(261+6*sin(4*t),332+4*wave);let scale=.88+.12*ease(dt*10)+.035*Math.exp(-age*6)*sin(age*25);g.scale(scale,scale)
 panel(-238,-height+7,476,height,'#11112666',22);panel(-238,-height,476,height,ink,22)
 panel(-15,-12,30,20,ink,6)
 label('SEARCH HISTORY',-217,23-height,304,21,accent)
 label('LIVE',157,23-height,60,18,pink)
 let top=43-height
 rows.forEach((r,i)=>{
 let h=28*r.length+8
 panel(-230,top,460,h,i===num-1?'#fff5c8':'#edf4ff',13)
 g.lineWidth=3;g.strokeStyle=ink;g.beginPath();g.arc(-207,top+h/2-2,8,0,2*pi);g.moveTo(-201,top+h/2+4);g.lineTo(-194,top+h/2+11);g.stroke()
 r.forEach((v,l)=>label(v,-182,top+19+l*28,398,25,ink))
 top+=h+3
 })
 g.restore()
}
if(card&&role!=="dad")searchUI(searches[id],reveal)
if(is('hide')&&a>.05)badge('0 SEARCHES',mint,154)
if(fx&&a<.64){
 let n=Math.min(2,Math.floor(a/.177))
 for(let l=0;l<=n;l++){g.save();g.translate([115,393,260][l],is('honest')?[314,348,465][l]:[578,601,675][l]);g.rotate(l===1?.14:-.09);paint('HUSS!',0,0,l===2?65:47,l===1?pink:gold,282,10);g.restore()}
}
if(host){
 badge('HOW COOKED ARE YOU?',gold,138)
 if(!is('ask')){
 const answers=['A   Completely safe','B   A little nervous','C   Moving to another country']
 const active=is('honest')?-1:s<(q.words[3]?.[1]||1.3)?0:s<(q.words[7]?.[1]||2.7)?1:2
 answers.forEach((v,i)=>{panel(32,571+i*59,454,52,i===active?mint:ink,15);label(v,50,598+i*59,413,29,i===active?ink:white)})
 }
}
if(q.words.length&&s<q.dur+.065&&!is('choices')){
 let n=Math.max(0,q.words.findLastIndex(v=>v[1]<=s+.035)),words=q.text.split(' '),idx=n-n%2
 let text=words.slice(idx,idx+2).join(' ').toUpperCase()
 if(is('really'))text='REALLY?'
 if(is('edit'))text=n<2?'NUMBER ONE':n<4?'IN WHAT?':'PHOTOSHOP?!'
 if(is('exam'))text=n<2?'WHO CHEATED':'ON THE EXAM?!'
 paint(text,255,is('honest')?784:is('principal','dismiss')?616:733,stressed?60:51,n>=words.length-2?gold:'white',448,11)
}
if(is('honest')&&a>.02)paint('COMMENT A, B OR C!',256,778,39,gold,446,9)
}

async function render(){
 const face=new FontFace('Archivo','url('+font+')');await face.load();document.fonts.add(face);
 let pending=Promise.resolve();for(const f of proof||Array.from({length:frames},(_,k)=>k)){
 frame(f);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));await pending;pending=fetch('frame',{method:'POST',body:blob})
 }}
render()







