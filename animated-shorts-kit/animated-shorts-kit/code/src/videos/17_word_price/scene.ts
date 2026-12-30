import retentionEdit from './retention-edit.json';
import wordTickEdit from './word-tick-edit.json';
let clock=0;
declare const __JEPOY_ONLY__:boolean;
declare const __ELEVEN_CAST__:boolean;
declare const __CINEMA__:boolean;
declare const __WRITE_BEAT__:boolean;
declare const __RETENTION__:boolean;
declare const __WORD_TICKS__:boolean;
const wordTickFrames=Object.values(wordTickEdit.cueFrames).flat();
const skyBlue='#8bd5f6', violet='#8b5ce9', green='#177e62';
const pesos=n=>'₱'+n;
function tw(a,b){return ease((clock-a)/(b-a));}
function bump(at,strength=.05){
 const dt=clock-at;return dt<0?0:strength*sin(dt*27)*Math.exp(-dt*6);
}
function mark(text,y=780,col='white',size=44){
 paint(text,261,y,size,col,450,9);
}
const dialogueBubbles={
 rule:{x:285,y:295,w:390},
 vendor:{x:357,y:359,w:225},
 vendor2:{x:335,y:351,w:310},
 teacher:{x:295,y:348,w:201},
 prayer:{x:285,y:338,w:421},
 louder:{x:334,y:355,w:261},
};
function dialogueBubble(q,age){
 const {x,y,w}=dialogueBubbles[q.id];
 const lines=q.captions.map(row=>row[1]);
 const h=lines.length>1?95:67,top=y+7*(1-ease(age*10));
 const left=x-w/2, tail=Math.min(w-53,w*.72);
 g.save();
 g.globalAlpha=Math.min(1,age*12,(q.dur+.08-age)*14);
 panel(left+3,top+5,w,h,'#1b14346b',19);
 panel(left,top,w,h,ink,19);panel(left+3,top+3,w-6,h-6,'#fff6de',16);
 g.fillStyle=ink;
 g.beginPath();g.moveTo(left+tail-15,top+h-4);g.lineTo(left+tail+10,top+h-4);
 g.lineTo(left+tail+15,top+h+17);g.closePath();g.fill();
 g.fillStyle='#fff6de';
 g.beginPath();g.moveTo(left+tail-12,top+h-7);g.lineTo(left+tail+7,top+h-7);
 g.lineTo(left+tail+10,top+h+10);g.closePath();g.fill();
 for(let i=0;i<lines.length;i++)paint(lines[i],x,top+h/2+(i-(lines.length-1)/2)*30,29,ink,w-26,0);
 g.restore();
}
function person(who,x,z,expr,opt={},rot=0,y=0){
 return actor(who,x,y,z,expr,opt,rot);
}
function wallet(balance){
 panel(138,105,264,91,'#20143361',18);
 panel(135,100,270,88,ink,18);
 panel(142,107,256,74,balance>0?'#33465e':'#52223f',13);
 paint('BAON',270,128,18,white,182,0);
 paint(pesos(balance),270,157,48,balance>0?gold:pink,215,0);
}
function chargeTag(amount,at,x=270,y=322,words=0){
 const age=clock-at;
 const hold=words?.68:1.05;
 if(age<0||age>hold)return;
 const scale=1+.28*Math.exp(-age*7)*sin(age*22);
 g.save();g.globalAlpha=cl((hold-age)*8);
 g.translate(x,y-31*ease(age));g.scale(scale,scale);
 paint('−'+pesos(amount),0,0,61,pink,433,11);
 if(words){
  panel(-105,35,210,37,'#142638',9);
  paint(words+' SALITA × '+pesos(retentionEdit.pricePerWord),0,54,19,'#fff6db',191,0);
 }
 g.restore();
}
function toast(title,label,y=477){
 panel(52,y+6,436,100,'#1e133a81',20);
 panel(47,y,446,99,ink,20);
 panel(55,y+8,430,82,'#482646',14);
 paint(title,270,y+33,29,pink,407,0);
 paint(label,270,y+66,22,white,409,0);
}
function bench(x,z,w,col){
 const h=.48;
 obj(x,h,z,w,.084,.37,col);
 for(const side of [-1,1])obj(x+side*(w/2-.13),h*.48,z,.085,h,.29,'#825036');
}
function siomai(x,y,z){
 ball(x,y,z,.20,.15,.19,'#ffd27a');
 for(let j=0;j<4;j++){
  const a=j*pi/2;ball(x+cos(a)*.048,y+.052,z+sin(a)*.052,.092,.078,.09,'#ffe39c');
 }
 ball(x,y+.10,z,.062,.04,.054,'#c67243');
}
function bowl(x,y,z){
 tube(x,y,z,.53,.055,'#efefe2');
 for(let i=0;i<3;i++)siomai(x-.16+i*.16,y+.084,z+(i===1?-.067:.045));
}
function poster(){
 obj(0,1.93,-2.37,3.95,1.51,.15,'#a05f31');
 obj(0,1.93,-2.275,3.75,1.32,.075,'#1e6455');
 if(!__CINEMA__)sign('ATTENDANCE',.24,2.10,-2.224,2.05,.42,'#1e6455','#ffeac4');
 obj(.04,1.72,-2.219,1.69,.021,.017,'#b3e0ad');
 for(let i=0;i<3;i++) obj(-.58+i*.55,1.54,-2.218,.35,.024,.017,'#84bba6');
 obj(0,1.17,-2.20,3.98,.053,.19,'#9a5f32');
}
function frame(f){
 if(__CINEMA__&&!cinemaRender)initCinema();
 const t=clock=f/30, q=story.findLast(q=>q.start<=t);
 const age=q?t-q.start:0, lip=q?.lip[Math.floor(age*30+.001)]||0;
 const speaking=id=>q?.id===id&&age<q.dur;
 const talking={talk:lip,nod:.095*lip+.041*sin(7*t),tilt:.055*sin(5*t)};
 const inKitchen=t<8.47,inCanteen=t>=8.47&&t<15.33;
 const writing=__WRITE_BEAT__&&t>=24.35&&t<25.59;
 const [baonCharge,whatCharge,grabeCharge]=retentionEdit.charges;
 const firstCharge=__RETENTION__?baonCharge.frame/30:2.18;
 const secondCharge=__RETENTION__?whatCharge.frame/30:__ELEVEN_CAST__?7.92:7.38;
 const lastCharge=__RETENTION__?grabeCharge.frame/30:19.24;
 const first=1-tw(firstCharge,firstCharge+.27),second=1-tw(secondCharge,secondCharge+.26),last=1-tw(lastCharge,lastCharge+.25);
 const chargedWords=__WORD_TICKS__?wordTickFrames.filter(frame=>f>=frame).length:
  retentionEdit.charges.filter(charge=>f>=charge.frame).reduce((n,charge)=>n+charge.words,0);
 const balance=__RETENTION__?retentionEdit.startingBalance-chargedWords*retentionEdit.pricePerWord:
  Math.round(550-200*(1-first)-200*(1-second)-150*(1-last));
 cam.fov=36;cam.updateProjectionMatrix();root.clear();mi=0;
 scene.background=new T.Color(skyBlue);
 let focus=new T.Vector3(0,1.2,0),dof=1;

 if(inKitchen){
  floor();wall('#ffbd7d');windowSet(-1.73,1.89,-2.36);
  obj(.57,.44,-1.82,3.26,.78,.72,'#9f4e33');
  obj(.57,.85,-1.82,3.31,.09,.78,'#f7c582');
  for(let i=-1;i<=1;i++){
   obj(.48+i*.99,.45,-1.43,.82,.61,.059,'#ce7344');
   ball(.69+i*.99,.60,-1.39,.089,.089,.08,gold);
  }
  plant(-.77,-1.75);tube(1.22,1.00,-1.73,.30,.21,'#5fa8bb');
  for(let i=0;i<4;i++)tube(.86,.93+i*.049,-1.71,.43,.064,'#ffffed');
  obj(-.51,.91,-1.68,.42,.10,.26,'#b85a35');
  table(-.3,.69,2.85,.72,.89);bench(-.3,-.30,1.81,'#a35d3b');
  breakfast(.80,.70);
  const large=tw(2.16,2.45);
  const focusMom=__ELEVEN_CAST__ ? tw(2.46,2.64)*(1-tw(5.36,5.54)) :
   tw(2.91,3.10)*(1-tw(4.84,5.08));
  const kidSpeech=speaking('baon')||speaking('what');
  const kidFace=t<2.18?'smile':t<3.07?'wow':t<5.04?'worried':'wow';
  const momLift=__RETENTION__?tw(2.46,3.05)*(1-tw(4.69,5.38)):1;
  const momHandY=1.05+.32*momLift+.04*sin(4*t);
  person('kid',-.29,-.14,kidFace,{
   sit:1,sitFix:true,lean:.06-.13*large,look:.11+.24*focusMom,
   arms:{abd:.31+.63*large,flex:.53,elbow:.63},...(kidSpeech?talking:{}),
   ...(__RETENTION__?{look:.11+.24*focusMom-.16*tw(5.1,5.6),tilt:.06*sin(5*t)+bump(firstCharge,.11)}:{})},-.075);
  person('mom',.93,-.59,t<3?'smile':'grin',{
   hands:{l:[.44+.04*momLift,momHandY,.22+.06*momLift]},lean:.065,look:-.15,...(speaking('rule')?talking:{})},-.29);
  obj(1.32,momHandY-.012,-.27,.235,.139,.027,'#b8e39c','box',-.13,.11).rotation.z=-.25;
  point(-.17+.94*focusMom,1.08+.15*focusMom,-.05,4.75-.55*large-.36*focusMom,.08-.17*focusMom,.11);
  if(__CINEMA__){
   studioLighting('kitchen');
   cinemaKitchen();
   for(let i=0;i<3;i++)banknote(.22+i*.12,.805+i*.003,.85-i*.055,.18-.19*i);
   if(t>=2.17&&t<2.59){
    const rise=sin(pi*tw(2.17,2.58));
    banknote(.25+.32*rise,.84+.16*rise,.83,.25+rise);
    point(.23,.81,.65,1.88-.14*rise,-.13,.69);
    focus.set(.27,.84,.81);
   }else if(focusMom>.44){
    point(.90,1.40,-.48,3.75-.23*tw(2.58,5.47),-.24,.085);
    focus.set(.92,1.48,-.55);
   }else{
    const look=tw(5.48,5.75);
    point(-.30,1.10+.06*look,.02,4.08-.26*tw(.10,1.97)-.36*look,.26-.39*look,.10);
    focus.set(-.31,1.35,-.06);
   }
  }
  cam.rotateZ(bump(firstCharge)+bump(secondCharge));
 }else if(inCanteen){
  floor('#dcad79');
  wall('#edb45f','#0c9383');
  obj(0,1.85,-2.20,3.96,1.76,.17,'#326269');
  obj(0,1.80,-2.08,3.75,1.52,.057,'#814125');
  for(let i=0;i<5;i++){
   const x=(i-2)*.76;
   obj(x,2.59,-1.95,.79,.24,.47,i%2?white:red,'box',-.23);
   obj(x,2.45,-1.74,.77,.15,.065,i%2?white:red);
  }
  sign('SIOMAI',-.04,2.17,-2.024,1.82,.34,'#ffd368',ink);
  for(const x of [-1.89,1.89])obj(x,1.65,-1.87,.105,1.85,.19,'#ac632f');
  obj(.08,.44,-.40,3.91,.86,.66,'#687f6a');
  obj(.08,.88,-.39,4,.11,.74,'#e7ae69');
  for(let i=-3;i<=3;i++)obj(i*.53,.44,-.046,.46,.76,.04,i%2?'#258776':'#379681');
  plant(2.27,-1.62);
  const stack=tw(12.68,14.39),jolt=tw(13.60,14.44),reach=tw(10.89,11.34)*(1-tw(13.65,14.14));
  const vendorGest=__RETENTION__?tw(9.63,10.10)*(1-tw(10.46,11.01))+.69*tw(12.57,13.39)*(1-tw(14.06,14.67)):0;
  if(__WORD_TICKS__){
   bowl(.48,.97,-.33);
   cleanSiomaiStack();
  }else{
   bowl(.70,.97,-.38);
   for(let i=0;i<5;i++)if(stack>i/5)bowl(.71+(i%2)*.03,.972+.12*i,-.16+(i%2)*.08);
  }
  person('ollie',.76,-.92,t<12.63?'smile':'grin',{
   lean:.07+.08*vendorGest,look:-.18-.10*vendorGest,
   hands:__WORD_TICKS__?{
    r:[-.36,.99+.09*vendorGest,.27],
    l:[.43,1.06+.18*stack,.30],
   }:{r:[-.42+.07*vendorGest,.99+.21*stack+.15*vendorGest,.45+.07*vendorGest]},
   ...((speaking('vendor')||speaking('vendor2'))?talking:{})},-.28);
  const kid=person('kid',-.92,0,t<13.35?'smile':'wow',{
   lean:.18*reach-.12*jolt,look:.23,
   hands:{l:[.41+reach*.21,1.09+.2*reach+(__RETENTION__?.08*reach*sin(10*t)-.10*jolt:0),.28]},
   arms:{abd:.21+.39*jolt,flex:.61,elbow:.59}},.51-.58*jolt);
  kid.rotation.z=.10*jolt-.07*reach;
  point(-.10,1.26,-.12,6.31-.17*reach-.34*jolt,.07-.16*reach,.13);
  if(__CINEMA__){
   studioLighting('canteen');
   cinemaCanteen();
   if(t<9.65){
    point(-.14,1.25,-.28,6.15-.41*tw(8.47,9.65),.37-.15*tw(8.47,9.65),.18);
    focus.set(.1,1.22,-.4);dof=.55;
   }else if(t<10.89){
    point(.64,1.43,-.63,3.36-.13*tw(9.62,10.89),-.24,.09);
    focus.set(.76,1.50,-.76);
   }else if(t<12.60){
    point(-.71,1.11,.01,3.63-.20*reach,.28-.12*reach,.078);
    focus.set(-.88,1.34,.03);
   }else{
    point(.07+.31*stack,1.22+.09*stack,-.28,5.68-.57*stack,-.22+.23*stack,.18);
    focus.set(.44,1.28,-.27);dof=.75;
   }
  }
  cam.rotateZ(bump(14.47));
 }else{
  const atFront=tw(21.98,23.02),big=__WORD_TICKS__?tw(28.64,28.87):tw(28.65,28.97),stage=tw(22.40,23.13);
  const paper=__WORD_TICKS__?tw(25.54,25.76):__WRITE_BEAT__?tw(25.56,25.92):tw(25.15,25.58);
  floor('#d4ae82');wall('#f6cc9d','#6ca59a');poster();windowSet(-2.65,1.88,-2.35);
  plant(2.29,-1.84);
  const focusT=(tw(15.99,16.17)*(1-tw(17.46,17.75)))+
   (tw(19.98,20.18)*(1-tw(22.48,22.90)))+
   (tw(27.11,27.37)*(1-tw(28.29,28.57)));
  const positionX=-.17-.18*atFront,positionZ=.32+.45*atFront+(writing?.07:0);
  const kidFace=t<lastCharge?'worried':t<22.8?'wow':t<25.54?'worried':'smile';
  let hands,markerTip;
  if(atFront>.6)hands={
   r:[-.27-.19*big,1.15+.04*paper+.06*big,.38],
   l:[.27+.19*big,1.15+.04*paper+.06*big,.38]
  };
  if(writing){
   const progress=cl((t-24.43)/.99);
   markerTip=writeAmen(progress);
   table(-.46,1.30,1.24,.884,.72,'#a4593c');
   hands={space:'world',
    r:{at:[markerTip[0]-.044,markerTip[1]+.116,markerTip[2]-.052],
     palm:[.2,-.74,-.5],fingers:[.42,-.23,.65],elbow:[-1,-.33,.22]},
    l:[-.13,1.01,1.20]};
  }
  person('kid',positionX,positionZ,kidFace,{
   sit:1-stage,sitFix:true,hands,lean:writing?.024:.11*sin(t*4)*atFront,
   nod:writing?.14:.04*sin(t*7),
   arms:{abd:.21+.31*bump(lastCharge,1),flex:.5,elbow:.58},
   ...(speaking('grabe')?talking:{})},-.035);
  if(markerTip){
   const grip=actors.get('kid'+kidFace).hand[1].getObjectByName('palm');
   writingMarker(markerTip,grip.getWorldPosition(new T.Vector3()));
  }
  if(atFront>.5&&paper>.05) {
   const cardW=(.65+.52*big)*paper,cardH=(.30+.32*big)*paper;
   if(__WRITE_BEAT__)heldAmen(positionX,1.19+.02*paper+.06*big,positionZ+.414,cardW,cardH);
   else sign('AMEN',positionX,1.19+.02*paper+.06*big,positionZ+.414,cardW,cardH,'#fff2bf',ink);
  }
  table(-.17,.91-2.44*atFront,1.08,.71,.72,'#a4593c');
  if(atFront<.6)book(-.33,.79,.98-.48*atFront,blue);
  else book(-.25,.81,-1.21,blue);
  const teachT=speaking('teacher')||speaking('prayer')||speaking('louder');
  const teacherHandY=__RETENTION__?1.01+.43*focusT+.07*lip:1.31+.22*focusT;
  const teacherGesture=__WORD_TICKS__?tw(20.19,20.70)*(1-tw(21.19,22.39)):0;
  person('nina',.59,-1.28,'smile',{lean:.08+(__RETENTION__?.04*focusT:0),look:-.24,
   hands:__WORD_TICKS__?{
    r:[-.32-.035*teacherGesture,1.01+.19*teacherGesture,.22+.12*teacherGesture],
    l:[.30,.98+.034*sin(4*t),.18],
   }:{r:[-.49,teacherHandY,.29+.09*focusT]},...(teachT?talking:{})},-.25);
  for(const side of [-1,1]){
   const x=side*1.19;
   person(side<0?'maya':'sam',x,-.42,atFront>.2?'wow':'smile',{
    sit:1,sitFix:true,look:-.19*side-.12*side*big,tilt:.044*sin(t*6+side)},-.16*side);
   table(x,.10,.8,.66,.57);book(x,.74,.20,side<0?teal:red);
  }
  const dist=(4.58+.21*focusT-.27*atFront+.52*big);
  point(-.04-.27*atFront+.69*focusT,1.14+.29*focusT+.11*atFront,.27-1.12*focusT+.31*atFront,
   dist,.07-.19*focusT,.095);
  if(__CINEMA__){
   studioLighting('school');
   cinemaSchool();
   if(writing){
    point(-.50,.94,1.28,2.58-.10*tw(24.35,25.55),pi-.085,1.505);
    focus.set(-.50,.96,1.32);dof=.55;
   }else if(t<16.27){
    point(-.04,1.03,-.11,5.68-.25*tw(15.33,16.27),.40,.24);
    focus.set(.05,1.25,-.20);dof=.62;
   }else if(focusT>.40){
    point(.56,1.37,-.93,3.82-.13*focusT,-.22,.11);
    focus.set(.61,1.51,-1.20);
   }else if(t<21.98){
    point(-.16,1.12,.43,3.98-.44*tw(17.70,19.50),.10-.18*tw(18,19.40),.12);
    focus.set(-.17,1.27,.37);
   }else{
    point(-.31,1.25,.66,4.12+.29*big,.12-.18*big,.10);
    focus.set(-.34,1.42,.90);
   }
  }
  cam.rotateZ(bump(lastCharge)+bump(28.77,.083));
 }
 if(__CINEMA__){
  cam.updateMatrixWorld();
  cinemaRender(-focus.applyMatrix4(cam.matrixWorldInverse).z,dof);
 }else r.render(scene,cam);
 g.drawImage(r.domElement,0,0,540,960);
 const shade=g.createRadialGradient(270,442,180,270,442,624);
 shade.addColorStop(0,'#21133800');shade.addColorStop(1,'#1d103664');
 g.fillStyle=shade;g.fillRect(0,0,540,960);

 if(t<23.3||t>(__WRITE_BEAT__?25.59:24.68)){
  if(__CINEMA__)walletCinema(balance);else wallet(balance);
 }
 if(!__RETENTION__&&t>=4.24&&t<(__ELEVEN_CAST__?5.54:5.18)){
  panel(150,211,240,45,ink,11);paint('₱50 / SALITA',270,234,26,gold,218,0);
 }
 if(__WORD_TICKS__){
  const wordCue=Object.entries(wordTickEdit.cueFrames).find(([,ticks])=>f>=ticks[0]&&f-ticks.at(-1)<11);
  if(wordCue){
   const [id,ticks]=wordCue,index=ticks.findLastIndex(frame=>frame<=f);
   const paid=story.find(cue=>cue.id===id).captions.map(caption=>caption[1]).join(' ').split(' ')[index];
   wordDebit(paid,(f-ticks[index])/30);
  }
 }else{
  chargeTag(200,firstCharge,261,347,__RETENTION__?baonCharge.words:0);
  if(inKitchen)chargeTag(200,secondCharge,269,346,__RETENTION__?whatCharge.words:0);
  chargeTag(150,lastCharge,262,370,__RETENTION__?grabeCharge.words:0);
 }
 if(t>=23.37&&t<(__WRITE_BEAT__?24.35:24.80))toast('KULANG ANG BALANCE','BALANCE  ₱0');
 const chargedPhrase=__RETENTION__&&q&&retentionEdit.charges.find(charge=>charge.cue===q.id);
 if(chargedPhrase&&t<chargedPhrase.frame/30+.33){
  if(__WORD_TICKS__)tickCaption(q,f);
  else mark(q.captions.map(caption=>caption[1]).join(' '),701,gold,40);
 }else if(q&&age<q.dur+.06&&__JEPOY_ONLY__&&dialogueBubbles[q.id]){
  dialogueBubble(q,age);
 }else if(q&&age<q.dur+.06&&__CINEMA__){
  wordCaption(q,age);
 }else if(q&&age<q.dur+.06){
  const index=Math.max(0,q.captions.findLastIndex(caption=>caption[0]<=age));
  mark(q.captions[index][1],778,['baon','what','grabe'].includes(q.id)?gold:'white');
 }
}
