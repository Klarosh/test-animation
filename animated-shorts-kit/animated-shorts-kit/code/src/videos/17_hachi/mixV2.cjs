const fs=require('fs'),{execFileSync}=require('child_process'),R=24000,b=new Float32Array(30*R),s=Math.sin,exp=Math.exp,noise=()=>Math.random()*2-1
function fx(a,len,f){for(let i=0,j=Math.round(a*R);i<len*R&&i+j<b.length;i++)b[j+i]+=f(i/R)}
let wind=0
fx(0,30,t=>{wind=.97*wind+.03*noise();let day=t>=3&&t<7.9;return wind*(day?.09:.16)+.024*s(263*t+2*s(t*2))+.021*s(271*t)+.012*s(399*t)*s(1.6*t)+(day?.008*s(9200*t+15*s(50*t))*(1+s(14*t)):0)})
for(let a of [0,12.04,12.31,19.3,20.18,21.15])fx(a,.32,d=>(.25*s(6081*d)+.14*s(9224*d))*exp(-27*d)+(.53*noise()+.35*s(1210*d))*exp(-115*d))
for(let a of [0,1.61,6.56,8.8,11.86,14.57,15.46,19.04,21.5,25.21,27.47])fx(a,.8,d=>.32*s(233*d+21*(1-exp(-26*d)))*exp(-5*d))
for(let a of [.24,1,1.65,2.27,13,13.6,14.1,19.3,19.85,20.34,20.77,21.16,27.8,28.58,29.21])for(let l of [0,.13])fx(a+l,.23,d=>.14*s(391*d)*exp(-18*d))
for(let a of [2.87,5.88,7.91,10.26,11.56,14.88,15.92,18.83,24.93,25.22])fx(a,.38,d=>.13*noise()*s(8.2*d)**2)
for(let a of [8.81,8.89,9.05,9.22,11.89,25.16,25.27,25.36])fx(a,.15,d=>(.15*s(7160*d)+.2*noise())*exp(-47*d))
for(let a of [3.1,4.84,8.43,12.56,22.32,23.61,25.9])fx(a,2,d=>.03*(s(1644*d)+.35*s(3289*d)+s(823*d))*exp(-2*d))
fx(16,6.08,d=>.058*s(547*d+12*d*d)+.022*noise())
function voice(i,speed,pitch){
let p='voicesV2/'+i,f='silenceremove=start_periods=1:start_threshold=-54dB,areverse,silenceremove=start_periods=1:start_threshold=-53dB,areverse,asetrate='+pitch+',aresample=24000,atempo='+speed+',highpass=f=70'
let buf=execFileSync('ffmpeg',['-v','error','-i',p+'.mp3','-af',f,'-ar','24000','-f','s16le','-'])
let v=new Float32Array(buf.length/2),pw=0
for(let k=0;k<v.length;k++){v[k]=buf.readInt16LE(k*2);pw+=v[k]**2}
return v.map(x=>x*Math.min(.01,.142/Math.sqrt(pw/v.length)))}
let mouth=Array(1800).fill(0)
let last=19
for(let j=0;j<1700;j++){let u=Math.max(0,(.52+2.05*j/1000-.55)/3.35),n=Math.round(19*(1-u)**2.4*(1+2.4*u));if(n!==last){last=n;fx(j/1000,.09,d=>.17*(s(7900*d)+noise())*exp(-66*d))}}
for(let a of [1.65,2.46,14.13,20.04,28.45])fx(a,.65,d=>.32*(s(301*d+33*(1-exp(-19*d)))+.18*noise())*exp(-7*d))
for(let [i,line] of fs.readFileSync('linesV2.txt','utf8').trim().split(/\r?\n/).entries()){
let [a,e]=line.split('|').map(Number),pitch=i==12?14300:i===5?23000:24000
let v=voice(i,1,pitch)
if(i<12&&v.length/R>e-a-(i===5?.45:i===8?.38:.13))v=voice(i,v.length/R/(e-a-(i===5?.45:i===8?.38:.13)),pitch)
console.log(i,v.length/R)
for(let start of i===12?[4.7,5.23,5.78,14.99,15.32,15.69,26.74,28.91]:[a+(i==0?.1:i==5?.36:i==6?.01:.05)]){
if(i<12)for(let j=0;j<v.length;j++){let n=Math.floor((start+j/R)*60);mouth[n]+=Math.abs(v[j])/400}
let vol=i===12?(start<6?.22:start<16?.58:.44):1
for(let [delay,g] of i===5||i===12?[[0,1],[.117,.33],[.267,.21],[.42,.12]]:[[0,1],[.09,.044]]){
for(let j=0;j<v.length;j++){
 let k=Math.round((start+delay)*R)+j
 if(k<b.length)b[k]+=vol*g*(v[i===5?j+Math.round(17*s(j/1100)):j]||0)
}}}}
fs.writeFileSync('mouthV2.json',JSON.stringify(mouth.map((m,i)=>Math.min(1,+(4*m+2*(mouth[i+1]||0)+2*(mouth[i-1]||0)).toFixed(2)))))
let out=Buffer.alloc(2*b.length);b.forEach((x,i)=>out.writeInt16LE(32000*Math.tanh(1.45*x)*Math.min(1,(b.length-i)/2500),2*i));fs.writeFileSync('mixV2.pcm',out)
