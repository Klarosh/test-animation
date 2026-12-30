const fs=require('fs'),src=fs.readFileSync('../12_ads_v3/film.ts','utf8')
fs.writeFileSync('film.ts',src.slice(0,src.indexOf('function meal')).replace('function frame(f)',"const chrome='#d1e2f2',snow=new T.MeshStandardMaterial({color:'#ffffff'});function frame(f)")+fs.readFileSync('body.txt','utf8')+'\n'+src.slice(src.indexOf('async function render')))
