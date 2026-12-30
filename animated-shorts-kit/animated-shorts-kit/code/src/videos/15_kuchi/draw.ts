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
function spin(t){let u=Math.min(1,Math.max(0,(t-.55)/3.35));return -Math.PI*4.75*(1-u)**2.4*(1+2.4*u)}
const gold='#e5b679',ivory='#fff0d5'
const names=['KUCHISAKE-ONNA','ONI','HANAKO-SAN','KAPPA','AKA MANTO','YUKI-ONNA','TENGU','KITSUNE']
function spirit(i){
 const color=['#dfc7b6','#bd2e22','#eab7a9','#85ae84','#efe4c6','#bcdbea','#b32a1e','#f7e7c9'][i]
 let hair=i==4?'#a51121':i==5?'#6896ad':'#100c16'
 oval(0,0,44,44,grad(-36,-40,30,50,'#ead7b2','#564135','#e9ae58'),2,ink)
 oval(0,0,41,41,grad(0,-40,0,36,'#091122','#651929'),2,ink)
 c.save();c.beginPath();c.arc(0,0,40,0,2*pi);c.clip()
 oval(0,41,39,26,i==0||i==4?'#ac1021':hair)
 if([0,2,4,5].includes(i))path('M-34 36 Q-40 -40 0 -38 Q40 -40 34 36 L18 25 L-17 25Z',hair)
 if(i==7||i==1)for(let s of [-1,1]){
 at(0,0,1);c.scale(s,1);path('M10 -17 L26 -36 L27 -3Z',i==7?ivory:gold);path('M16 -15L24 -27L23 -10Z','#af1720');end()}
 oval(0,1,26,29,grad(-23,-25,24,24,ivory,color,'#49212d'),2)
 for(let s of [-1,1]){
 at(0,0,1);c.scale(s,1)
 oval(11,0,7,i==4?9:5,ink);oval(10,0,2.5,2.6,i==3?ivory:'#ff4231')
 if(i!=2)line(4,-4,19,-10,i==7?'#be1423':ink,3)
 if(i==7)line(12,9,25,5,'#b00917',3)
 end()}
 if([0,2,5].includes(i))path('M-28 3 Q-33 -36 0 -33 Q29 -31 27 3 L19 -13 L16 -8 L10 -18 L9 -11 L-14 -10 L-17 -18Z',hair)
 if(i==0)path('M-24 5 Q0 -1 24 5 L19 21 Q0 36 -19 21Z',ivory,1,'#80524a')
 if(i==1){path('M-19 7 Q0 13 19 7 Q0 40 -19 7',ink);for(let x of [-11,8])path('M'+x+' 10l5 0 -3 10Z',ivory)}
 if(i==3){oval(0,-24,23,6,gold,3,ink);oval(0,12,20,8,'#eeaa37',2);line(-16,12,16,12,ink,2)}
 if(i==6){path('M-6 2 L28 14 Q36 22 -6 13Z','#f34821',2);path('M-15 -20L-10 -35H10L15 -20Z',ink)}
 if(i==2||i==5||i==7)oval(0,14,5,3,'#780919')
 if(i==4)path('M-14 12 Q0 28 14 12 Q0 18 -14 12',ink,2)
 c.restore()
}
function scene(t,check){
 const angle=spin(t),hit=t>=3.9,zoom=Math.min(1,Math.max(0,(t-4.24)/.42))**3
 if(check){if(hit&&Math.abs(angle)>.001)throw Error('alignment');return}
 box(0,0,540,960,grad(0,0,0,960,'#050711','#241320','#080610'))
 glow(270,453,440,'#ad0b1ad0')
 for(let s of [-1,1]){
 at(270,0,1);c.scale(s,1)
 for(let j=0;j<8;j++){let y=250+j*47;line(270,y,80,484,'#ff88531c',1)}
 box(213,68,24,840,'#110914');box(215,70,4,820,'#6e1922')
 path('M0 91 Q210 94 294 56 L274 100 Q120 128 0 119Z','#08050a')
 box(0,135,270,9,'#7b1620')
 end()}
 if(t<4.66){
 label('M I D N I G H T',270,135,19,gold)
 label('SPIRIT DRAW',270,185,48,ivory)
 at(270,475+153*zoom,1+zoom*2.25)
 oval(0,8,242,242,ink,4,'#48121d')
 oval(0,0,240,240,grad(-100,-240,60,240,'#fff6de','#885135','#301920','#cc8840'),4)
 oval(0,0,231,231,'#140c15',3,ink)
 at(0,0,1,angle)
 for(let i=0;i<8;i++){
 at(0,0,1,i*pi/4)
 c.beginPath();c.moveTo(0,0);c.arc(0,0,215,-5*pi/8,-3*pi/8);c.closePath()
 paint(grad(0,0,0,-215,ink,hit&&!i?'#ff351b':i%2?'#253044':'#771224',hit&&!i?'#ff9951':ink),2,'#ad784c')
 for(let j=-2;j<=2;j++){at(0,0,1,j*pi/20);oval(0,-223,3,3,j==0?ivory:gold);end()}
 at(0,-153,1,-angle-i*pi/4);spirit(i);end()
 end()}
 end()
 for(let r of [61,73,88,211])oval(0,0,r,r,null,1.6,gold)
 oval(0,0,66,66,ink,5,gold)
 let h=hit?1:Math.max(.03,1-Math.exp(-((t-1.83)**2)*80))
 at(0,0,1);c.scale(1,h)
 path('M-52 0 Q0 -56 52 0 Q0 56 -52 0',ivory,2,gold)
 let px=hit?0:18*S(angle*.52);oval(px,0,24,25,'#ca0b12',2);oval(px,0,10,22,ink);oval(px-7,-9,5,5,'white');end()
 at(0,-249,1,hit?0:.26*Math.exp(-6*((angle*4/pi+100.5)%1)))
 path('M-22 -4 L0 49 L22 -4 L0 -19Z',grad(-22,0,22,0,'#a02117','#ffddb0','#e83b17'),3,ink);oval(0,0,7,7,ink,2,gold);end()
 if(hit){glow(0,-153,88,'#ff2b1999');at(0,-153,1.25);spirit(0);end()}
 end()
 let index=(Math.round(-angle*4/pi)+80)%8
 label(hit?'C H O S E N':'J A P A N E S E   L E G E N D S',270,776,15,gold)
 label(names[index],270,828,40,hit?'#ff4730':ivory)
 }else{
 glow(270,410,370,'#ff2416ff');portrait(9.45+(t-4.66)*.89,true)
 box(0,528,540,432,grad(0,528,0,900,'#06041000','#060410','#060410'))
 label('口 裂 け 女',270,649,30,gold)
 label('KUCHISAKE',270,709,58,ivory);label('ONNA',270,771,66,'#ff361f')
 label('THE SLIT-MOUTHED WOMAN',270,818,21,ivory)
 }
 for(let j=1;j<63;j++){let x=(j*149.4+16*S(j+t))%540,y=960-(j*53+t*(34+j*1.4))%960;glow(x,y,6,'#ff552460');oval(x,y,1,2,'#ffaf77')}
 c.drawImage(grain,-42,-20,640,1020)
 for(let a of [3.9,4.66])if(t>=a){c.globalAlpha=.72*Math.exp(-19*(t-a));box(0,0,540,960,'#ffad78');c.globalAlpha=1}
 if(t>6)box(0,0,540,960,'rgba(0,0,0,'+((t-6)*3)+')')
}
async function main(){
 document.fonts.add(await new FontFace('Archivo','url('+font+')').load())
 c.scale(2,2);c.lineJoin='round';c.lineCap='round'
 for(let i=0;i<189;i++)scene(i/30,true)
 for(let i=0;i<189;i++){
 scene(i/30,false)
 let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95))
 await fetch('frame',{method:'POST',body:blob})}
}
main()

