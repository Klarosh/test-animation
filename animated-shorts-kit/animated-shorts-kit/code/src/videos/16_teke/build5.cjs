const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
let v=read('v4.ts')
function sub(a,b){if(!v.includes(a))throw Error(a);v=v.replace(a,b)}
sub('const lamps=new',read('platform5.txt')+'\nconst lamps=new')
sub('function onTrack(t,z){',read('motion5.txt')+'\nfunction onTrack(t,z){')
sub('if(!active)return','pools.forEach(p=>p.visible=active);portal.visible=active;if(!active)return')
sub('beast.position.set(.075*S(2.4*t),.548,-z-dist+.038*S(t*16))',`let step=steps(t)
 beast.position.set(0,.555,-14+step*301*.00256)
 rc.position.z=beast.position.z+dist
 pools.forEach((p,j)=>{let a=arms[j].hand.position;p.position.set(a.x*.00256,.044,beast.position.z+a.z*.00256);p.material.opacity=Math.max(.06,1-(a.y+195)/75)})
 portal.position.set(.37,1.28,beast.position.z-.84)
 cold.position.z=rc.position.z-3.1;hot.position.z=rc.position.z-1.92`)
sub('rc.position.x=.12*S(t*2.16)','rc.position.x=.24*S(t*1.55);rc.position.y=.33+.19*(.5+.5*C(1.72*t))')
sub('rc.rotation.z=.065*S(t*2)','rc.rotation.z=.033*S(t*2)')
sub('nightmare(t)\n}', 'nightmare(t);if(chasing(t))solve(t);expression(t)\n}')

fs.writeFileSync('v5.ts',v)
fs.writeFileSync('render5.cjs',read('render4.cjs').replace('v4.ts','v5.ts').replace('Ep02-v4-picture','Ep02-v5-picture'))
