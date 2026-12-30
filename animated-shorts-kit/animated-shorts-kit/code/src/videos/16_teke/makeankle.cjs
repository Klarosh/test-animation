const fs=require('fs'),read=n=>fs.readFileSync(n,'utf8')
let v=read('shock.ts').replace('if(t>=36){','if(t>=37.53){').replace('let d=t-36,attack=ease(d,0,.1),settle=ease(d,.12,.47)','let d=t-37.53,attack=ease(d,0,.066),settle=ease(d,.09,.32)').replace('if(time>=36){let d=time-36','if(time>=37.53){let d=time-37.53').replace('1.57+.91*attack-.73*settle+.32*ease(d,2.76,.35)','1.93+.76*attack-.88*settle+.61*ease(d,1.72,.18)').replace('-.17+.42*ease(d,1.1,.29)','-.23+.52*ease(d,.56,.16)').replace('d<.75?1.12:.28+.39*ease(d,1.7,.2)','d<.30?1.26:.28+.46*ease(d,.31,.12)').replace('t>=39.76)box','t>=39.76)box').replace('if(t>=39.53','if(t>37.27&&t<37.53)box(0,0,540,960,"rgba(0,0,0,"+(.72*ease(t,37.27,.22))+")");if(t>=39.53')
fs.writeFileSync('ankle.ts',v)
fs.writeFileSync('ankle.cjs',read('shock.cjs').replace('shock.ts','ankle.ts').replace('Teke-36-shot','Ankle-final-shot'))
let b=fs.readFileSync('shock.pcm'),clean=fs.readFileSync('mix.pcm')
clean.copy(b,36*48000,36*48000)
const at=901600,s=Math.sin
for(let k=880800;k<960000;k++){
 let t=(k-at)/24000,x=b.readInt16LE(2*k)/32768
 if(t<0)x*=Math.max(.015,1-(k-880800)/4300)
 else x+=.64*s(235*t+26*(1-Math.exp(-55*t)))*Math.exp(-6*t)+.37*(Math.random()*2-1)*Math.exp(-22*t)+.19*(s(2550*t+48*s(28*t))+s(2680*t+34*s(24*t)))*Math.exp(-7*t)
 b.writeInt16LE(31900*Math.tanh(x),k*2)}
fs.writeFileSync('ankle.pcm',b)
