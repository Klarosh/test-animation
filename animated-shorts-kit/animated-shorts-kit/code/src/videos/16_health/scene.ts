function book(x,y,z,col) {
 obj(x,y,z,.49,.075,.36,col); obj(x,y+.002,z+.181,.44,.038,.012,white);
}
function floor(col='#efbd88') {
 obj(0,-.08,0,18,.15,15,col);
 for(let i=-6;i<=6;i++) obj(i*.65,.001,0,.009,.004,15,'#b79478');
 for(let i=-7;i<=7;i++) obj(0,.001,i*.65,14,.004,.009,'#b79478');
}
function wall(col,trim=teal){
 obj(0,2,-2.62,15,4.1,.22,col);
 obj(0,.48,-2.47,15,.96,.1,trim);
 obj(0,.96,-2.39,15,.08,.12,white);
}
function windowSet(x,y,z){
 obj(x,y,z,1.66,1.39,.09,white); obj(x,y,z+.057,1.5,1.24,.029,'#8cddff');
 ball(x+.31,y+.23,z+.075,.29,.29,.018,'#fff49a');
 for(let i=-1;i<=1;i++) ball(x-.36+i*.13,y-.03+cos(i)*.1,z+.08,.35,.11,.018,'#e7f9ff');
 obj(x,y,z+.09,.058,1.27,.05,white); obj(x,y,z+.09,1.53,.052,.05,white);
 for(const a of [-1,1]) {
  obj(x+a*.75,y+.03,z+.15,.31,1.58,.11,red,'box',a*.06);
  obj(x+a*.75,y-.22,z+.22,.28,.059,.025,gold);
 }
}
function breakfast(y,z){
 tube(0,y,z,.67,.047,white);
 ball(-.12,y+.073,z,.37,.18,.35,'#fffaf4');
 for(let i=0;i<2;i++){
  obj(.103+i*.09,y+.069,z,.087,.31,.087,'#c62a25','tube',pi/2);
  for(let k=-1;k<=1;k++)obj(.105+i*.09,y+.109,z+k*.06,.065,.008,.015,'#f08655','box',0,.32);
 }
}
function table(x,z,w=.96,h=.73,d=.62,col='#a35232'){
 obj(x,h,z,w,.095,d,col);
 for(const a of [-1,1])for(const b of [-1,1])obj(x+a*(w/2-.08),h*.49,z+b*(d/2-.065),.075,h,.075,'#693a2c');
}
function plant(x,z){
 tube(x,.25,z,.37,.5,'#bf6037');
 for(let i=-1;i<=1;i++) ball(x+i*.16,.62+cos(i)*.15,z,.22,.64,.23,'#329959').rotation.z=-i*.53;
}
function actor(who,x,y,z,expr,opt={},rotation=0){
 const k=who+expr;
 if(!actors.has(k))actors.set(k,buildRoblox(who,expr));
 const rig=actors.get(k);
 poseRoblox(rig,{who,t:clock,p:[x,y,z],expr,ry:rotation,blink:true,
  nod:.045*sin(clock*7),tilt:.036*sin(clock*4),look:.08*sin(clock*3),...opt});
 rig.root.position.set(x,y,z);rig.root.rotation.set(0,rotation,0);root.add(rig.root);
 return rig.root;
}
function health(x,y,z,value,color=red,label=''){
 const pos=new T.Vector3(x,y,z).project(cam);
 const xp=cl((pos.x+1)/2)*540,yp=cl((1-pos.y)/2)*960;
 const atX=Math.max(153,Math.min(387,xp)),atY=Math.max(119,Math.min(445,yp));
 const w=252,h=46;
 panel(atX-w/2,atY+4,w,h,'#1211288d',10);
 panel(atX-w/2,atY,w,h,'#fff3d2',10);
 panel(atX-w/2+3,atY+3,w-6,h-6,ink,8);
 panel(atX-w/2+8,atY+8,w-16,h-16,'#462744',6);
 if(value>0)panel(atX-w/2+8,atY+8,Math.max(4,(w-16)*value/100),h-16,color,6);
 paint(label||Math.round(value)+' / 100 HP',atX,atY+23,25,'white',w-23,5);
}
function hitLabel(text,sub,at,color,y=425){
 const age=clock-at;
 if(age<0||age>1.36)return;
 g.save();g.translate(270,y-30*ease(age/.9));
 g.globalAlpha=cl((1.36-age)*6);
 const scale=1+.23*Math.exp(-age*7)*sin(age*23);
 g.scale(scale,scale);
 paint(text,0,0,65,color,470,10);
 if(sub)paint(sub,0,43,24,'white',455,6);
 g.restore();
}
function pulseAt(at,scale=1){
 const d=clock-at;
 return d<0?0:Math.exp(-d*6)*sin(d*28)*scale;
}
function subtitle(q){
 const age=clock-q.start;
 if(age<0||age>q.dur+.095)return;
 const i=Math.max(0,q.captions.findLastIndex(k=>k[0]<=age));
 const col=['hook','one','yes','end'].includes(q.id)?gold:'white';
 paint(q.captions[i][1],259,782,44,col,450,9);
}
function message(text,top,multiple=false){
 const h=multiple?101:77;
 panel(44,top+6,452,h,'#1b14346d',22);panel(41,top,452,h,'#fff3d5',22);
 panel(56,top+13,39,39,'#ffc1d0',14);
 paint('♥',75,top+34,23,'#c33667',28,0);
 paint('CRUSH',146,top+24,16,'#ab3e66',89,0);
 const rows=multiple?text.split('|'):[text];
 rows.forEach((line,i)=>paint(line,275,top+51+i*30,25,ink,352,0));
}
function adbar(label,y){
 panel(33,y,474,82,ink,14); panel(37,y+4,466,74,'#25314e',11);
 paint(label,201,y+36,24,white,293,0);
 panel(353,y+11,139,50,gold,8);paint('▶  WATCH',422,y+37,21,ink,125,0);
 panel(45,y+67,448,6,'#596276',3);panel(45,y+67,38,6,gold,3);
}
let clock=0;
function frame(f){
 const t=clock=f/30;
 const cue=story.findLast(q=>q.start<=t);
 const lip=cue?.lip[Math.floor((t-cue.start)*30+.001)]||0;
 const mouth={talk:lip,nod:.1*lip+.055*sin(8*t),tilt:.055*sin(6*t)};
 let bar, tint=0;
 const flashing=age=>age<0||age>.56?0:.16*Math.exp(-age*3)*(1+.48*cos(age*19));
 cam.fov=36;cam.updateProjectionMatrix();root.clear();mi=0;
 scene.background=new T.Color('#72cafa');

 if(t<3){
  floor('#d0a981');wall('#f3a975');windowSet(-1.26,1.87,-2.32);
  obj(-.82,.23,-.37,3.03,.43,1.12,'#9a5436');
  obj(-.82,.49,-.37,2.98,.19,1.09,'#ffefcb');
  obj(-1.15,.60,-.37,2.31,.068,1.09,'#42a6ac');
  for(const x of [-1.91,-1.68,-1.45])obj(x,.64,-.35,.067,.025,1.09,'#72c9c1');
  obj(.64,.25,-.38,.12,.63,1.19,'#ad6942');
  ball(.27,.63,-.42,.68,.19,.73,'#fff1dc');
  table(1.41,-.84,.63,.63,.61);
  obj(1.41,.78,-.77,.26,.21,.11,ink);
  sign('6:00',1.41,.78,-.706,.212,.122,ink,mint);
  const wake=ease((t-.03)*4),shock=ease((t-.32)*7);
  const y=.50-.16*wake;
  const j=actor('kid',-.05-.29*(1-wake),y,.03,wake>.86?'wow':'worried',
   {...mouth,sit:wake,sitFix:true,lean:.12*shock,arms:{abd:.18+.94*shock,flex:.49,elbow:.77}});
  j.rotation.z=.92*(1-wake);
  point(-.46+.42*wake,1.25,0,5.18-1.37*shock-.17*ease(t/3),.17-.19*shock,.12-.15*shock);
  cam.rotateZ(pulseAt(.38,.057));
  if(t>.21)bar=[0,2.07+(y-.34)*.55,.07,15,pink];
  tint=flashing(t-.38)*.50;
 }else if(t<7){
  const elapsed=t-3,which=Math.min(3,Math.floor(elapsed)),u=elapsed-which;
  const [who,expr,value,col,bg,az]=[
   ['maya','grin',84,mint,'#f4ae68',-.26],
   ['leo','worried',27,gold,'#6acce0',.34],
   ['nina','smile',63,'#58ddb0','#f3a6ae',-.24],
   ['sam','wow',7,pink,'#f6c76b',.31],
  ][which];
  floor('#d6ae8c');wall(bg,which%2?blue:teal);windowSet(which%2?1.4:-1.2,1.88,-2.31);
  plant(which%2?-1.13:1.10,-1.18);
  for(let i=0;i<3;i++)book(which%2?1.1:-1.1,.57+i*.074,-.75,[gold,blue,pink][i]);
  table(which%2?1.10:-1.10,-.81,.65,.49,.57);
  actor(who,0,0,0,expr,{tilt:.10*sin((u+.11)*7),wave:which===0?.60:0,waveT:4*u,
   arms:which===3?{abd:.81,flex:.61,elbow:.65}:undefined,lean:.09*sin(u*4)},az*.46);
  point(0,1.15,0,4.65-.43*ease(u),az-.24*u,.04);
  bar=[0,1.87,0,value,col];
 }else if(t<12){
  const mom=t>=9.42,damage=11.10;
  floor();wall('#ffbd7d');windowSet(-1.82,1.84,-2.32);
  obj(.47,.45,-1.86,3.18,.82,.76,'#9f4e33');
  obj(.47,.91,-1.84,3.26,.09,.79,'#f7c582');
  for(let i=-1;i<=1;i++){
   obj(.43+i*.96,.45,-1.46,.84,.58,.06,'#ce7344');
   ball(.51+i*.96,.63,-1.42,.095,.095,.07,gold);
  }
  tube(1.25,1.03,-1.85,.28,.21,blue);
  for(let i=0;i<7;i++)tube(.27,.96+i*.042,-1.74,.48-i*.008,.046,i%2?'#fff1cb':'#acd6e8');
  obj(.02,1.01,-1.88,.57,.08,.31,'#5b7c89');
  obj(.04,1.10,-2.03,.054,.26,.054,'#a9e4ed');
  table(0,.72,2.34,.77,1.02);
  breakfast(.84,.79);
  const eat=ease((t-7.07)*5)*(1-ease((t-7.61)*5)),hand=.92+.43*eat;
  obj(-.24,hand,.54,.38,.026,.035,'#cadfe4');ball(-.07,hand+.032,.54,.11,.065,.096,white);
  actor('kid',mom?-.28:0,0,0,mom?'worried':t<7.56?'smile':'grin',
   {sit:1,sitFix:true,...(!mom?mouth:{}),hands:{r:[-.36,hand,.48]},lean:mom?-.11:.09*sin(t*7)},mom?.16:.02);
  if(mom)actor('mom',.74,0,-.59,'angry',{...mouth,hands:{r:[-.51,1.37,.35]},lean:.12},-.22);
  point(mom?.15:0,mom?1.15:1.12,0,mom?4.84:4.21-.29*ease((t-7)/2),mom?-.19:.21,.12);
  cam.rotateZ(pulseAt(damage,.05));
  bar=[mom?-.28:0,1.77,0,15+30*ease((t-7.53)*7)-20*ease((t-damage)*9),t<damage&&t>7.54?mint:pink];
  tint=flashing(t-damage);
 }else if(t<18){
  const teacher=t>=12.23&&t<15.13,damage=14.91;
  floor('#d8a781');wall('#f0cd9e','#75b4b1');
  obj(0,1.91,-2.32,4.25,1.68,.12,'#ab6d3a');
  obj(0,1.91,-2.24,4.04,1.47,.09,'#1d6554');
  sign('QUIZ',0,2.06,-2.185,1.59,.53,'#1d6554','#fff0b3');
  if(t>=14.04)sign('100 ITEMS',0,1.57,-2.181,1.70,.28,'#1d6554','#fff0b3');
  obj(0,1.16,-2.14,4.27,.045,.14,'#b17c4b');
  windowSet(-2.79,1.89,-2.29);
  const opt={sit:1,sitFix:true,arms:{abd:.15,flex:.49,elbow:.50}};
  actor('kid',0,0,.51,t<damage?'grin':t<15.32?'worried':'wow',
   {...opt,...(!teacher?mouth:{}),lean:.12*pulseAt(damage),
    arms:t>=15.32?{abd:.78+.29*sin(t*7),flex:.56,elbow:.81}:opt.arms},.06);
  table(0,1.07,1.05,.75,.60);book(-.19,.84,1.20,blue);
  obj(.20,.825,1.24,.075,.01,.26,white,'box',0,.17);
  for(const side of [-1,1]){
   actor(side<0?'leo':'sam',side*1.14,0,-.52,t<damage?'smile':'worried',opt,side*-.16);
   table(side*1.14,-.04,.81,.72,.54);book(side*1.14,.80,-.06,side<0?red:teal);
  }
  actor('nina',.36,0,-1.62,'smile',teacher?{...mouth,hands:{r:[-.55,1.53,.27]},lean:.10}:{},-.16);
  if(teacher){
   point(.23,1.48,-1.28,4.42-.24*ease((t-12.2)/2.7),-.14,.13);
   bar=undefined;
  }else{
   point(0,1.11,.51,t<12.23?4.7:4.08-.52*ease((t-15.1)*2),.14,.07);
   cam.rotateZ(pulseAt(15.18,.083));
   bar=[0,1.76,.51,25-24*ease((t-damage)*12),pink];
  }
  tint=flashing(t-damage)+flashing(t-15.52)*.74+flashing(t-16.63)*.63;
 }else{
  const fall=ease((t-24.22)*2.05),heal=20.60,damage=24.17,over=t>=25.16;
  floor('#dab58a');wall('#e6a87c','#427893');windowSet(-1.42,1.84,-2.34);
  obj(1.04,1.15,-1.91,1.83,.65,.23,'#986348');
  for(const side of [-1,1])ball(1.04+side*.48,1.27,-1.755,.10,.10,.06,gold);
  for(let i=0;i<4;i++)book(-1.05,.57+.074*i,-1.48,[blue,gold,teal,red][i]);
  table(-1.07,-1.53,.68,.51,.64);
  const glee=cl((t-heal)*3)*(1-fall),hold=1-fall;
  const j=actor('kid',.38*fall,.06+.19*fall+.20*glee*Math.abs(sin(7*(t-heal))),0,
   t<heal?'smile':t<22.5?'grin':t<damage?'worried':'wow',
   {...(cue?.id==='yes'||cue?.id==='end'?mouth:{}),look:hold*.28,
    hands:fall<.23?{l:[.36,.99+.13*glee,.41]}:undefined,
    arms:{abd:.31+.75*glee+.52*fall,flex:.36,elbow:.51},lean:.11*glee},-.14);
  j.rotation.z=-1.49*fall;
  const phoneY=1.09+.14*glee-.78*fall;
  const phoneX=.36+.59*fall;
  obj(phoneX,phoneY,.48,.235,.424,.064,ink,'box',-.10+1.17*fall);
  obj(phoneX,phoneY,.516,.193,.355,.01,over?'#28334d':'#50bcb8','box',-.10+1.17*fall);
  if(!over&&fall<.13)ball(phoneX,phoneY+.075,.527,.076,.073,.018,'#ffe3ec');
  point(.11+.90*fall,1.14-.56*fall,0,4.55+.20*fall-.40*glee,-.16+.27*fall,.14+.13*fall);
  cam.rotateZ(pulseAt(damage,.12));
  if(!over)bar=[.20*fall,1.99-.23*fall,0,
   1+99*ease((t-heal)*6)-100*ease((t-damage)*9),t>=heal&&t<damage?mint:pink];
  if(t>=damage&&t<25.16)tint=flashing(t-damage)*1.55;
 }

 r.render(scene,cam);g.drawImage(r.domElement,0,0,540,960);
 const shade=g.createRadialGradient(270,435,205,270,435,600);
 shade.addColorStop(0,'#22113700');shade.addColorStop(1,'#1d103670');
 g.fillStyle=shade;g.fillRect(0,0,540,960);
 if(tint)panel(0,0,540,960,'rgba(240,30,54,'+tint+')',0);
 if(bar)health(...bar);
 hitLabel('+30 HP','',7.56,mint,428);
 if(t<12)hitLabel('−20 HP','EMOTIONAL DAMAGE',11.10,pink,425);
 hitLabel('−24 HP','',14.91,pink,416);
 if(t>=18.25&&t<20.63)message('Hi, Jepoy!|May sasabihin sana ako…',653,true);
 hitLabel('+99 HP','FULL HEALTH',20.60,mint,421);
 if(t>=22.56&&t<24.29)message('Single ba yung tropa mo?',667);
 hitLabel('−9999 HP','CRITICAL DAMAGE',24.17,pink,380);
 if(t>=25.16){
  panel(0,0,540,960,'#171329ca',0);
  paint('GAME OVER',270,292+6*pulseAt(25.16),77,pink,474,12);
  paint('0 / 100 HP',269,357,29,white,285,5);
  if(t>=25.94){
   const alpha=ease((t-25.94)*9);
   g.save();g.globalAlpha=alpha;adbar('REVIVE JEPOY?',493-16*(1-alpha));g.restore();
  }
 }
 if(cue&&!(cue.id==='crush'||cue.id==='friend'))subtitle(cue);
}
