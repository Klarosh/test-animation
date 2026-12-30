const fs=require('fs'),{execFileSync:run}=require('child_process')
process.chdir(__dirname)
let a=[],story=[],R=24000
for(let row of fs.readFileSync('lines.txt','utf8').trim().split(/\r?\n/)){
let [id,line]=row.split('|'),b=run('ffmpeg',['-loglevel','error','-i','vo/'+id+'.mp3','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse,atempo=1.05','-f','s16le','-'])
story.push({line,start:a.length/R,len:b.length/2/R})
for(let i=0;i<b.length;i+=2)a.push(b.readInt16LE(i)*.84)
a.push(...Array(id==='sir'?21000:5500).fill(0))
}
function note(t,f,g,d){for(let j=0;j<R*d;j++){let k=Math.floor(t*R)+j;if(k>=a.length)break;let x=j/R;a[k]+=g*Math.sin(6.283*f*x)*Math.min(1,300*x)*Math.exp(-5*x/d)}}
for(let i=0;i<a.length/R*4;i++){let f=[146.83,110,130.81,98][i>>3&3];if(i%4===0)note(i/4,f,1080,.42);if(i%8!==7)note(i/4,f*[4,0,3,6,0,4,5][i%8],510,.23)}
story.forEach(({start},i)=>{if([0,3,4,6,8,9,11].includes(i))for(let j=0;j<5;j++)note(start+.08*j,[6,8,9].includes(i)?700-125*j:660*2**(j/4),2200,.38)})
let pcm=Buffer.alloc(a.length*2);a.forEach((v,i)=>pcm.writeInt16LE(Math.max(-32768,Math.min(32767,v)),i*2))
fs.writeFileSync('mix.pcm',pcm)
fs.writeFileSync('timing.json',JSON.stringify({story,frames:Math.ceil(a.length/R*30)}))
console.log(a.length/R)
let code=fs.readFileSync('../08_v4/render.cjs','utf8').replaceAll('frames-300','frames').replace("'body-'+ver","'Sukli'").replace("...(proof?", "'-f','s16le','-ar','24000','-ac','1','-i','mix.pcm','-af','loudnorm=I=-15:TP=-1.5:LRA=8','-c:a','aac','-b:a','128k','-movflags','+faststart',...(proof?")
fs.writeFileSync('render.cjs',code)
