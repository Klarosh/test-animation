const fs=require('fs'),prev=fs.readFileSync('../16_teke/v4.ts','utf8')
const classic='const classic=(()=>{const stage=new T.Group();\n'+prev.slice(prev.indexOf('const sphere='),prev.indexOf('const key='))+prev.slice(prev.indexOf('function rig(g)'),prev.indexOf(' if(!g)for(let j=-5'))+'\nreturn {h,eyes,locks}} return rig(false)})()\n'
fs.writeFileSync('cast3.txt',fs.readFileSync('series.txt','utf8')+'\n'+classic)
require('./final3.cjs')
fs.writeFileSync('renderSeries.cjs',fs.readFileSync('render.cjs','utf8').replace('Hachi-Ep03-3D-clean','Hachi-Ep03-Series-clean'))
