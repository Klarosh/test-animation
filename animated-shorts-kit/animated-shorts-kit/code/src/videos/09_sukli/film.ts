import {frames,story} from './timing.json'
const c=document.createElement('canvas'),g=c.getContext('2d')!
c.width=720;c.height=1280
const ink='#201932',gold='#ffce42',red='#ef4844',cream='#fff2ca',blue='#2454ac',skin='#f39c65',mint='#5ae8c1',pi=Math.PI
function shape(color,w=5){g.fillStyle=color;g.fill();if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke()}}
function box(x,y,w,h,color,r=0,b=5){g.beginPath();g.roundRect(x,y,w,h,r);shape(color,b)}
function o(x,y,r,h,color,b=5){g.beginPath();g.ellipse(x,y,r,h,0,0,pi*2);shape(color,b)}
function at(x,y,s,a,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);fn();g.restore()}
function txt(t,x,y,size,col='white',b=0,width=650){g.font='1000 '+size+'px "Arial Black",Arial';g.textAlign='center';g.textBaseline='middle';g.lineWidth=b;g.strokeStyle=ink;if(b)g.strokeText(t,x,y,width);g.fillStyle=col;g.fillText(t,x,y,width)}
function line(x,y,X,Y,w,col=ink){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function candy(x,y,s,a){at(x,y,s,a,()=>{for(let j of [-1,1])box(36*j-14,-23,28,46,red,6);o(0,0,36,35,red);line(-14,-22,13,22,15,cream);o(12,-17,6,5,'white',0)})}
function clock(x,y,s,m){at(x,y,s,0,()=>{o(0,0,127,127,red);o(0,0,109,109,cream);for(let j=0;j<12;j++)at(0,0,1,j*pi/6,()=>line(0,-99,0,-87,6));for(let [a,l] of [[m*pi/30,80],[m*pi/360,56]])at(0,0,1,a,()=>line(0,0,0,-l,10));o(0,0,9,9,red)})}
function draw(f){
let t=f/30,i=story.findLastIndex(v=>v.start<=t),{line:words,start,len}=story[i],u=t-start,p=Math.min(1,u/len),bounce=Math.sin(t*6),pop=1+.16*Math.sin(u*14)*Math.exp(-u*4),bed=i===5||i===6,school=i>=10
g.lineJoin=g.lineCap='round'
let grad=g.createLinearGradient(0,0,0,1280);grad.addColorStop(0,bed?'#56428c':'#42cce9');grad.addColorStop(1,bed?'#f49e98':'#ffefb6');g.fillStyle=grad;g.fillRect(0,0,720,1280)
if(bed){
box(36,90,648,415,cream,20);box(56,110,608,375,i===5?'#7068ad':'#ffbd54');o(445,294,94,94,cream,0)
for(let j of [0,1])box(j*548,62,174,480,'#eb5963',34)
box(8,572,704,640,'#924837',46);box(50,610,620,430,cream,95)
}else if(school){
for(let j=0;j<7;j++){o(j*135,395+Math.sin(j)*66,135,162,'#31986b');box(j*130,500,28,700,blue,10)}
box(-15,240,750,174,cream,8);txt('MABINI HIGH SCHOOL',360,330,62,ink)
for(let j of [0,1])box(j*638,413,82,780,'#da824f')
}else{
box(-30,178,780,860,'#743443');for(let k=0;k<3;k++){for(let j=0;j<10;j++){let x=78*j-11,y=325+k*167;box(x,y,68,142,[red,mint,gold,blue][(j+k)%4],9);o(x+34,y+66,24,27,cream,2);txt(['K','★','M'][k],x+34,y+66,28,ink)}box(-10,460+k*167,740,26,'#d98950')}
for(let j=0;j<9;j++)box(j*82-10,-35,83,243+(j%2)*13,j%2?cream:red,38)
box(44,196,632,108,'#116960',16);txt('ALING NENA • STORE',360,252,49,cream)
box(-15,822,750,480,'#f19c50');box(-20,810,760,55,cream)
}
function person(x,y,s,role,angle=0){
let guard=role===2,aunt=role===1,old=!role&&(i>=9||i===6&&p>.42),shirt=guard?blue:aunt?red:'#f6f4e8',talk=p<1&&(guard?i===11:aunt?i===2:i!==11&&i!==5)
at(x,y+5*bounce,s,angle,()=>{
box(-131,150,262,430,shirt,64)
for(let j of [-1,1]){at(j*105,195,1,j*(guard&&j===1&&i===11?-2.58:.17)+bounce*.055,()=>{box(-34,0,68,216,skin,31);box(-42,-11,84,103,shirt,24);o(0,216,39,42,skin)})}
if(!aunt){line(-68,166,0,315,14,guard?gold:blue);line(68,166,0,315,14,guard?gold:blue);box(-40,300,80,92,cream,6);o(0,330,18,18,blue,0);line(-21,368,21,368,6)}
at(0,0,1,bounce*.028,()=>{
if(aunt)o(98,-145,76,76,ink)
o(0,-41,180,183,ink);for(let j of [-1,1])o(j*155,42,30,38,skin)
box(-155,-144,310,315,skin,111,8)
for(let j=-2;j<=2;j++)o(j*56,-131+Math.abs(j)*9,57,45+13*Math.cos(j*2),ink,0)
if(guard){box(-165,-235,330,128,blue,47);o(0,-110,185,32,ink);txt('★',0,-177,64,gold)}
for(let j of [-1,1]){let X=j*67;line(X-28,-54+j*7,X+28,-54-j*7,11)
if(i===5||t%3.7<.09)line(X-29,19,X+29,19,9)
else{o(X,9,44,51,'white');o(X+(role?-10:10),13,21,32,ink,0);o(X+4,0,8,9,'white',0)}
o(X*1.55,72,23,10,'#ef7952',0)}
let h=talk?13+12*Math.sin(t*32):5;o(0,112,31,h,ink);if(h>12)o(0,119,19,6,red,0)
if(old)for(let j of [-1,1])at(j*30,84,1,j*.28,()=>o(0,0,40,14,ink))
})
})
}
if(i===0||i===3){
person(360,571,1.18,0)
let y=800+14*bounce
if(i===0&&u<1.1)candy(360,y,3.5*pop,-.35+t*.4)
else{at(360,y,1+.07*bounce,t*.5,()=>{for(let j=0;j<16;j++)at(0,0,1,j*pi/8,()=>line(0,143,0,168+10*(j%2),7,gold))})
o(360,y,132,132,'#df7925');o(360,y-10,122,122,gold);o(360,y-10,100,100,'#ffdf73');txt('+10',360,y-30,80,ink);txt('MINUTO',360,y+35,34,ink)
if(i===3){clock(360,331,1.5,420-10*Math.min(1,u*1.6));txt(u<.54?'7:00':'6:50',360,532,69,gold,12)}}
}else if(i===1){person(210,666,1.22,0,.12);clock(523,480,1.18,420);txt('7:00 AM',510,694,57,gold,10)}
else if(i===2){person(360,597,1.26*pop,1);box(-10,860,740,460,'#d67b45');candy(246,854,1.2,.2)}
else if(i===4){person(360,598,1.15,0);for(let j=0;j<6;j++)if(u>.24*j)candy(107+100*j,340+19*Math.sin(t*5+j),.95,j*.6);if(p>.55)txt('+1 ORAS',360,866,92,gold,14)}
else if(bed){person(360,i===5?720:649,1.55+(i===6&&p>.42?.33:0),0,i===5?.24:0);box(-20,935,760,400,'#299e95',80);if(i===5)txt('Z z z',502,451-u*24,65,cream,9);else if(p>.42)txt('?!',575,252,123,gold,12)}
else if(i===7||i===8){at(360,580+Math.max(0,1-u*4)*300*(i===7?1:0),pop,-.05,()=>{box(-285,-361,570,728,cream,8);txt('ALING NENA',0,-274,58,ink);txt('RESIBO  #0006',0,-196,31,ink);txt('----------------------------',0,-132,48,ink);txt('6 KENDI      ₱6.00',0,-64,48,ink);txt('SUKLI      60 MIN',0,19,47,ink);box(-255,98,510,151,i===8?red:cream,6,0);txt('BAWAT 10 MINUTO',0,142,40,ink);txt('= 1 TAON',0,208,59,ink);for(let j=0;j<49;j++)line(-194+8*j,281,-194+8*j,320,2+j%5)})}
else if(i===9){person(360,625,1.58*pop,0);box(38,193,644,122,ink,16);txt('+6 TAON!',360,255,100,gold,15)}
else{person(i===10?213:112,687,1,0,.09);person(i===10?551:483,650,i===10?.85:1.17,2,-.08);if(i===11&&p>.72){box(-15,240,750,174,ink,8);txt('PRINCIPAL?!',360,332,76,gold,13)}}
let list=words.split(' '),groups=Math.ceil(list.length/3),ix=Math.min(groups-1,Math.floor(p*groups)),label=list.slice(ix*3,ix*3+3).join(' ').toUpperCase()
txt(label,339,1020,61,cream,15,594)
}
;(async()=>{for(let f=0;f<frames;f++){draw(f);let blob=await new Promise<Blob>(r=>c.toBlob(r,'image/jpeg',.94));await fetch('frame',{method:'POST',body:blob})}})()
