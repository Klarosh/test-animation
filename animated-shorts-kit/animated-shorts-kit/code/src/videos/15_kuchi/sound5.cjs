const fs=require('fs'),{execFileSync}=require('child_process')
const R=24000,N=61*R,b=new Float32Array(N),s=Math.sin,exp=Math.exp
let seed=31
const noise=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1)
const event=(a,len,fn)=>{for(let j=0,k=Math.round(a*R);j<len*R&&k+j<N;j++)b[k+j]+=fn(j/R)}
let wind=0
event(0,61,t=>{
 wind=.97*wind+.03*noise()
 let gain=t>47?.28:t>25.8&&t<28.6||t>35.5&&t<37.55?.06:1
 let phase=2*Math.PI*t
 return gain*(.012*noise()+.15*wind+.045*s(phase*55+.7*s(2*t))+.035*s(phase*55.7)+.013*s(phase*82.41)+.008*s(phase*116.54)*s(.8*t)+.02*s(phase*110)*s(t*2))+.006*noise()
})
for(let a of [0,3.88,5.44,9.25,16.7,21.5,24.92,28.64,32.1,37.8,42.92,47,55.68,59.61,60.56])event(a,1.5,d=>.31*s(263*d+35*(1-exp(-19*d)))*exp(-4*d)+.14*noise()*exp(-22*d))
for(let a of [2.83,3.23,3.63,21.16,21.55,39.44,42.48,60.55])event(a,.52,d=>.38*noise()*exp(-52*d)+(.18*s(12570*d)+.11*s(19920*d)+.09*s(6950*d))*exp(-14*d))
for(let a of [11.1,11.78,12.46,13.14,14,15,16,23.6,46.13,46.37,46.62,46.87,47.13,47.4])event(a,.28,d=>(.18*s(480*d)+.26*noise())*exp(-21*d))
for(let a of [15.2,24,28.57,34.45,41,54.6,58.9])event(a,1.45,d=>.026*s(2930*d+26*s(d*3))*s(2.16*d)+.022*s(2873*d)*s(2.16*d))
for(let a of [45.36,45.43,45.55,45.68,45.79,45.86,45.92,48.84,49.15,50.51])event(a,.26,d=>(.23*s((a>48?1600:4200)*d)+.3*noise())*exp(-33*d))
for(let a of [52.48,52.85,56.85])event(a,.28,d=>.18*(s(d*875)+.5*s(d*1750))*Math.min(1,18*d,18*(.28-d)))
let cues=[]
for(let [i,line] of fs.readFileSync('script.txt','utf8').trim().split(/\r?\n/).entries()){
 let [a,e,str]=line.split('|');a=+a;e=+e
 let ghost=[5,14,27].includes(i)
 let m=require('./v5audio/'+i+'/metadata.json').Metadata.map(x=>x.Data)
 let first=m[0].Offset/1e7,last=m.at(-1),dur=(last.Offset+last.Duration)/1e7-first
 let speed=Math.max(ghost?.86:.93,dur/(e-a))
 let get=(pitch)=>execFileSync('ffmpeg',['-v','error','-i','v5audio/'+i+'.mp3','-af','atrim=start='+Math.max(0,first-.065)+':end='+(first+dur+.085)+',asetrate='+pitch+',aresample=24000,atempo='+speed*24000/pitch+',highpass=f=80,acompressor=threshold=0.11:ratio=2:attack=8:release=100:makeup=1.5','-ar','24000','-f','s16le','-'])
 for(let deep of ghost?[false,true]:[false]){
 let pcm=get(deep?18000:ghost?22600:24000)
 let n=pcm.length/2,power=0
 for(let j=0;j<n;j++)power+=(pcm.readInt16LE(2*j)/32768)**2
 let amp=(deep?.042:.14)/Math.sqrt(power/n)
 for(let j=0;j<n;j++){
 let w=pcm.readInt16LE(j*2)/32768*amp
 for(let [delay,g] of (ghost?[[0,1],[.102,.17],[.22,.13],[.43,.075]]:[[0,1],[.084,.044]])){
 let k=Math.round((a+delay+(deep?.035:0))*R)+j
 if(k<N)b[k]+=w*g
 }}}
 let words=str.toUpperCase().split(' '),idx=0
 while(words.length){
 let part=[words.shift()];while(words.length&&part.length<3&&(part.join(' ')+' '+words[0]).length<=13)part.push(words.shift())
 let start=a+(m[idx].Offset/1e7-first)/speed;idx+=part.length
 let pos=idx<m.length?a+(m[idx].Offset/1e7-first)/speed:Math.min(e+.04,a+dur/speed+.14)
 cues.push([start,pos,part.join(' '),ghost])
 }}
for(let a of [2.83,3.23,3.63])cues.push([a,a+.26,'SNIP.',true])
fs.writeFileSync('cues5.json',JSON.stringify(cues))
let out=Buffer.alloc(2*N)
for(let i=0;i<N;i++)out.writeInt16LE(32000*Math.tanh(b[i]*1.55)*Math.min(1,(N-i)/2700),i*2)
fs.writeFileSync('story5.pcm',out)
