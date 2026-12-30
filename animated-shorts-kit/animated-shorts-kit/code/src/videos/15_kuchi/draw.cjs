function spin(t){let u=Math.min(1,Math.max(0,(t-.55)/3.35));return -Math.PI*4.75*(1-u)**2.4*(1+2.4*u)}
const b=Buffer.alloc(189*1600)
let ticks=[]
for(let i=1;i<151200;i++)if(Math.round(spin(i/24000)*4/Math.PI)!=Math.round(spin((i-1)/24000)*4/Math.PI))ticks.push(i/24000)
for(let i=0;i<151200;i++){
let t=i/24000,s=Math.sin,x=.06*s(300*t)+.055*s(306*t)+.025*s(455*t)
for(let a of ticks){let d=t-a;if(d>0&&d<.09)x+=(.24*s(5900*d)+.18*s(12800*d)+.25*(Math.random()-.5))*Math.exp(-71*d)}
for(let a of [.03,3.9,4.66]){let d=t-a;if(d>0)x+=.43*s(255*d+28*(1-Math.exp(-32*d)))*Math.exp(-4*d)+.12*s(3180*d)*Math.exp(-2*d)+.065*s(6410*d)*Math.exp(-2*d)+.32*(Math.random()-.5)*Math.exp(-22*d)}
x+=.13*(Math.random()-.5)*Math.exp(-Math.abs(t-4.63)*9)
b.writeInt16LE(Math.round(x*24000*Math.min(1,t*100,(6.3-t)*6)),i*2)}
require('fs').writeFileSync('draw.pcm',b)
