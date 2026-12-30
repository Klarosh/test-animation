let clock=0,voiceTime=0,lit=false,voiceCue;
const cueStages={hook:0,setup:3.05,sam:4.82,dad:8.65,dadLine:12.33,lolo:13.69,
 final:18.31,momLine:20.44,flick:23.53,celebrate:25.91,turn:27.43,plaque:29.02,plot:31.74,lesson:34.1};
function stageTime(t){
 const story=championTiming.story;
 if(!story.length)return t;
 const index=Math.max(0,story.findLastIndex(q=>q.start<=t));
 const cue=story[index],next=story[index+1];
 const a=cueStages[cue.id],b=next?cueStages[next.id]:42;
 const end=next?.start??championTiming.frames/30;
 return a+(b-a)*cl((t-cue.start)/(end-cue.start));
}
function acting(who){
 if(!voiceCue||voiceCue.who!==who||(who==='kid'&&voiceCue.id!=='hook'))return {};
 const lip=voiceCue.lip[Math.floor((voiceTime-voiceCue.start)*30)]||0;
 return {talk:lip,nod:.03*sin(8*clock)+lip*.088};
}
function spokenCaption(){
 if(!voiceCue||voiceCue.id==='plaque')return;
 const texts=voiceCue.text;
 const phase=cl((voiceTime-voiceCue.start)/voiceCue.dur);
 const total=texts.reduce((n,s)=>n+s.length,0);
 let remaining=phase*total;
 const line=texts.find(s=>{remaining-=s.length;return remaining<=0;})??texts.at(-1);
 const color=voiceCue.who==='kid'?'#fff1bd':'#ffffff';
 const words=line.split(' ');
 if(line.length>36&&words.length>3){
  const pivot=Math.ceil(words.length/2);
  paint(words.slice(0,pivot).join(' '),269,732,38,color,461,8);
  paint(words.slice(pivot).join(' '),269,773,38,color,461,8);
 }else paint(line,269,756,41,color,461,8);
}
const lookAt=(x,y,z,dist,az=0,el=0)=>{point(x,y,z,dist,az,el);return [x,y,z];};
function tween(a,b){return ease((clock-a)/(b-a));}
function cast(who,x,z,expr,yaw,opt={},y=0){
 const character=actor(who,x,y,z,expr,opt,yaw);
 actors.get(who+expr).up[1].visible=true;
 return character;
}
function contest(){
 const sky='#91cce6';
 scene.background=new T.Color(sky);
 floor('#cdaa83');
 obj(0,.012,4,12,.022,5,'#888e8c');
 surface(0,1.48,-2.41,5.4,2.98,.28,'#caa577');
 surface(0,1.64,-2.23,2.99,1.60,.09,'#755141',true);
 surface(0,1.16,-2.045,3.05,.097,.46,'#a26b45',true);
 for(let i=0;i<7;i++){
  const x=(i-3)*.46;
  obj(x,2.69,-1.96,.47,.26,.56,i%2?'#f0dfb7':'#943f39','box',-.19);
  tube(x,1.37,-2.1,.116,.31,['#b35e43','#a7a76b','#d8a763'][i%3]);
  tube(x,1.56,-2.1,.11,.07,'#e2b876');
 }
 surface(0,2.34,-1.63,1.96,.49,.10,'#76503a',true);
 sign('PINAKAMALAKAS SA KANTO',0,2.36,-1.569,1.76,.30,'#eed39a',ink);
 obj(0,2.18,-1.552,.39,.008,.012,'#896947');
 for(const a of [-1,1]){
  surface(a*3.42,1.30,-3.15,1.63,2.61,2.5,a<0?'#6b9290':'#d6af77');
  surface(a*3.42,2.63,-3.16,1.80,.17,2.69,'#7e5e46',true);
  windowSet(a*3.45,1.44,-1.84);
  const p=tube(a*2.23,1.66,-1.08,.068,3.3,'#77604d');
  p.castShadow=true;
  plant(a*2.7,-.77);
 }
 for(let i=-3;i<=3;i++)obj(i*.54,2.87-.037*Math.abs(i),-1.18,.11,.14,.026,[red,blue,gold][(i+6)%3]).rotation.z=.25*sin(i);
}
function wrestlingTable(){
 const x=0,z=.17;
 table(x,z,.36,.84,.73,'#865537');
 surface(x,.893,z,.39,.056,.76,'#ba8956',true);
 for(const side of [-1,1]){
  surface(side*.101,.934,z-side*.056,.17,.026,.30,side<0?'#633e45':'#354c59');
 }
}
function trophy(x,y,z,yaw=0,reveal=false){
 tube(x,y-.126,z,.30,.085,'#614845');
 tube(x,y-.036,z,.086,.13,'#c28a36');
 const profile=[[.041,-.02],[.065,.018],[.116,.070],[.151,.143],[.166,.234],[.157,.246],[.145,.231],[.133,.155],[.102,.086],[.018,.02]];
 if(!geo.has('championCup'))geo.set('championCup',new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32));
 const cup=obj(x,y,z,1,1,1,'#e6b94d');
 cup.geometry=geo.get('championCup');cup.rotation.y=yaw;
 for(const side of [-1,1])obj(x+.165*side,y+.149,z,.145,.16,.075,'#d6a644','ring');
}
function trophyPlaque(){
 const id='champion-engraving';
 if(!cache.has(id)){
  const a=document.createElement('canvas');a.width=960;a.height=416;
  const c=a.getContext('2d');
  c.fillStyle='#211c21';c.fillRect(0,0,960,416);
  c.strokeStyle='#e3ba63';c.lineWidth=9;c.strokeRect(23,23,914,370);
  c.fillStyle='#f9de9a';c.textAlign='center';c.textBaseline='middle';
  c.font='52px Archivo';c.fillText('CHAMPION',480,92);
  c.fillRect(224,142,512,3);
  c.font='58px Archivo';c.fillText('TAGAHUGAS NG PLATO',480,221,840);
  c.font='39px Archivo';c.fillText('ISANG LINGGO',480,315);
  const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;
  cache.set(id,new T.MeshBasicMaterial({map,toneMapped:false}));
 }
 surface(0,1.275,.80,.54,.28,.20,'#604338',true);
 obj(0,1.275,.909,.493,.214,.012,cache.get(id));
}
function cheering(a){
 const crowd=[['maya',-1.55,-.60,.31],['leo',1.56,-.65,-.29],['sam',1.19,-1.21,-.15]];
 for(const [who,x,z,y] of crowd)if(!(who==='sam'&&clock>=4.8&&clock<9)){
  cast(who,x,z,'grin',y,{wave:.64*a,waveT:clock*2.2,look:.10*sin(clock*4+x),
   arms:{abd:.20+.58*a,flex:.49,elbow:.53}});
 }
}
function grapple(rig,elbow,hand,sleeve,skin,side){
 const shoulder=rig.up[1].getWorldPosition(new T.Vector3());
 rig.up[1].visible=false;
 const segment=(a,b,width,depth,color)=>{
  const m=a.clone().lerp(b,.5),v=b.clone().sub(a);
  const part=obj(m.x,m.y,m.z,width,v.length()+.028,depth,color);
  part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 };
 segment(shoulder,elbow,.171,.165,sleeve);
 ball(elbow.x,elbow.y,elbow.z,.16,.12,.16,sleeve);
 const cuff=elbow.clone().lerp(hand,.74);
 segment(elbow,cuff,.143,.14,sleeve);
 segment(cuff,hand,.104,.10,skin);
 const fist=ball(hand.x,hand.y,hand.z,.117,.144,.112,skin);
 fist.rotation.z=-side*.26;
 ball(hand.x-side*.041,hand.y+.037,hand.z+.046,.055,.080,.061,skin).rotation.z=side*.43;
}
function match(id,start,loss,side){
 wrestlingTable();
 const press=tween(start+.16,loss),release=tween(loss,loss+.43);
 const pin=.078*press;
 const pinY=1.132-.095*press+.014*sin((clock-start)*11)*(1-press);
 const jGrip=[pin-.027,pinY,.192];
 const theirGrip=[pin+.028,pinY+.009,.207];
 const kidHands={space:'world',
   r:{at:jGrip,palm:[1,0,.10],fingers:[.24,.94,.08],elbow:[-.79,-1,.27]},
   l:[-.51,.84,.46]};
 const theirHands={space:'world',kr:1-release,
   r:{at:theirGrip,palm:[-1,0,-.10],fingers:[-.30,.93,-.04],elbow:[.82,-1,-.19]},
   l:[.54,.85,.39]};
 const kidExpr=clock<loss-.07?'worried':'grin';
 const isLolo=id==='ollie';
 const rivalExpr=id==='dad'&&release>.2?'worried':isLolo?'smile':release>.2?'wow':'grin';
 cast('kid',-.36,-.055,kidExpr,pi/2-.12,{lean:0,
  look:.13*press,hands:kidHands,arms:{abd:.17,flex:.51,elbow:.78}});
 const c=cast(id,.38+.44*release,.438,rivalExpr,
  -pi/2+.1+.19*release,{
   lean:0,hands:theirHands,
   arms:{abd:.22+.77*release,flex:.52,elbow:.56},look:.21*(1-release),...acting(id),
  },id==='sam'?.48*sin(pi*cl((clock-loss)/.72)):0);
 if(id==='sam')c.position.x+=.51*release;
 c.rotation.z=-.33*release;
 const kidRig=actors.get('kid'+kidExpr), rivalRig=actors.get(id+rivalExpr);
 const contact=new T.Vector3(pin,1.253-.188*press,.192);
 const palette={sam:['#e7dec5','#e4ad7d'],dad:['#227155','#a17753'],ollie:['#94b6cb','#d8aa86'],mom:['#ac473b','#e4aa77']};
 if(release<.30){
  grapple(kidRig,new T.Vector3(-.112,.986,.224),contact.clone().add(new T.Vector3(-.036,0,.017)),
   '#6842b6','#bd8d63',-1);
  const [sleeve,skin]=palette[id];
  grapple(rivalRig,new T.Vector3(.112,.986,.112),contact.clone().add(new T.Vector3(.037,.012,-.014)),
   sleeve,skin,1);
 }else{
  kidRig.up[1].visible=true;
  rivalRig.up[1].visible=true;
 }
 if(isLolo){
  const paper=surface(.93,1.12,.39,.38,.29,.026,'#e7d8b9');
  paper.rotation.set(-.22,-.27,-.51);
 }
 if(clock>loss+.04&&clock<loss+.31){
  const u=tween(loss+.04,loss+.31);
  cameraWiggle=Math.sin(u*11)*.045*(1-u)*side;
 }
}
let cameraWiggle=0;
function kitchen(){
 floor('#d0a578');wall('#e7ab76','#5f8d80');windowSet(-1.52,1.86,-2.29);
 surface(.53,.36,-1.88,3.54,.71,.68,'#8a593d',true);
 surface(.53,.758,-1.86,3.61,.093,.73,'#d2a374',true);
 surface(-.37,.79,-1.59,.61,.021,.26,'#566d6c');
 tube(-.37,1.00,-1.75,.045,.31,'#a2b7ad');
 for(let i=0;i<7;i++){
  const x=.17+i*.14;
  tube(x,1.076,-1.65,.096,.29,i%2?'#dbb669':'#75a38b');
 }
 table(.20,.63,2.6,.69,.89,'#95613f');
 surface(.20,.748,.63,2.62,.047,.92,'#b68457',true);
 for(let s=0;s<3;s++)for(let i=0;i<17-s*3;i++){
  const y=.80+i*.069,x=-.19+s*.37+.018*sin(i*1.33),z=.68+.043*cos(i*2);
  tube(x,y,z,.439-.014*(i%3),.048,i%3===0?'#dacd9d':'#eee3c1');
  tube(x,y+.024,z,.368,.012,'#ece2c6');
 }
 cast('kid',-.58,-.01,clock>36?'wow':'worried',.17,{hands:{l:[.35,1.02,.40],r:[-.32,.88,.37]},look:.24,lean:.12,nod:.11*sin(clock*5)});
 if(clock>36)ball(-.70,1.58,.23,.045,.095,.024,'#87d6fa').rotation.z=-.29;
 cast('mom',1.21,-.14,'grin',-.40,{sit:1,sitFix:true,hands:{r:[-.28,1.31,.40]},look:.22});
 const sip=actors.get('momgrin').hand[1].getObjectByName('grip').getWorldPosition(new T.Vector3());
 tube(sip.x+.072,sip.y+.055,sip.z+.05,.15,.22,'#e4b75e');
 obj(sip.x+.09,sip.y+.20,sip.z+.053,.024,.15,.024,'#f4efbf','box',.14,.15);
 cast('sam',-1.51,-.75,'grin',.39,{wave:.72,waveT:clock*2.3});
}
function frame(f){
 voiceTime=f/30;
 const q=championTiming.story.findLast(q=>q.start<=voiceTime);
 voiceCue=q&&voiceTime<q.start+q.dur+.09?q:undefined;
 clock=stageTime(voiceTime);
 if(!lit){initCinema();lit=true;}
 root.clear();mi=0;cameraWiggle=0;
 cam.fov=36;cam.updateProjectionMatrix();
 let focus;
 const retrospective=q?.id==='plot'&&voiceTime-q.start<1.83;
 if(retrospective){
  studioLighting('canteen');contest();wrestlingTable();
  const index=Math.min(2,Math.floor((voiceTime-q.start)*1.72));
  const [who,x,z]=[['sam',.26,.10],['dad',.25,.12],['ollie',.26,.03]][index];
  cast(who,x,z,'grin',-.18,{hands:{r:[-.38,1.34,.37]},look:.12,nod:.09*sin(clock*6)});
  focus=lookAt(.22,1.38,.06,3.69,.19,.10);
 }else if(clock<33&&q?.id!=='plot'){
  studioLighting('canteen');contest();
  if(clock<3){
   cast('kid',0,.18,'grin',.09+.13*sin(clock*3),{
    hands:{r:[-.31,1.67,.33]},wave:.28,waveT:clock*2,lean:.04*sin(clock*5),...acting('kid')});
   const hold=actors.get('kidgrin').hand[1].getObjectByName('grip').getWorldPosition(new T.Vector3());
   trophy(hold.x,hold.y+.070,hold.z+.024);
   cheering(1);
   for(let i=0;i<22;i++){
    const h=.20+((i*.49+clock*.92)%2.62),x=1.62*sin(i*3.95+clock*.45);
    obj(x,2.93-h,.66*cos(i*4.7),.06,.094,.017,[gold,red,teal,white][i%4]).rotation.z=clock*4+i;
   }
   focus=lookAt(-.1,1.51,.21,4.18-.34*tween(0,2.53),-.37+.27*tween(0,2.7),.025);
  }else if(clock<25.9){
   cheering(clock<5?.64:.28);
   const pair=clock<8.65?['sam',4.16,7.41,-1]:
    clock<13.69?['dad',8.65,12.30,1]:
    clock<18.30?['ollie',13.69,16.98,-1]:['mom',18.30,24.91,1];
   match(...pair);
   const battlePunch=tween(pair[1]+.12,pair[1]+.61);
   const showGrip=(pair[0]==='sam'||pair[0]==='dad')&&clock>pair[1]+.76&&clock<pair[1]+1.95;
   if(voiceCue?.id==='dadLine')focus=lookAt(.32,1.40,.32,4.30,-.36,.12);
   else if(voiceCue?.id==='momLine'||clock>=20.36&&clock<22.21)focus=lookAt(.50,1.41,.25,3.0,-.51,.09);
   else if(showGrip)focus=lookAt(.02,1.095,.18,2.36,.03,.35);
   else focus=lookAt(.035,1.23,.20,5.10-.29*battlePunch,.08+.20*sin(clock*.71),.22-.05*battlePunch);
  }else{
   cheering(.83);
   cast('kid',0,.19,clock<29?'grin':'wow',.06,{
    hands:{r:[-.31,1.45,.35],l:[.32,1.30,.37]},look:.13,lean:.085});
   if(clock<29){
    trophy(-.31,1.60,.55,.1);
    focus=lookAt(0,1.38,.18,3.75-.36*tween(26,27.6),-.11,.07);
   }else{
    trophy(0,1.515,.71,.01,true);
    trophyPlaque();
    focus=lookAt(0,1.46,.76,1.67-.12*tween(29,32),.002,.025);
   }
  }
 }else{
  studioLighting('kitchen');kitchen();
  if(q?.id==='plot')focus=lookAt(1.15,1.24,.02,3.35,-.22,.12);
  else focus=lookAt(.15,1.17,.27,5.85-.70*tween(37,41.7),-.13+.11*tween(34,40),.12);
 }
 cam.rotateZ(cameraWiggle);cam.updateMatrixWorld();
 cinemaRender(-new T.Vector3(...focus).applyMatrix4(cam.matrixWorldInverse).z,.85);
 g.drawImage(r.domElement,0,0,540,960);
 if(championTiming.story.length)spokenCaption();
 else if(clock<2.8)paint('Pinakamalaking pagkakamali ko?',270,744,39,white,453,8);
 if(championTiming.story.length?voiceTime>=championTiming.frames/30-.88:clock>39){
  panel(40,602,460,89,'#20283d',19);
  paint('Anong premyo ang ayaw mong mapanalunan?',270,645,25,white,416,0);
 }
}

