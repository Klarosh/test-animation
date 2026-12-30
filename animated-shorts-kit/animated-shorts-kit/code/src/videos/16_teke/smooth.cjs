const fs=require('fs')
let v=fs.readFileSync('v5.ts','utf8').replaceAll('1200','2400').replace('frame(i/30','frame(i/60').replace('frame(f/30','frame(f/60')
v=v.replace('box(0,173,540,423',`
 for(let side of [-1,1]){
 at(270,0,1);c.scale(side,1)
 box(d+8,154,237,20,grad(0,154,0,174,'#8b9ba8','#0b0e17'))
 box(d+8,596,237,23,grad(0,596,0,619,'#121422','#85909a'))
 box(d+9,170,6,426,'#b2cad343')
 box(d+18,636,203,5,'#e39968')
 for(let j=0;j<5;j++){box(d+46,804+j*11,155,5,'#141a27');box(d+46,809+j*11,155,1,'#9c9a97')}
 for(let j=0;j<4;j++)oval(d+25,158+151*j,3,3,'#1c2130',1,'#a3acb7')
 path('M'+(d+22)+' 180 h80 l140 240 v90 Z','#bedaff0c')
 end()}
 box(0,173,540,423`)
v=v.replace('for(let i=0;i<2400;i++)frame(i/60,true)',`
 let prior=[null,null]
 for(let i=0;i<2400;i++){
 let t=i/60;frame(t,true)
 if(!chasing(t)){prior=[null,null];continue}
 solve(t)
 arms.forEach(({i:side,hand},j)=>{
 let q=steps(t),u=q+(side<0?.5:0),w=q*301+hand.position.z
 if(u-Math.floor(u)>.59){prior[j]=null;return}
 if(prior[j]!=null&&Math.abs(prior[j]-w)>.01)throw Error("hand slip "+t)
 prior[j]=w
 })}
 `)
fs.writeFileSync('v5.ts',v)
let r=fs.readFileSync('render5.cjs','utf8').replace('frames:1200','frames:2400').replace("'-framerate','30'","'-framerate','60'").replace('x*30','x*60').replace("'10M'","'14M'")
fs.writeFileSync('render5.cjs',r)
