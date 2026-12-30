const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
let prev=read('../16_teke/v4.ts')
fs.writeFileSync('film.ts',[prev.split('function scissors(')[0],read('cast3.txt'),read('farm3.txt'),read('escapeNew.txt'),read('room3.txt'),prev.slice(prev.indexOf('async function main()')).replaceAll('1200','1800').replaceAll('/30','/60')].join('\n'))
fs.writeFileSync('render.cjs',read('../16_teke/render4.cjs').replace('1200','1800').replace('Teke-Teke-Ep02-v4-picture','Hachi-Ep03-3D-clean').replace('v4.ts','film.ts').replace("'-framerate','30'","'-framerate','60'").replace(/const samples=.*/,"const samples=[0,.4,1.7,2.8,3.4,5.3,6.2,7.6,8.3,9.6,10.2,11.3,12.5,13.9,14.4,15.5,16.4,17.6,18.6,19.3,20.8,21.7,22.7,23.7,24.6,25.5,26.5,27.6,28.6,29.98].map(x=>Math.floor(x*60))"))


