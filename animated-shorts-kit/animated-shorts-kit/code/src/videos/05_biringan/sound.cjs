const fs=require('fs'), sr=48000, pcm=new Float32Array(sr*10);
const tau=2*Math.PI;
let seed=111;
function tone(start,len,hz,end,amp,noise=0){
 let phase=0,low=0;
 for(let i=0;i<len*sr;i++){
  const t=i/sr,u=t/len;
  phase+=tau*(hz+(end-hz)*u)/sr;
  seed=seed*16807%2147483647;
  low=.91*low+.09*(seed/1073741824-1);
  pcm[Math.floor(start*sr)+i]+=amp*Math.min(1,t*150)*(1-u)**2*(Math.sin(phase)+low*noise);
 }
}
for(let i=0;i<18;i++){
 let n=[392,494,587,784,659,587,494,440][i%8];
 tone(i*.25,.25,n,n,.078);tone(i*.25,.1,n*2,n*2,.04);
 if(i%2===0)tone(i*.25,.42,i%4?147:98,i%4?147:98,.13);
}
tone(.03,.46,900,1200,.15);tone(.14,.56,1400,1470,.12);
for(let i=0;i<11;i++)tone(4.57+i*.095,.09,1100-i*75,640-i*55,.18);
for(let s of [5.65,5.95]){tone(s,.34,185,135,.22);tone(s,.35,195,155,.17)}
tone(6.5,2,130,38,.34,2);tone(6.53,1.65,290,820,.09);
for(let i=0;i<14;i++)tone(6.6+i*.15,.47,240+i*41,180+i*16,.08,1.3);
tone(7.9,1.3,95,29,.45,1.5);tone(8.4,.5,700,90,.18);
tone(9.2,.33,190,670,.22);tone(9.65,.27,1046,1046,.12);
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/sfx.f32',Buffer.from(pcm.buffer));
