import * as T from 'three';
import {buildRoblox,poseRoblox} from '../../engine/chars/roblox';
import {frames,story} from './timing.json';
import font from '@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2';
const proof=window.list, W=proof?540:1080,H=W*16/9;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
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
function home(){
 obj(0,1.8,-2.3,13,4,.15,'#ffc786');obj(0,.54,-2.15,12,1,.1,'#b4764f');
 for(let x of [-2.55,2.55]){obj(x,1.8,-2,1.9,1.62,.12,'#91d9f5');for(let k of [-1,1])obj(x+k*.87,1.8,-1.88,.41,1.98,.22,teal);obj(x,1.8,-1.9,.06,1.7,.07,white);obj(x,1.9,-1.9,1.82,.07,.07,white)}
 sign('FAMILY REUNION',0,2.25,-2,3.12,.53,red);
 for(let i=-9;i<=9;i++){let x=i*.39;ball(x,2.68+.042*x*x,-1.83,.15,.15,.15,[gold,teal,red][(i+9)%3])}
 obj(0,.74,-1.27,6,.14,.9,red);for(let i=-3;i<=3;i++)food(i*.82,.84,-1.27)
}
function shop(){
 obj(0,2,-1.98,10,4,.2,teal);obj(0,1.7,-1.79,5,1.68,.12,ink);
 for(let j=0;j<3;j++)for(let i=-10;i<=10;i++){let x=i*.23,y=1.2+j*.49;obj(x,y,-1.65,.19,.36,.16,[red,gold,blue,teal][(i+11+j)%4]);obj(x,y,-1.56,.16,.07,.02,white)}
 sign('Tindahan ni Aling Nena',0,2.76,-1.63,4.1,.49);obj(0,.88,-1.45,5.4,.13,.75,gold);
}
function street(clean){
 obj(0,.002,-7,4.8,.02,28,clean?'#657792':'#316881');
 for(let j=0;j<11;j++){
 let z=4-j*2;if(clean)obj(0,.021,z,.09,.006,.9,white);
 else {const o=obj(sin(j*56)*1.32,.06,z,.93,.041,.28,'#93d3e4','ring',pi/2);o.rotation.z=.2}
 }
 for(let s of [-1,1])for(let i=0;i<6;i++){
 let z=-i*3.7-1.3,x=s*4.9,h=3+(i%3)*1.16;
 obj(x,h/2,z,4,h,3.55,[teal,'#ed8f67',blue,'#ffc86f'][i%4]);
 for(let k=0;k<3;k++)for(let j=0;j<2;j++)obj(x-s*2,1.1+j*1.24,z+(k-1),.08,.79,.7,'#245374');
 tube(s*2.26,1.2,z,.095,2.45,'#5c4038');ball(s*2.26,2.41,z,1.45,1.54,1.42,'#249a58');ball(s*2.07,2.84,z,.99,1.19,1,'#70c744')
 }
 if(clean){
 obj(0,2.7,-7,7,5.4,1.3,'#fff8e5');for(let j=0;j<2;j++)for(let i=-3;i<=3;i++)obj(i*.89,1.3+j*2.48,-6.31,.73,1.76,.08,'#268ba5');
 sign('OSPITAL NG BIRINGAN',0,2.77,-6.18,6.4,.74,teal);obj(0,5.27,-6.15,1.34,.42,.12,red);obj(0,5.27,-6.14,.42,1.31,.17,red)
 }
}
function hall(){
 obj(0,2,-2.7,12,4.2,.31,'#1f4166');
 for(let x of [-3,-1.92,1.92,3])tube(x,1.76,-2.12,.35,3.72,white);
 sign('MUNISIPYO',0,2.38,-2.28,3.41,.61,ink,gold);
 for(let i of [-1,1]){obj(i*1.53,1.27,-2.03,.48,2,.09,red);obj(i*1.53,1.72,-1.97,.48,1.1,.09,blue)}
 obj(0,.46,-1.21,4,.91,.81,'#7f4331');obj(0,.95,-1.21,4.2,.1,.96,'#bb7651');sign('TANGGAPAN NG MAYOR',0,.63,-.708,2.42,.3,ink,gold)
}
function bag(x,y,z){
 obj(x,y,z,1.31,.24,.81,'#392732');obj(x,y+.46,z-.41,1.31,.83,.089,ink);
 for(let i of [-1,1])obj(x+i*.46,y,z+.42,.13,.16,.03,gold);
 for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
 let a=x+i*.23,b=z+j*.22;obj(a,y+.22,b,.21,.22,.18,'#4cb8cb');obj(a,y+.23,b,.063,.22,.185,'#ffdf78')}
 sign('FLOOD CONTROL',x,y+.68,z-.35,1.14,.18,white,ink);sign('PROJECT',x,y+.5,z-.35,.81,.16,white,ink)
}
const pointLight=new T.PointLight('#dd32fd',0);pointLight.position.set(0,.37,.4);scene.add(pointLight);
function frame(f){
 const t=f/30,j=story.findLastIndex(q=>q.start<=t+.0001),q=story[j],id=q.id,s=t-q.start,u=cl(s/((story[j+1]?.start??frames/30)-q.start)),e=ease(u),lip=q.lip[Math.round(s*30)]||0;
 const is=(...args)=>args.includes(id),wave=sin(t*5),pop=1+.19*Math.exp(-s*9)*sin(22*s);
 root.clear();mi=0;pointLight.intensity=0;
 const town=j>=46,wet=j>=27&&j<=30,office=j>=31&&j<46&&!is('lola'),store=j>=8&&j<=16;
 obj(0,-.061,-4,55,.12,60,town?'#b4cbd0':wet?'#387899':office?'#eedac0':'#e6b285');
 if(town||wet)street(town);else if(office)hall();else if(store)shop();else home();
 function actor(who,x,z,expr='smile',ry=0,opt={},y=0){
 const k=who+expr;
 if(!actors.has(k))actors.set(k,buildRoblox(who,expr));const rig=actors.get(k);
 poseRoblox(rig,{who,t,p:[x,y,z],expr,ry,blink:true,nod:wave*.04,tilt:.035*sin(4*t),look:.08*sin(3*t),...opt});
 rig.root.position.set(x,y,z);rig.root.rotation.set(0,ry,0);root.add(rig.root);return rig.root
 }
 const kid=(expr='smile',opt={})=>actor('kid',0,0,expr,0,opt);
 const close=(dist=2.25,y=1.27)=>point(0,y,0,dist*(1-.13*e),.16*(1-2*e),.028);
 const mouth={talk:lip,tilt:.12*wave,nod:.1*sin(t*11)};
 if(is('mano','plus','lola')){
 let a=is('lola')?sin(pi*u):is('mano')?ease(u*1.6):1-ease(u);
 actor('mrsgreen',.43,-.09,'smile',-.85,{hands:{r:[-.14,1.36-.21*a,.18],space:'world'},nod:.25});
 actor('kid',-.48,0,'smile',.91,{lean:.36*a,nod:.45*a,hands:{l:[-.14,1.32-.21*a,.21],space:'world'}});
 point(0,1.13,0,4.12-.74*a,.15-.26*e,.09)
 }else if(is('plate','share','hundred','drop')){
 const d=is('drop');actor(d?'ollie':'kid',0,0,d?'wow':is('plate')?'worried':'grin',0,{nod:.2+.09*wave,hands:{r:[-.27,1.14,.43]}});
 obj(0,.71,.93,3,.17,.89,red);tube(0,.82,.78,.69,.04,white);
 const v=d?cl(s*1.17):0;
 obj(-.23+.22*v,(d?1.24:.89)-.36*v*v,d?.46+.34*v:.76,.093,.36,.093,'#f59729','tube',pi/2,v*10);
 if(d)point(0,1.28-.16*v,0,2.91-.33*e,0,.16);else point(0,1.12,.22,2.9-.44*e,.25-.3*e,.32-.21*e)
 }else if(is('change','minus')){
 actor('mom',.48,-.22,'angry',-.65,{hands:{r:[-.03,1.09,.16],space:'world'}});actor('kid',-.42,0,'worried',-.23,{look:.66,tilt:.21});
 tube(-.67,.67,.35,.2,.07,gold);point(-.1,1.17,0,4.27-e*.45,.12,.08)
 }else if(is('price','fine')){
 actor('sam',-.35,0,'wow',.42,{wave:1,waveT:t,talk:lip});tube(.45,.59,.03,.075,1.19,ink);sign('₱20',.45,1.36,.09,.9,.57,red);
 point(.03,1.17,0,4.93-.35*e,-.17+.3*e,.08)
 }else if(is('hm','more','post')){
 kid('grin',{nod:.3,hands:{l:[.21,1,.37]}});obj(.12,1.08,.42,.29,.49,.061,ink);ball(.19,1.24,.46,.059,.059,.02,blue);close(3.31)
 }else if(is('gossip','agents')){
 for(let k=-1;k<=1;k++){
 const x=k*.76,y=cl(1-s*4+Math.abs(k)*.6)*-.73,z=-.46*Math.abs(k);
 actor(['maya','mrsgreen','nina'][k+1],x,z,'grin',-.12*k,{look:wave*.26},y);
 sign('INTEL',x,.87+y,z+.24,.34,.17,ink,gold);
 for(const a of [-1,1])ball(x+.224*a,(k?1.21:1.36)+y,z,.155,.29,.21,ink);
 }
 obj(0,.49,.48,4,.7,.34,teal);point(0,1.23,0,5.45-.41*e,.08*wave,.01)
 }else if(is('sing','medal')){
 actor('sam',0,0,'laugh',0,{talk:.58+.42*wave,wave:1,waveT:t,hands:{l:[.25,1,.34]},tilt:.2*wave});
 tube(.2,1.07,.35,.068,.28,ink);ball(.2,1.22,.35,.146,.146,.146,'#555870');
 for(let x of [-.91,.91]){obj(x,.75,0,.53,1.47,.52,ink);for(let y of [.4,1.06])ball(x,y,.27,.41,.41,.13,wave>0?teal:red)}
 if(is('medal')){ball(0,.88,.254,.28,.28,.064,gold);sign('★',0,.88,.29,.16,.15,'#ffba23','#aa5511')}
 point(0,1,0,is('sing')?4.55-1.1*e:2.41,.26*wave,.04)
 }else if(is('flash')){
 actor('mom',.5,-.12,'grin',-.7);actor('kid',-.45,0,'smile',.81);point(0,1.15,0,4.8-e,.17,.05)
 }else if(is('aunt')){
 actor('mom',0,0,'laugh',-.15,{...mouth,look:-.24});point(0,1.47,0,2.53-e*.47,-.36,.01)
 }else if(wet){
 actor('kid',-.37,-.67,'wow',.37,{nod:.39,look:.27});bag(.12,.25,.15);
 if(is('bag'))point(0,.96,0,4-e*.56,-.22,.23);else point(.11,.78,.09,3.51-.22*e,.21-.28*e,is('cash')?.61:.11)
 }else if(is('hall')){
 actor('kid',0,-.32,'grin',0,{hands:{l:[.39,.86,.14],r:[-.39,.86,.14]}});
 bag(0,.31,.19);point(0,1.15,0,4.38-.47*e,.07,.08)
 }else if(is('mayor','rich','theft')){
 actor('ollie',0,-1.9,'grin',0,{wave:is('rich')?1:0,waveT:t,tilt:.095*wave});
 sign('MAYOR',0,1.12,-1.51,.59,.2,ink,gold);
 point(0,1.48,-1.72,is('mayor')?4.6-1.21*e:3.28-.7*e,.16-.32*e,-.09);
 if(is('theft'))for(let k=0;k<14;k++){
 let v=(u*2+k*.16)%1;ball((1-v)*(k%2?1:-1),.49+.63*v,.2-1.56*v,.138,.138,.042,gold)}
 }else if(is('peek','screen')){
 actor('kid',-.41,-.3,'worried',.62,{look:.3});
 obj(.28,1.23,.22,.88,.66,.12,ink);tube(.28,.76,.2,.07,.41,ink);
 point(-.03,1.23,0,3.4-.39*e,-.11,.09)
 }else if(is('oops')){
 const v=cl((u-.28)/.7);
 const a=actor('kid',0,0,'scared',v*5,{talk:lip,arms:{flex:.56,abd:2.46,elbow:.41}},-2*v*v);
 pointLight.intensity=4;
 tube(0,.03,0,.24+1.67*cl(4*u),.05,'#270233');
 for(let k=0;k<7;k++){const w=(1.96-k*.246)*cl(4*u);obj(0,.07,0,w,w,.9,k%2?'#c138ff':'#ff7fff','ring',pi/2)}
 point(0,.85-.77*e,0,4.3-.54*e,.44*e,.28+.79*e)
 }else if(town){
 if(is('city','road','dry','health')){
 const a=is('city')?e:1;
 actor('kid',-.54,-.47,'wow',.29,{look:wave*.67},1.81*(1-ease(1.9*u))*(is('city')?1:0));
 actor('dad',.68,-1.2,'grin',-.25,{wave:1,waveT:t});
 point(0,1.48,-.6,6.8-.77*e,-.2+.37*e,is('road')?.55:.1)
 }else{
 kid(is('wait')?'worried':is('punch')?'wow':'angry',{...mouth,arms:{flex:.56,abd:is('wait')?.12:1.2+.21*wave,elbow:.41}});
 close(is('end')?2.39:is('wait')?3.44:1.87,1.23)
 }
 }else{
 kid(is('reply','hero','burn')?'grin':is('aside','rant','curse')?'angry':is('what','reward')?'wow':'worried',
 {...(is('reply','burn','aside','rant','what','curse','me')?mouth:{}),look:is('reply','burn')?.43:.16*wave,
 arms:{flex:.43,abd:is('aside','rant','what')?1.21+wave*.23:.1,elbow:.31}});
 close(is('what','me')?1.78:is('hero','one')?3.58:2.54,1.24)
 }
 r.render(scene,cam);g.drawImage(r.domElement,0,0,540,960);
 let grad=g.createRadialGradient(270,452,162,270,452,598);grad.addColorStop(0,'transparent');grad.addColorStop(1,'#080d3659');g.fillStyle=grad;g.fillRect(0,0,540,960);
 const score={plus:'+50',hundred:'+100',minus:'−500',fine:'−200',more:'−300',one:'1 POINT',drop:'−999',aside:'1 POINT',reward:'+1 POINT',what:'1 → 2',rant:'+1 POINT',lola:'+50',rich:'999,000,000',theft:'999,000,000',oops:'0'}[id];
 if(score)badge(score,score.startsWith('−')||is('one','aside','oops')?pink:is('rich','theft')?gold:mint,118,pop)
 const title={gossip:'MAY ALLOWANCE!',agents:'BARANGAY INTEL',sing:'5:00 AM',medal:'NATIONAL ARTIST',cash:'₱10,000,000',flood:'FLOOD CONTROL',price:'MAGKANO PO?',city:'BIRINGAN',road:'MAY KALSADA!',dry:'WALANG BAHA!',health:'LIBRE ANG OSPITAL!'}[id];
 if(title)badge(title,'#ffdc53',122,pop)
 if(is('hm','more','post')){
 panel(52,540,436,147,'#ffffff');paint(is('post')?'Jepoy  •  Ngayon':'Aling Nena  •  ₱20',268,574,24,blue,399,0);
 panel(76,600,388,66,'#e5f2ff');paint(is('post')?'Na-post na!':'HM po?',270,634,32,ink,355,0)
 }
 if(is('screen','ban')){
 panel(24,248,492,395,'#101631f9');panel(24,248,492,78,is('ban')?'#b7193f':'#11629c');
 paint(is('ban')?'−2 POINTS':'SOCIAL CREDIT • ADMIN',270,289,30,white,440,0);
 if(is('ban')){
 paint('2 → 0',270,386,58,pink);paint('PANINIRA SA MAGANDANG',270,490,26,white,451,0);paint('IMAHE NG BAYAN',270,534,28,white,427,0)
 }else ['Transfer Citizen Points','Unlimited Points','Accountability'].forEach((txt,i)=>{
 if(s<i*.61)return;paint(txt,218,393+i*89,25,'white',315,0);panel(392,368+i*89,95,47,i===2?pink:mint);paint(i===2?'OFF':'ON',439,394+i*89,23,ink,80,0)
 })
 }
 if(is('post')&&s<.13){g.fillStyle='rgba(255,255,255,'+(1-s/.13)+')';g.fillRect(0,0,540,960)}
 if(q.words.length&&s<q.dur+.11&&!is('medal','road','dry','health')){
 const n=Math.max(0,q.words.findLastIndex(a=>a[1]<=s+.025));
 let k=n-n%2;
 let txt=q.words.slice(k,k+2).map(a=>a[0]).join(' ').replace('Biring-an','Biringan').replace('H M','HM');
 if(is('end')&&n>=3)txt='YUNG BUDGET!';
 if(is('what'))txt='ISA?!';
 if(is('aunt')&&n>=4)txt='mo na?!';if(is('hm'))txt=n<=4?'Nag-comment ng HM':n<=6?'kahit nasa':'caption na?!';
 if(is('rich'))txt=n<6?'999 million':'social credit points!';
 if(is('punch'))txt='PUTANG INA!';
 if(is('oops'))txt='Ay, gago—';
 paint(txt,270,is('oops')?214:751,(is('end','what','punch')?61:47)*(1-.095*Math.exp(-30*Math.max(0,s-q.words[k][1]))),is('burn','what','curse','end','punch','medal','oops')?'#ffdf3b':'white',472,10)
 }
 if(is('end')&&s>=q.dur+.12){g.fillStyle='#000';g.fillRect(0,0,540,960)}
}
async function render(){
 const face=new FontFace('Archivo','url('+font+')');await face.load();document.fonts.add(face);
 for(const f of proof||Array.from({length:frames-300},(_,k)=>300+k)){
 frame(f);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));await fetch('frame',{method:'POST',body:blob})
 }}
render()

