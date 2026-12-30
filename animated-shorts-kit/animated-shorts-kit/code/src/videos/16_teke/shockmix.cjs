const fs=require('fs'),{execFileSync}=require('child_process')
let b=fs.readFileSync('mix.pcm'),bg=fs.readFileSync('effects.pcm')
let m=require('./newtake/0/metadata.json').Metadata.map(x=>x.Data),first=m[0].Offset/1e7,last=m.at(-1),dur=(last.Offset+last.Duration)/1e7-first
let pcm=execFileSync('ffmpeg',['-v','error','-i','newtake/0.mp3','-af','atrim=start='+Math.max(0,first-.05)+':end='+(first+dur+.07)+',atempo='+Math.max(.84,dur/2.5)+',highpass=f=80','-ar','24000','-f','s16le','-'])
let pow=0
for(let j=0;j<pcm.length;j+=2)pow+=pcm.readInt16LE(j)**2
let gain=.143/Math.sqrt(2*pow/pcm.length)
for(let j=0;j<63360;j++){
 let i=2*(141600+j),x=j*2<pcm.length?pcm.readInt16LE(2*j)*gain:0
 b.writeInt16LE(32000*Math.tanh(1.5*x+bg.readInt16LE(i)/32000),i)
}
for(let j=0;j<23500;j++){
 let i=2*(864000+j),t=j/24000,s=Math.sin,exp=Math.exp
 let hit=.62*s(261*t+32*(1-exp(-34*t)))*exp(-5*t)+.3*(Math.random()*2-1)*exp(-16*t)+.21*(s(3610*t+66*s(7*t))+s(3532*t))*exp(-6*t)
 b.writeInt16LE(32000*Math.tanh(hit+b.readInt16LE(i)/32000),i)
}
fs.writeFileSync('shock.pcm',b)
