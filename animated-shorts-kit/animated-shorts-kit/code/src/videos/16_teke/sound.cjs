const fs=require('fs'),{execFileSync}=require('child_process'),r=24000,b=new Float32Array(r*40),s=Math.sin,exp=Math.exp,noise=()=>Math.random()*2-1
function fx(t,l,fn){for(let j=0;j<l*r&&t*r+j<b.length;j++)b[Math.round(t*r)+j]+=fn(j/r)}
let h=0
fx(0,40,t=>{h=.91*h+.09*noise();return (t>29?.32:1)*(.05*s(307*t+2*s(t))+.034*s(315*t)+.018*s(460*t)+.05*h+.01*s(920*t)*s(1.2*t))})
for(let a of [0,2.2,4.15,5.82,12.46,17.54,19.75,20.64,23.82,29.22,35.08,38.12,39.7])fx(a,1,d=>.32*s(255*d+19*(1-exp(-24*d)))*exp(-5*d)+.13*noise()*exp(-38*d))
for(let a of [.26,.55,.86,1.16,1.5,2.4,2.78,3.11,3.38,3.61,3.79,4,9.4,10,11.25,11.65,12,13,13.3,13.6,14,14.32,14.6,17.72,18.23,18.62,19,19.34,19.66,20,20.24,20.49,21.27,31.77,32.13,32.55,34.83,37.66]){
fx(a,.35,d=>(a>11&&a<12.4||a>31?.48:.23)*((s(927*d)+.55*s(2034*d)+noise())*exp(-46*d)+.36*noise()*exp(-12*d)))}
for(let i=0;i<15;i++)fx(4.22+i*.046+i*i*.003,.13,d=>.19*(noise()+s(5432*d))*exp(-42*d))
for(let a of [15.44,16.12,21.52,22.26])fx(a,.55,d=>.064*(s(4500*d)+s(5300*d))*exp(-3*d))
for(let a of [23.52,23.88,25,25.3,26,26.3,27,27.3,28,28.3,29,29.3])fx(a,.36,d=>.13*(s(540*d)+.44*noise())*exp(-14*d))
for(let a of [3.38,7.52,20.53,22.94,30,34.52,37.18])fx(a,.82,d=>.047*(noise()+s(1320*d+30*d*d))*s(3.82*d)**2)
let cues=[]
for(let [i,l] of fs.readFileSync('script.txt','utf8').trim().split(/\r?\n/).entries()){
let [a,e,str]=l.split('|');a=+a;e=+e
let p='v5audio/'+i,m=require('./'+p+'/metadata.json').Metadata.map(x=>x.Data),first=m[0].Offset/1e7,last=m.at(-1),dur=(last.Offset+last.Duration)/1e7-first
let speed=Math.max(.88,dur/(e-a))
console.log(i,speed.toFixed(2))
let data=execFileSync('ffmpeg',['-v','error','-i',p+'.mp3','-af','atrim=start='+Math.max(0,first-.055)+':end='+(first+dur+.06)+',atempo='+speed+',highpass=f=80','-ar','24000','-f','s16le','-'])
let power=0;for(let j=0;j<data.length;j+=2)power+=data.readInt16LE(j)**2
let gain=.143/Math.sqrt(power*2/data.length)
for(let j=0;j<data.length;j+=2){let k=Math.round(a*r)+j/2,x=gain*data.readInt16LE(j);b[k]+=x;b[k+2390]+=x*(i===14?.29:.05)}
let words=str.toUpperCase().replace('TEH-KEH TEH-KEH','TEKE TEKE').split(' '),pos=0
while(words.length){let part=[words.shift()];while(words.length&&part.length<3&&part.join(' ').length+words[0].length<13)part.push(words.shift())
let start=a+(m[pos]?m[pos].Offset/1e7-first:0)/speed;pos+=part.length
cues.push([start,words.length&&m[pos]?a+(m[pos].Offset/1e7-first)/speed:e,part.join(' ')])}}
fs.writeFileSync('captions.json',JSON.stringify(cues))
let out=Buffer.alloc(b.length*2);b.forEach((v,i)=>out.writeInt16LE(32000*Math.tanh(1.5*v),2*i));fs.writeFileSync('mix.pcm',out)
