const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const blood=`
 let flow=0
 const drips=[]
 if(g){
 drips.push(cloth(mouth,72,4,(u,v)=>lip(u,1+v*(.22+.08*S(47*u)),2),'#930217',42))
 for(const [q,len,w] of [[-.88,45,4],[-.69,51,2.6],[-.56,19,2],[-.26,48,4.2],[-.18,25,1.9],[.08,19,2.3],[.35,56,3.8],[.61,24,2],[.77,61,4],[.89,25,2.4]]){
 drips.push(cloth(mouth,8,22,(u,v)=>{
 let [a,b]=lip(q,1),dist=v*flow
 let x=a-8*q*dist+2*S(9*dist+q*14)+u*w*(.6+1.35*(1-v)**6+.65*Math.exp(-((v-.92)**2)*220))*Math.sqrt(Math.min(1,(1-v)*13))
 let y=b+2-dist*len
 return [x,y,front(x,y)+5.8+1.3*(1-u*u)]
 },'#a00514',45))
 }
 for(let i of [-1,1])for(let j=0;j<12;j++){
 let x=i*(126+39*S(j*34)),y=-90+24*S(j*46+i),r=1.4+.9*S(j*17)
 ball(mouth,x,y,front(x,y)+3,r,r*1.3,1,'#800919',30)}
 }
`
let src=read('story6.ts').replace('let pupil=group(eye)','let pupil=group(eye)').replace(' let teeth=g?',blood+' let teeth=g?').replace('border();cavity();','flow=Math.min(1,.18+.82*Math.max(0,time-26)/4)*drop;drips.forEach(f=>f());border();cavity();')
fs.writeFileSync('story7.ts',src.replace('+beat(24.82,.095)','').replace('pupil.scale.z=1','pupil.scale.z=1; if(g){const fade=1-ease(time,23.66,.30);pupil.visible=fade>0;pupil.scale.x*=fade;pupil.scale.y*=fade}'))
fs.writeFileSync('render7.cjs',read('render6.cjs').replace('story6.ts','story7.ts').replace('Draw-V6','Draw-V7').replace(/const samples=.*/, 'const samples=[5,23.8,29.9,30.1,30.3,31.1,33,36,66.6].map(t=>Math.floor(t*30));').replace('171:304,tile=7x6','252:448,tile=3x3'))
fs.writeFileSync('check7.ps1',read('check6.ps1').replaceAll('V6','V7').replaceAll('six','seven').replace('eq(n,18)+eq(n,49)+eq(n,156)+eq(n,373)+eq(n,574)+eq(n,1040)+eq(n,1278)+eq(n,1719)','eq(n,1010)+eq(n,1074)+eq(n,1200)+eq(n,1284)').replace('224:398,tile=4x2','270:480,tile=4x1'))


