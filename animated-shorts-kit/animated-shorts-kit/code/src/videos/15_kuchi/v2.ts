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
function person(x,y,k,t,ghost){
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
 at(0,-250,1,.06+.16*Math.max(0,t-9.9))
 oval(0,0,72,73,grad(-60,-40,60,50,'#ffb7a5','#e6c6bb','#733442'),5)
 path('M-72 16 Q-99 -92 0 -88 Q90 -87 75 29 L52 -31 L47 -14 L36 -43 L31 -22 L-31 -24 L-40 -50 L-46 -26Z',ink)
 for(let i of [-1,1]){oval(29*i,-4,8,12,ink);oval(i*29-2,-7,2,2,'#ff2f36');line(i*50,22,i*71,0,'#eabac1',3)}
 path('M-56 14 Q0 3 56 14 L48 52 Q0 84 -48 52Z','#fff1e3',3,'#7b4953')
 for(let j of [24,36,48])path('M-41 '+j+' q41 12 82 0',null,2,'#cf999b')
 end()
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
function portrait(t,g){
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
 let b=g? .67-.18*q:1-.94*Math.exp(-((q-.49)**2)/.002)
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
 path('M-171 61 Q-15 15 171 61 L139 170 Q0 262 -139 170Z',grad(-150,60,135,95,'#798da9','#f6ebe0','#8c8092','#44303d'),3,'#382a36')
 for(let j=0;j<3;j++){let d='M-141 '+(82+29*j)+' q141 38 282 0';path(d,null,9,'#34253652');path(d,null,3,'#fffef988')}
 }else oval(0,123,33,12+S(q*6)*5,ink,3,'#884336')
 for(let j=-5;j<=5;j++){
 let x=j*40,y=-216+Math.abs(j)*9
 at(x,y,1,-j*.075+.025*S(t*3+j))
 let h=Math.abs(j)>3?(g?540:163):105+24*S(j*43)
 path('M-45 0 Q-26 -104 40 -48 Q65 22 19 '+h+' Q10 40 -45 0',grad(-40,0,42,0,'#0d101d','#263048','#0b0c17','#04050b'))
 end()}
 end()
}
function scene(t,check){
 let z=t<3.86?0:t<5.46?2+(t-3.86)*.85:t<8.5?(t-5.46)*1.6:7+(t-8.5)*.8
 cam.position.set(0,1.48,z*-1);cam.updateMatrixWorld()
 function proj(x,y,d){let p=new Vector3(x,y,-d).project(cam);return [270+450*S(t*.65)*.025+270*p.x,445-480*p.y,799/(d-z)]}
 let hero=t>=3.86&&t<5.46,ghost=t>=8.5
 let [x,y,k]=proj(0,0,hero?z+4.2:12)
 if(check){
 if(z>=12||hero&&z+4.2>=11||((hero||ghost)&&(x-106*k/180<0||x+106*k/180>540||y-358*k/180<0||y>960||y-195*k/180>650)))throw Error('subject bounds '+t)
 return}
 box(0,0,540,960,grad(0,0,0,490,ink,'#101b30','#557194'))
 box(0,445,540,550,grad(0,445,0,940,'#314057','#101622',ink))
 glow(270,442,240,'#98cdff70')
 for(let d=40;d>z+.1;d-=2){
 let [cx,cy,s]=proj(0,0,d)
 for(let i of [-1,1]){
 at(cx,cy,s/100);c.scale(i,1)
 let h=460+130*S(d*73+i)
 box(225,-h,275,h,d>18?'#23304a':'#0b0f1a')
 box(225,-h,10,h,'#273448')
 box(210,-h,290,14,ink)
 for(let j=0;j<3;j++){
 box(245+j*65,-h+42,56,81,j==1&&d%6?'#ab1a2b':'#310f21')
 box(270+j*65,-h+42,4,81,ink)}
 box(235,-243,240,233,'#181d2b')
 for(let j=0;j<24;j++)box(235,-240+j*10,220,3,'#0d0914')
 box(213,-13,400,16,'#aa2736')
 box(214,4,340,10,ink)
 if(d%8==0){
 box(190,-634,13,634,ink);box(160,-469,95,9,ink)
 for(let j=0;j<4;j++)path('M'+(166+j*18)+' -468 q-180 250 -356 0',null,1.7,ink)
 box(121,-318,86,8,ink);box(111,-316,55,9,'#ffdfbe')
 glow(142,-310,110,'#ffb26bcc')
 }
 if((d==10&&i==1)||(d==16&&i==-1)){
 box(158,-302,65,205,ink);box(163,-297,55,195,'#dd1024')
 at(191,-255,1);c.scale(i,1)
 ;[...'居酒屋'].forEach((a,j)=>label(a,0,j*55,40,'#ffe6bf'));end()
 glow(185,-180,141,'#ff132737')}
 end()
 }}
 for(let i=0;i<340;i++){
 let a=(i*37.77)%540,b=450+(i*127.38)%520
 box(a,b,3+i%30,.6+i%3,i%4?'#09051260':'#b2c4ff3d')}
 for(let i=0;i<4;i++)glow(270+210*S(i*2+t*.4),457+i*26,220,'#8db7df1e')
 if(t<3.86){box(0,0,540,960,'#080511aa');glow(240,340,340,'#3786ba77');scissors(t)}
 else if(hero||ghost){if(ghost)glow(x,y-1.2*k,k*1.7,'#ff2339cf');person(x,y,k/180,t,ghost)}
 if(hero||t>=9.28)portrait(t,ghost)
 let shade=c.createRadialGradient(270,412,100,270,412,535)
 shade.addColorStop(0,'#02061000');shade.addColorStop(1,'#000009ed');box(0,0,540,960,shade)
 c.drawImage(grain,-40*S(t*21)-42,-10,640,1020)
 for(let i=0;i<120;i++){let a=i*73.32%550,b=(i*47+t*(320+i))%980;line(a,b,a-2,b+11,'#ffccdc32',.9)}
 box(0,0,540,960,grad(0,0,0,960,'#05040cb5','#09041200','#09041200','#04020be6'))
 if(t>8.48&&t<8.57||t>8.66&&t<8.73)box(0,0,540,960,'#07020bea')
 let words=[[0,'IF YOU HEAR'],[.65,'THE SOUND'],[1.12,'OF SCISSORS'],[1.8,'BEHIND YOU'],[2.27,'AT NIGHT'],[2.85,'SNIP.'],[3.26,'SNIP.'],[3.67,'SNIP.'],[3.91,"IT’S ALREADY"],[4.71,'TOO LATE.'],[5.45,'IN JAPAN,'],[6.14,'THERE IS AN'],[6.85,'URBAN LEGEND'],[7.84,'ABOUT A WOMAN'],[8.96,'WHO HIDES'],[9.56,'HER FACE'],[10,'BEHIND A'],[10.33,'SURGICAL MASK']]
 let [a,w]=words.filter(r=>r[0]<=t).pop()
 at(270,742,1+.08*Math.exp(-30*(t-a)))
 c.font='41px Archivo';c.textAlign='center';c.strokeStyle=ink;c.lineWidth=5;let width=c.measureText(w).width
 c.scale(Math.min(1,492/width),1);c.textAlign='left'
 let left=-width/2
 for(let word of w.split(' ')){c.strokeText(word,left,0);c.fillStyle=/SCISSORS|SNIP|LATE|MASK|NIGHT|WOMAN/.test(word)?'#ff482d':'#fff';c.fillText(word,left,0);left+=c.measureText(word+' ').width}end()
}
async function main(){
 document.fonts.add(await new FontFace('Archivo','url('+font+')').load())
 c.scale(2,2);c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<330;i++)scene(i/30,true)
 for(let i=0;i<330;i++){
 scene(i/30,false)
 let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95))
 await fetch('frame',{method:'POST',body:blob})}
}
main()

