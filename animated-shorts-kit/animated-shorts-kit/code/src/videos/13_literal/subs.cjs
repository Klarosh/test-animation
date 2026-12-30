const fs=require('fs'),{story}=require('./timing.json')
const stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',')
let rows=[]
function sub(t,end,line){rows.push([rows.length+1,stamp(t)+' --> '+stamp(end),line].join('\n'))}
for(let q of story){
 let txt=q.text
 if(txt.length>36){
 let k=txt.indexOf(' ',Math.floor(txt.length/2)-2)
 txt=txt.slice(0,k)+'\n'+txt.slice(k+1)
 }
 sub(q.start,q.start+q.dur,txt)
 if(q.fx)sub(q.start+q.dur,q.start+q.dur+.54,'[Huss! Huss! Huss!]')
}
fs.writeFileSync('../../../out/Every-Word-Comes-True-EN.srt',rows.join('\n\n')+'\n')
console.log(rows.length,rows.at(-1))
