const {MsEdgeTTS,OUTPUT_FORMAT}=require('../06_biringan/voice-tools/node_modules/msedge-tts'),fs=require('fs');
process.chdir(__dirname);
(async()=>{
const lines=fs.readFileSync('lines.txt','utf8').trim().split(/\r?\n/);
for(const [i,row] of lines.entries()){
 let [id,line,r,p]=row.split('|'); if(id!=='hm')continue; id='hm2'; line='Nag-comment ka ng eyts em, kahit nasa caption na?!'; if(!line||fs.existsSync('vo/'+id+'.mp3'))continue;
 for(let attempt=0;attempt<3;attempt++)try{
 const t=new MsEdgeTTS({synthesisTimeoutMs:16000});
 await t.setMetadata('fil-PH-'+(id==='aunt'?'Blessica':'Angelo')+'Neural',OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,{wordBoundaryEnabled:true});
 const dir='vo/'+id;fs.mkdirSync(dir,{recursive:true});
 const plus=x=>+x>=0?'+'+x:x;
 let out=await t.toFile(dir,line,{rate:plus(r)+'%',pitch:plus(p)+'Hz'});
 fs.renameSync(out.audioFilePath,dir+'.mp3');console.log(i,id);t.close?.();break;
 }catch(e){console.log(id,e.message);if(attempt===2)process.exit(1)}
}
process.exit(0)})()

