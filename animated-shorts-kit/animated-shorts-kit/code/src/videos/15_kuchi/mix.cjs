const fs=require('fs'),{execFileSync}=require('child_process')
const buf=Buffer.alloc(24000*2*11)
let seed=22,noise=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1)
for(let i=0;i<buf.length/2;i++){
 let t=i/24000,s=Math.sin,x=.053*s(270*t+1.6*s(t*2))+.035*s(277*t)+.016*s(413*t)+.009*noise()
 for(let a of [.08,2.86,3.27,3.68,5.4,9.25]){
 let d=t-a;if(d<0)continue
 x+=.27*s(210*d+30*(1-Math.exp(-22*d)))*Math.exp(-5*d)
 if(a>2&&a<4)x+=.25*noise()*Math.exp(-35*d)+(.12*s(12100*d)+.09*s(18500*d))*Math.exp(-16*d)
 }
 buf.writeInt16LE(Math.round(x*23000),i*2)
}
for(const [k,start,len] of [[0,0,2.78],[2,3.91,1.46],[3,5.46,5.35]]){
 const get=f=>execFileSync('ffmpeg',['-loglevel','error','-i',k+'.wav','-af',f,'-ar','24000','-f','s16le','-'])
 let front='silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse,aresample=24000,asetrate=22100,aresample=24000'
 let b=get(front+',atempo='+get(front).length/48000/len)
 for(let i=0;i<b.length;i+=2)for(let [delay,g] of [[0,1],[.125,.13],[.26,.06]]){
 let j=i+Math.round((start+delay)*24000)*2
 if(j<buf.length)buf.writeInt16LE(Math.min(32767,Math.max(-32768,buf.readInt16LE(j)+g*b.readInt16LE(i))),j)
 }
}
fs.writeFileSync('mix.pcm',buf)
