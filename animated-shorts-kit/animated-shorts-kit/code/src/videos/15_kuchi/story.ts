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
function person(x,y,k,t,ghost,unmasked=false){
 at(x,y,k);let walk=S(t*10)
 oval(0,0,85,10,'#08040bc9')
 for(let i of [-1,1]){
 let u=i*(20+walk*5),v=-9-Math.max(0,i*walk)*18*(ghost?0:1)
 line(i*18,-110,u,v,ink,ghost?13:23);oval(u,v,18,9,ink)
 if(!ghost)line(u-12,v+6,u+13,v+6,'#92818d',4)
 }
 at(0,ghost?S(t*3)*2:-Math.abs(walk)*6,1)
 if(ghost){
 path('M-80 -238 Q-88 -345 0 -340 Q89 -340 87 -220 L104 -110 Q70 -131 59 -165 L50 -130 H-74 L-90 -110Z',ink,3,'#be2437')
 for(let i of [-1,1]){
 line(i*36,-184,i*56,-99,'#71081c',25);oval(i*56,-91,12,14,'#d39492',3)}
 path('M-40 -194 L-62 -51 Q-14 -39 62 -51 L37 -192Z',grad(-64,0,65,0,'#fa1a27','#8a0719','#3c0514'),4)
 path('M-27 -192 L0 -139 L28 -192','#280817')
 for(let j=0;j<3;j++)oval(6,-129+j*25,4,4,ink)
 at(0,-238,.396)
 c.beginPath();c.ellipse(0,-56,241,310,0,0,pi*2);c.clip()
 c.translate(-270,-410);portrait(9.76+.21*S(t*3),true,unmasked?1:0);end()
 }else{
 for(let i of [-1,1]){
 let arm=i*57+walk*6;line(i*34,-174,arm,-100+i*walk*10,'#171221',32);oval(arm,-88+i*walk*10,13,14,'#e2a396',4)}
 path('M-48 -170 Q0 -223 48 -170 L51 -91 H-51Z',grad(-50,0,50,0,'#a61d37','#2c2032','#121123'),5)
 oval(0,-244,78,79,'#efb5a8',5)
 path('M-77 -227 L-92 -274 L-75 -269 L-83 -311 L-59 -303 Q-33 -347 34 -321 L62 -330 L56 -309 Q99 -296 75 -222 L57 -229 L34 -200 L23 -211 L-4 -191 L-43 -215Z','#110d1a',4,'#c32940')
 path('M-64 -195 Q0 -168 64 -195 Q78 -150 0 -124 Q-75 -146 -64 -195Z','#312337',5)
 }
 end();end()
}
const cam=new PerspectiveCamera(62,9/16,.1,100)
const grain=document.createElement('canvas');grain.width=grain.height=600
let gc=grain.getContext('2d'),pixels=gc.createImageData(600,600)
for(let i=0;i<pixels.data.length;i+=4){pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.random()*255;pixels.data[i+3]=14}
gc.putImageData(pixels,0,0)
function portrait(t,g,drop=0,sleep=false,voice=0,smile=1){
 let q=t-(g?9.28:3.86),r=g?.86+q*.22:1.16+q*.14
 at(270+12*S(t*4),411+8*S(t*6),r,g?.18*q:-.075)
 let hair=grad(-215,0,218,0,'#627da2','#192235','#060711','#030308','#661314')
 oval(0,278,302,166,grad(-300,0,300,0,'#52637a',g?'#820918':'#171a26','#050307'))
 if(g)box(-248,-51,496,349,hair)
 oval(0,-69,249,276,hair)
 let skin=c.createRadialGradient(-117,53,10,-55,27,274)
 ;['#ffe3cc','#c58e7a','#573847','#150e20'].forEach((a,i)=>skin.addColorStop(i/3,a))
 oval(0,-18,212,222,skin)
 glow(-160,-55,180,'#699ddb91');glow(174,68,124,'#ff3a1966')
 for(let side of [-1,1]){
 at(90*side,-14,1,side*(g?-.12:.14))
 glow(0,0,107,g?'#060412ff':'#392033e8')
 let b=sleep?.038:g? .67-.18*q:1-.94*Math.exp(-((q-.49)**2)/.002)
 c.scale(1,b)
 oval(0,0,63,62,grad(-22,-63,0,60,'#272033','#b2bfd3','#fff2dc'),5)
 let u=g?-side*6:24*Math.tanh(14*(q-.73))
 oval(u,3,27,31,grad(0,-23,0,30,ink,ink,g?'#c52511':'#507997'),3)
 oval(u,2,17,21,'#000108');oval(u-9,-10,6,7,'white');oval(u+12,11,2,3,'#fff')
 path('M-66 1 Q-61 -79 4 -65 Q50 -64 67 -8 Q52 -39 6 -50 Q-41 -58 -66 1',ink)
 end()
 at(93*side,-96,1,side*(g?-.16:.38));path('M-66 6 Q-6 -28 67 7 Q0 -5 -66 16',ink);end()
 }
 oval(0,60,21,13,grad(0,47,0,74,'#ffd2a7','#633740'))
 if(g){
 if(drop>0){
 at(0,120,.52+.48*smile)
 c.scale(1,.44+.56*smile+voice*.34)
 path('M-171 -61 Q0 44 171 -61 Q0 99 -171 -61Z','#1b0208',14,'#6c0d1c')
 path('M-170 -62 Q0 32 170 -62 Q0 79 -170 -62Z','#080409')
 for(let i=-9;i<=9;i++){
 let x=i*15,y=-11-44*(x/160)**2
 at(x,y,1,-x/295)
 path('M-7 0 L6 0 L5 '+(13+4*S(i*4))+' L-5 15Z',grad(0,0,0,15,'#86504b','#ffe5c1'),1,'#39111a')
 end()}
 for(let i of [-1,1]){at(0,0,1);c.scale(i,1);path('M128 -33 L151 -24 L144 -35 L178 -57 L165 -61 L191 -80 L153 -59Z','#58071a');end()}
 end()}
 if(drop<1){
 at(146*drop,334*drop,1,drop*.52)
 path('M-171 61 Q-15 15 171 61 L139 170 Q0 262 -139 170Z',grad(-150,60,135,95,'#798da9','#f6ebe0','#8c8092','#44303d'),3,'#382a36')
 for(let j=0;j<3;j++){let d='M-141 '+(82+29*j)+' q141 38 282 0';path(d,null,9,'#34253652');path(d,null,3,'#fffef988')}
 end()}
 }else oval(0,123,sleep?18:33,sleep?2:12+S(q*6)*5+voice*28,ink,3,'#884336')
 for(let j=-5;j<=5;j++){
 let x=j*40,y=-216+Math.abs(j)*9
 at(x,y,1,-j*.075+.025*S(t*3+j))
 let h=Math.abs(j)>3?(g?540:163):105+24*S(j*43)
 path('M-45 0 Q-26 -104 40 -48 Q65 22 19 '+h+' Q10 40 -45 0',grad(-40,0,42,0,'#0d101d','#263048','#0b0c17','#04050b'))
 end()}
 end()
}

function street(t,travel=0){
 const vp=415, f=604, dark='#060915'
 box(0,0,540,960,grad(0,0,0,430,'#03050d','#122038','#54647e'))
 glow(243,237,137,'#bfd8ff45')
 oval(243,237,20,20,'#bdcde8')
 for(let j=0;j<17;j++){
  let y=350+29*S(j*15)
  box(32*j,y,34,421-y,'#202f47')
  for(let i=0;i<3;i++)box(32*j+i*9,y+12,5,8,i==j%5?'#eabe8c':'#354458')
 }
 box(0,vp,540,545,grad(0,vp,0,945,'#56677b','#19293f','#090e1b','#03060e'))
 for(let sign of [-1,1]){
  at(270,vp,1);c.scale(sign,1)
  for(let j=1;j<=9;j++){
   let z=(4*j+sign-travel),x=1.52*f/z,y=1.47*f/z
   if(z<2.9||z>26)continue
   let hue=j%3==1?'#ff2c19':'#ff9647'
   c.save();c.translate(x,y*1.73);c.scale(.24,1)
   glow(0,0,y*1.39,hue+'72');end()
   for(let k=0;k<42;k++){
    let v=.99+1.9*k/42
    box(x+x*.16*S(k*7.21+j),y*v,(.08+.075*S(1.2*k))*x,1.1,hue+(k%3?'57':'ab'))
   }
  }
  for(let j=0;j<170;j++){
   let y=12+(j*53.26+travel*6)%525
   box(135+136*S(j*76.43),y,1+y*.076,1,j%3?'#00051572':'#94c7ff21')
  }
  for(let j=10;j>=1;j--){
   let z=j*4+sign-travel
   if(z<.8)continue
   let n=f/z,b=f/(z+4),h=4.1+1.45*S(3.54*j+sign),lit=j%3==1
   function wall(x,y,Y,fill){
    c.beginPath();c.moveTo(n*x,n*y);c.lineTo(b*x,b*y);c.lineTo(b*x,b*Y);c.lineTo(n*x,n*Y);c.closePath();c.fillStyle=fill;c.fill()
   }
   wall(2,-h,1.48,grad(2*b,0,2*n,0,'#1e2435','#090b16'))
   wall(1.83,-h,-h+.14,dark)
   wall(1.79,-1.56,-1.4,'#080a10')
   wall(1.75,-1.41,-1.37,lit?'#922329':'#735039')
   wall(1.98,-1.22,1.43,j%2?'#101525':'#271921')
   if(z<19){
    for(let k=0;k<18;k++)wall(1.97,k*.144-1.16,k*.144-1.14,'#000513')
    for(let k=0;k<7;k++){
     let a=f/(z+k*.53)
     box(a*2,-2.56*a,a*.079,.61*a,k%3==0?'#422c2b':'#090d17')
    }
   }
   wall(1.64,1.39,1.47,'#283047')
   wall(1.59,1.48,1.52,'#01050a')
   wall(1.51,1.52,1.537,'#a9c6e77d')
   at(0,0,n/100)
   box(194,-h*100,120,h*100+145,dark)
   box(195,-h*100,3,h*100+145,'#313143')
   if(j%2==0){
    box(169,-590,10,731,dark);box(144,-382,103,7,dark)
    for(let k=0;k<4;k++){
     let a=147+k*23
     c.beginPath();c.moveTo(a,-380)
     c.quadraticCurveTo(a*(1+z/(z+8))/2,-255*(1+z/(z+8))/2,a*z/(z+8),-380*z/(z+8))
     c.lineWidth=1.25;c.strokeStyle=dark;c.stroke()
    }
    c.beginPath();c.moveTo(178,-355);c.quadraticCurveTo(0,-177,-233,-335);c.stroke()
   }
   if((j==2||j==5)&&sign==1){
    box(128,-32,128,174,grad(128,0,239,0,'#ed3027','#600e1b'))
    box(133,-26,101,75,'#abcbe7')
    for(let k=0;k<3;k++){
     box(133,k*24-7,101,4,dark)
     for(let l=0;l<7;l++)box(137+l*14,k*24-22,9,15,['#c6171c','#486184','#e1ae48'][(k+l)%3])
    }
    box(142,111,86,16,dark);box(193,60,30,18,dark);box(197,63,12,4,'#9efffd')
    glow(184,12,99,'#b9eaff5a')
   }else if(lit){
    box(131,-204,55,180,dark);box(134,-201,49,173,'#cf1b11')
    at(159,-154,1);c.scale(sign,1)
    ;[...'居酒屋'].forEach((a,i)=>label(a,0,i*53,37,'#fff1da'));end()
    glow(155,-107,119,'#ff231348')
   }else{
    box(133,-144,72,5,dark);line(151,-144,151,-114,dark,3)
    at(151,-87,1,.042*S(t*2+j))
    box(-10,-34,20,68,dark)
    oval(0,0,19,29,grad(-20,0,20,0,'#ba3214','#ffeabb','#ff993e','#85090a'))
    for(let l=-4;l<=4;l++)line(-15,l*5,15,l*5,'#8e2e215a',1)
    glow(0,0,86,'#ff8a3082');end()
   }
   end()
  }
  end()
 }
 glow(270,418,156,'#85bafb47')
 for(let j=0;j<78;j++){
  let x=(j*83.3+600-22*t%540)%564,y=(j*187.25+t*(225+j*3))%995
  line(x,y,x-1.1,y+5+j*.14,'#d1e7ff42',.65)
 }
}
function apartment(t){
 const ease=(start,d)=>.5-.5*C(pi*Math.min(1,Math.max(0,(t-start)/d)))
 const rect=(x,y,w,h,r,fill,border=0,edge=ink)=>{
  c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,border,edge)
 }
 const metal=(y,h)=>grad(0,y,0,y+h,'#364050','#cce2ed','#778b9b','#212639','#080c15')
 const skin=grad(80,380,340,760,'#ffdac6','#b27760','#422438','#130e1b')
 box(0,0,540,960,grad(0,0,430,900,'#25374d','#111521','#06050b'))
 if(t<48.5){
  let z=t-47,shut=ease(47.29,.62)
  at(270,465,1+z*.16,.07*(1-shut));c.translate(-270,-465)
  box(0,686,540,274,grad(0,686,0,960,'#08060c','#322338'))
  for(let j=-5;j<=5;j++)line(270+j*36,686,270+j*153,960,ink,2)
  box(86,118,368,579,ink);box(98,131,344,552,'#fd5037')
  path('M98 683 H442 L579 960 H-120Z','#e3341740')
  glow(250,390,410,'#ff433085')
  let x=160*(1-shut)
  at(98+x,131,(344-x)/344);c.scale(1,344/(344-x))
  box(0,0,344,552,grad(0,0,300,470,'#394254','#191a28','#080913'))
  rect(38,49,268,203,4,'#181a28',6,'#303143')
  rect(38,309,268,198,4,'#151724',6,'#2a2b3d')
  oval(172,155,10,10,metal(145,20),3);oval(172,155,5,5,ink)
  oval(34,277,15,15,metal(262,30),2);rect(27,272,54,11,4,metal(272,11))
  end()
  glow(90,416,330,'#ff63304d')
  person(316-56*shut,748,1.16,t,false)
  end()
 }else if(t<50){
  let slam=ease(48.91,.21),x=128-118*slam
  at(270,447+8*S(t*73)*Math.exp(-Math.abs(t-49.12)*17),1+(t-48.5)*.14,-.11)
  c.translate(-270,-440)
  box(-120,-170,820,1320,grad(0,-100,420,900,'#566077','#151521','#08070c'))
  box(142,-80,21,1240,ink);box(148,-80,4,1240,'#f74422')
  glow(146,335,233,'#ff5d354d')
  for(let b of [45,185]){
   let w=b==45?90:275
   rect(b,344,w,164,7,metal(324,200),5)
   for(let u of [b+16,b+w-16])for(let v of [360,491]){
    oval(u,v,8,8,'#11121a');line(u-4,v+4,u+4,v-4,'#74758a',3)}
  }
  rect(92+x,395,341,58,8,metal(395,58),4)
  for(let b of [44,185,394])rect(b,373,b==44?91:65,102,8,metal(373,102),4)
  rect(289+x,427,23,107,9,metal(427,107),3)
  oval(300+x,531,26,25,metal(506,50),4)
  at(x+ease(49.24,.46)*345,0,1)
  path('M640 620 L455 510 Q391 477 364 498 L301 553 Q265 595 350 637 L545 840Z',skin,5)
  for(let j=0;j<3;j++)rect(302+j*9,524+j*31,97,42,20,grad(310,519+j*31,339,561+j*31,'#fcb398','#724251'),3)
  end();end()
 }else if(t<52.4){
  let q=ease(50,1.2)
  at(270,456,1+.13*q,-.035+.04*q);c.translate(-270,-456)
  box(-50,107,660,572,grad(0,110,0,600,'#0e1427','#384664','#bc564b'))
  oval(404,231,41,41,'#bacadb');glow(404,231,142,'#94ceff9c')
  for(let k=-1;k<10;k++){
   let x=k*82-96*q,h=374+78*S(k*19)
   box(x,h,85,360,'#16182b')
   for(let j=0;j<6;j++)box(x+11+j%2*32,h+22+Math.floor(j/2)*37,23,19,j==k%5?'#efb97f':'#242e43')
  }
  for(let k=0;k<4;k++)path('M-70 '+(230+k*20)+' q300 200 700 50',null,3,ink)
  box(-50,516,680,179,'#191629');box(-50,530,680,34,'#101120')
  glow(63,465,117,'#ff4d2a98')
  for(let j=0;j<102;j++){let x=j*153.7%600-20,y=114+(j*71+t*(25+j))%542;line(x,y,x-4,y+16,'#a8ceff49',1.6)}
  box(-60,677,720,380,'#0b0a15');box(-60,671,720,25,metal(670,34))
  box(-60,83,720,39,ink);box(350-139*q,111,28,563,ink)
  for(let i of [-1,1]){
   at(270,0,1);c.scale(i,1)
   for(let j=0;j<6;j++){
    let x=107+100*q+j*32+5*S(t*3+j)
    box(x,-30,43,1030,grad(x,0,x+43,0,'#070819','#353753','#0e0d1b'))}
   end()}
  end()
 }else{
  let buzz=t<53.32?S(t*133)*6:0,rise=ease(52.63,1.32),reveal=ease(59.09,.9)
  glow(90,140,310,'#ff6b3e50')
  glow(318,491,430,'#658fff45')
  at(270+buzz+S(t*3)*3,590-143*rise+5*S(t*3),.64+.4*rise+.032*(t-54)+.12*reveal,-.29+.285*rise+buzz*.005)
  path('M-340 512 L-249 64 Q-246 16 -169 -17 L121 52 Q181 283 -64 466 L-112 553Z',skin,5)
  for(let j=0;j<3;j++)rect(150,-81+j*76,93-j*8,75,35,grad(141,0,244,0,'#281c2a','#db9378','#623a3d'),4)
  rect(-194,-362,388,735,55,grad(-194,0,195,0,'#ffc4a6','#1d2535','#798fb0'),6)
  rect(-188,-356,376,721,50,'#03050d')
  c.save();c.beginPath();c.roundRect(-178,-344,356,694,41);c.clip()
  box(-178,-344,356,694,grad(-178,-344,190,320,'#203350','#0c101d','#160a14'))
  if(t<54){
   label('02:13',0,-130,75,'#f4fafc')
   rect(-156,-48,312,112,20,'#a7c5ef34')
   label('UNKNOWN',0,-6,20,'#c6dafa');label('Sent a photo',0,31,24,'white')
  }else{
   let slide=ease(56.9,.55)
   at(0,-178*slide,1)
   c.save();c.beginPath();c.roundRect(-163,-171,326,319,17);c.clip()
   box(-163,-171,326,319,'#354968')
   rect(-161,-156,303,224,47,grad(-100,-140,135,66,'#a7c3da','#364465'))
   at(-3,-17,.44+(t-54)*.01,-.58);c.translate(-270,-410);portrait(4.3,false,0,true);end()
   path('M-192 6 Q-30 115 183 48 L185 187 H-190Z',grad(0,53,0,172,'#586c97','#17233f'),5,'#182540')
   box(-163,-171,326,319,'#0c254e65')
   for(let j=0;j<3;j++)line(-164,-154+j*66,165,-30+j*66,'#02082050',21)
   c.restore()
   label('LAST NIGHT',0,185,22,'#f6d1ac');end()
   if(slide>0){
    at(0,145-62*slide,slide)
    rect(-157,-42,314,93,18,'#303e56')
    if(t<58){for(let j=-1;j<=1;j++)oval(j*23,5+4*S(t*12+j),6,6,'#cfdae6')}
    else{label('You looked',0,-4,24,'#fff');label('prettier before.',0,28,24,'#fff')}
    end()
   }
   if(reveal>0){
    box(-178,-344,356,694,'rgba(0,0,0,'+(.95*reveal)+')')
    c.save();c.globalAlpha=.91*reveal
    at(0,-45,.42+.18*reveal+.15*ease(60.22,.25));c.translate(-270,-410);portrait(10,true,1);end()
    c.restore()
   }
  }
  path('M-180 -210 L124 -345 H189 L-180 -111Z','#b3dfff10')
  rect(-51,-333,102,24,14,'#02040b');oval(36,-321,6,6,'#173153')
  rect(-65,322,130,5,3,'#f7ffff')
  c.restore()
  at(-181,138+32*S(t*2),1,.4);rect(-42,-96,76,202,38,grad(-42,0,35,0,'#592638','#be7667','#f6b896'),4);rect(-18,-77,42,56,19,'#ebb1a0');end()
  end()
 }
}
import cues from './cues.json'
const ease=(x,a,l)=>{let u=Math.min(1,Math.max(0,(x-a)/l));return u*u*(3-2*u)}
function frame(t,check){
 let cue=cues.find(([a,b])=>t>=a&&t<b)
 let streetShot=t<47, travel=!streetShot?0:t<5.45?t*.48:t<11?1+(t-5.45)*1.34:t<16.8?1+(t-11)*.7:t<45?5+.5*S(t):5+Math.max(0,t-46)*8
 let fall=ease(t,25.52,1.55),smile=ease(t,27.43,1.59)
 let ghostVoice=t>=35.88&&t<37.45?.6+.38*S(t*19):0
 if(check){
 if(!Number.isFinite(travel)||travel>15||travel<0||fall<0||fall>1||cue&&cue[2].length>20)throw Error('timing '+t)
 return}
 function face(g,scale=1,x=270,y=405,tilt=0){
 at(x,y,scale,tilt);c.translate(-270,-410)
 portrait(g?9.95+.62*S(t*1.52):4.64+.67*S(t*4),g,fall,false,g?ghostVoice:t>37.8&&t<39.6?.86:0,smile)
 end()}
 function blades(x,y,k,a,phase){at(x,y,k,a);c.translate(-278,-440);scissors(phase);end()}
 function candy(x,y,k,a,j){
 at(x,y,k,a)
 let col=['#e72e21','#f4b339','#30aa8e'][j%3]
 for(let i of [-1,1]){at(0,0,1);c.scale(i,1);path('M14 0 L43 -18 L39 0 L46 15Z',col,2);line(19,0,37,-6,'#ffede399',2);end()}
 oval(0,0,21,20,grad(-12,-20,7,26,'#fff1be',col,ink),2);oval(-6,-9,7,4,'#ffffffae');end()}
 if(streetShot){
 if(t<3.86||t>=5.45&&t<16.82||t>=19&&t<23.5||t>=37.8&&t<48){
 at(270,415,t>46?1.08:1,t>46?.04*S(t*24):0);c.translate(-270,-415)
 street(t,travel);end()
 }else{box(0,0,540,960,'#090915');glow(266,402,480,'#ae1926df')}
 if(t<3.86){
 box(0,0,540,960,'#030713ad');glow(370,313,307,'#2454948a')
 blades(267+25*S(t*1.5),467,.84+.085*t,.18*S(t),t+.175)
 }else if(t<5.45)face(false,1+(t-3.86)*.16)
 else if(t<11){
 let d=ease(t,7.32,2.02)
 if(t>7.32){c.save();c.globalAlpha=d;person(272,589+d*100,.59+.48*d,9.1,true);end()}
 if(t>9.31){box(0,0,540,960,'#04071877');face(true,.78+.22*(t-9.31))}
 }else if(t<14){
 person(285+65*S(t*1.5),734,1.42,t,false)
 }else if(t<16.82){
 person(215,718,1.37+.15*(t-14),10.2,true)
 person(480+32*(t-14),906,2.12,t,false)
 }else if(t<19){
 face(true,.9+.19*(t-16.82),270,415,.11*S(t*3))
 }else if(t<20.28) face(false,1.11,302,444,.09)
 else if(t<22){
 box(0,0,540,960,'#07031177');person(160,823,1.87,9.7,true)
 let lift=ease(t,20.3,.66)
 line(240,563,332,891-337*lift,'#650b1c',53)
 blades(364,775-lift*337,.72,.6,t-18.1)
 oval(332,891-337*lift,28,33,'#dfab92',4)
 }else if(t<23.5)face(false,.91+.25*(t-22))
 else if(t<29){
 face(true,.86+.24*ease(t,23.65,1.23)+.25*smile,270,401-38*smile)
 if(t>24.78&&t<27.36){
 let h=ease(t,24.78,.81),x=381+113*fall,y=820-309*h+384*fall
 line(579,926,x,y,'#640c23',96)
 at(x,y,1,.23+fall*.5)
 oval(0,25,44,65,grad(-40,0,42,0,'#eac4b2','#713540'),4)
 for(let i=0;i<3;i++)oval(-29+i*25,-16,14,43-i*7,'#d5a396',3,'#693846')
 end()}
 }else if(t<31.76){
 face(true,1.79,267+122*S((t-29)*2.1),248,-.04)
 }else if(t<33.18)face(true,1.15,278,375,.14)
 else if(t<35.75)face(true,1.54+.21*(t-33.18),281,421,.03)
 else if(t<37.8)face(true,1.08+.45*ease(t,35.86,1.29),270,355,-.16)
 else if(t<39.6){face(false,1.1,264+7*S(t*48),412);blades(433,850-248*ease(t,38.2,1),.84,-.24,t-36.8)}
 else if(t<42.92){
 face(true,1.01,270,395);blades(121+265*ease(t,39.8,2.7),721,.94,.24,t-39.85)
 }else if(t<44.96){
 let k=ease(t,42.9,.69)
 at(270,831-349*k,1.46,-.13)
 path('M-244 200 L-112 -14 Q-50 -82 35 -43 L174 -81 Q202 -51 136 -6 Q66 72 -56 78 L-140 201Z',grad(-40,-65,18,110,'#ffc88d','#8c4847','#231428'),4)
 for(let j=0;j<3;j++)candy(-55+57*j,-42-36*(j%2),1.18,j-.7,j)
 end()
 }else if(t<46.16){
 person(268,643,1.16,10,true,true)
 for(let j=0;j<9;j++){
 let u=Math.max(0,t-44.96-j*.026),x=270+S(j*14)*230*u,y=780-210*u-435*Math.abs(S(u*6.3))*Math.exp(-2*u)
 candy(x,y,1.35-u*.72,5*u+j,j)}
 }else person(266+53*S(t*11),771,1.58,t*1.9,false)
 }else apartment(t)
 let shade=c.createRadialGradient(270,400,147,270,417,572)
 shade.addColorStop(0,'#03061300');shade.addColorStop(1,'#010008f4')
 box(0,0,540,960,shade)
 c.drawImage(grain,-45+38*S(t*21),-10,650,1010)
 if(cue){
 let [a,e,w,danger]=cue
 at(270,748,1+.055*Math.exp(-36*(t-a)))
 c.font='42px Archivo';c.lineWidth=5;c.strokeStyle=ink;c.textAlign='left'
 let width=c.measureText(w).width,left=-width/2;c.scale(Math.min(1,492/width),1)
 for(let word of w.split(' ')){
 c.strokeText(word,left,0);c.fillStyle=danger||/SCISSORS|NIGHT|LATE|WOMAN|MASK|KILL|SMILE|SPLIT|SCREAM|CANDY|RUN|GONE|SLEEPING|NO,|YES/.test(word)?'#ff472e':'#fffaf2'
 c.fillText(word,left,0);left+=c.measureText(word+' ').width}end()}
 if(t>=60.55)box(0,0,540,960,'black')
}
async function main(){
 document.fonts.add(await new FontFace('Archivo','url('+font+')').load())
 const list=window.list||Array.from({length:1830},(_,i)=>i)
 if(window.list){canvas.width=360;canvas.height=640}
 c.scale(canvas.width/540,canvas.width/540);c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<1830;i++)frame(i/30,true)
 for(let i=0;i<list.length;i+=8){
 let batch=[]
 for(let f of list.slice(i,i+8)){
 frame(f/30,false)
 batch.push(new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.944)))}
 await fetch('frame',{method:'POST',body:new Blob(await Promise.all(batch))})}
}
main()
