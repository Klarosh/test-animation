const fs=require('fs')
let f=fs.readFileSync('film.ts','utf8')
f=f.slice(0,f.indexOf('if(road){'))+fs.readFileSync('jeep.txt','utf8')+f.slice(f.indexOf('}else if(ad){'))
f=f.replace('360:720','432:1080').replace('512,512','1024,1024').replace('PCFShadowMap','PCFSoftShadowMap').replace('root.clear();','cam.fov=36;cam.updateProjectionMatrix();root.clear();')
.replace("if(is('no'))text='AYOKO NAAA!'","if(is('no'))text=n<1?'MA!':'PA-SKIP NAMAN!'")
.replace("if(is('yes'))text='MALAMANG!'","").replace("if(is('stop'))text='PARA!'","if(is('stop'))text=n<1?'MANONG!':'PARA PO!'")
.replace('TRIAL EXPIRED','CANCELLED').replace('DODGE?','IWASAN?').replace('DODGE TSINELAS','IWAS TSINELAS').replace('30-Math.floor(s-2)','30-Math.floor(s)').replace('u>.34','u>.53')
.replace("sign(kitchen?'KAIN TAYO!':'BAHAY NAMIN',0,2.12,-2.25,2.26,.39,teal)",`
 for(let a of [-1,1]){
 obj(a*.89,1.79,-2.28,.68,.86,.055,'#984834')
 obj(a*.89,1.79,-2.24,.57,.75,.04,white)
 obj(a*.89,1.79,-2.21,.5,.67,.01,'#60dada')
 ball(a*.9,1.88,-2.18,.34,.34,.03,gold)
 ball(a*.84,1.56,-2.16,.45,.19,.03,teal)
 }
 obj(0,.43,-1.84,2.65,.74,.68,'#9f4e33')
 obj(0,.83,-1.84,2.8,.1,.76,'#f7c582')
 for(let k=-1;k<=1;k++){obj(k*.86,.45,-1.47,.78,.59,.04,'#ce7344');ball(k*.86,.63,-1.42,.09,.09,.075,gold)}
 tube(.87,1,-1.8,.28,.31,blue)
 for(let i=-2;i<=2;i++)ball(.87+.09*i,1.28,-1.8,.13,.44,.13,'#389752').rotation.z=-i*.42
 tube(-.85,.94,-1.8,.47,.13,white)
 for(let i=-1;i<=1;i++)ball(-.85+.13*i,1.05,-1.8,.19,.19,.19,i?red:gold)
 `)
.replace('if(j<=4){',`
 for(let i=-5;i<6;i++){obj(i*.68,.002,0,.009,.004,12,'#d19b69');obj(0,.002,i*.68,10,.004,.009,'#d19b69')}
 obj(0,.88,-2.24,12,.08,.1,white)
 if(j<=4){
 for(let y of [.55,1.34]){obj(0,y,-1.976,1.22,.63,.022,'#076e70');obj(0,y,-1.96,1.14,.55,.021,teal)}
 `)
.replace('4.7-.49*e,0,.05','4.28-.98*e,.33-.56*e,.18-.28*e')
.replace('wave:.8','wave:.8,waveT:t*1.6,lean:.1*wave')
.replace('2.58,{nod','2.58,{nod')
.replace('-.08,-.06','-.28+.46*e,-.16+.18*e')
.replace('4.95-1.36*e:3.68-.31*e,.26-.22*e,.09','4.66-1.27*e:3.68-.46*e,.38-.43*e,.19-.31*e')
.replace("let expr=yell?", "let expr=is('no')?'wow':is('yes')&&u>.36?'grin':yell?")
.replace('lean:yell?.16*pulse:.05*wave','tilt:.12*wave+.07*sin(10*t),nod:.11*lip+.08*sin(8*t),lean:yell?.19*pulse:.08*wave')
.replace('if(kitchen&&!yell){','if(kitchen&&!yell){')
.replace('if(is(\'two\'))hand=1.17','if(is(\'two\'))hand=1.17-.2*e+.03*sin(25*t)')
.replace("if(is('free'))opt.arms", "if(is('yes'))opt.hands={r:[-.35,.93+.17*wave,.39]};if(is('free'))opt.arms")
.replace('2.5-.44*e','2.92-.57*e').replace('3.56-.45*e','3.9-.75*e')
.replace('d,.19-.37*e,kitchen?.14:.02','d+(yell?.38*Math.exp(-9*s):0),(j%2?1:-1)*(.31-.56*e),kitchen?.22-.18*e:.15-.26*e')
.replace('r.render(scene,cam);',`
 if(!road)cam.rotateZ((yell?.067:.02)*sin(5*t)*pulse)
 if(ad){
 for(let k=0;k<18;k++){let a=k*pi/9+t*.35;obj(3*cos(a),1+3*sin(a),-2,.31,5,.04,is('ad')?'#55dfc7':'#ffaa53').rotation.z=a-pi/2}
 }
 r.render(scene,cam);`)
.replace('scene.background=new T.Color(\'#72cafa\')\nfunction adbar',`
 const shade=g.createRadialGradient(270,415,170,270,415,645);shade.addColorStop(0,'#22113700');shade.addColorStop(1,'#1d103656');g.fillStyle=shade;g.fillRect(0,0,540,960)
 scene.background=new T.Color('#72cafa')
 function adbar`)
fs.writeFileSync('film.ts',f)
let m=fs.readFileSync('mix.cjs','utf8').replace('let speed=.955;', "let speed=['yes','far','mama','stop','no','hook'].includes(id)?.925:.955;").replace('Number(gap)+.096',"Number(gap)+.18+(id==='ride'?.51:id==='far'?.33:0)").replace("['what','reply','aunt','burn','rant','price','change','share','me','mano','hm','hero']","['run','stop','pre','no','two','free']").replace("['medal','agents','curse','flood','warn','label','special']","['yes','mama','far','home']").replace('const out=Buffer',`
for(let id of ['ride','ad','foodad','home','pay'])hit(at(id)-.09,300,.21,.045,62,5)
for(let t=at('ride');t<at('pay');t+=.053)hit(t,91+16*Math.sin(t*4),.083,.029,55,2)
for(let t=at('wait');t<at('far');t+=.35)hit(t,1060,.1,.047,855)
hit(at('sys'),370,.4,.12,98)
const out=Buffer`)
fs.writeFileSync('mix.cjs',m)
