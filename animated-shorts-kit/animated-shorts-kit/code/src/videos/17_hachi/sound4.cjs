const fs=require('fs'),R=24000,raw=fs.readFileSync('mixV2.pcm'),fx=new Float32Array(30*R)
const po=require('child_process').execFileSync('ffmpeg',['-v','error','-i','voicesV2/12.mp3','-af','silenceremove=start_periods=1:start_threshold=-53dB,asetrate=12900,aresample=24000,lowpass=f=700','-f','s16le','-'])
let peak=1
for(let i=0;i<po.length/2;i++)peak=Math.max(peak,Math.abs(po.readInt16LE(i*2)))
for(let [start,rate,amp] of [[26.42,.79,.094],[27.16,.88,.07],[27.66,.97,.11],[28.04,1.11,.094],[28.94,1.09,.16],[29.19,1.31,.17]])for(let [delay,level] of [[0,1],[.13,.37],[.27,.17]])for(let j=0;j*rate<po.length/2;j++){
let k=Math.round((start+delay)*R)+j
if(k<fx.length)fx[k]+=amp*level*po.readInt16LE(2*Math.floor(j*rate))/peak}
let seed=437,rand=()=>((seed=seed*16807%2147483647)/1073741824-1)
for(let j=26*R;j<fx.length;j++){
let t=j/R,u=Math.min(1,(t-26)/2.45)
if(t<28.45)fx[j]+=.045*u*u*Math.sin(241*t+158*u**4)
for(let a of [28.45,29.8]){
let d=t-a;if(d<0)continue
fx[j]+=(.23*Math.sin(243*d+41*(1-Math.exp(-32*d)))+.14*rand())*Math.exp(-10*d)
for(let p=0;p<9;p++){let h=d-.006*p;if(h>0)fx[j]+=.061*Math.sin((4593+1804*p)*h)*Math.exp(-h*(9+p*2))}
}
let x=raw.readInt16LE(j*2)/32768
if(t>29.54&&t<29.8)x*=.18
raw.writeInt16LE(Math.round(32000*Math.tanh(x+fx[j])*Math.min(1,(30-t)*110)),j*2)}
fs.writeFileSync('mixV4.pcm',raw)
