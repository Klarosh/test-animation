const fs=require('fs'),{MsEdgeTTS,OUTPUT_FORMAT}=require('../06_biringan/voice-tools/node_modules/msedge-tts')
;(async()=>{
let lines=['||In Japan, they call her Teke Teke.','||In Japan, they call her Tekke Tekke.','||In Japan, they call her テケテケ。','||In Japan, they call her Tecke Tecke.']
for(let [i,line] of lines.entries()){
 let [a,e,s]=line.split('|'),ghost=[14].includes(i)
 let dir='pron/'+i
 if(fs.existsSync(dir+'.mp3'))continue
 fs.mkdirSync(dir,{recursive:true})
 let t=new MsEdgeTTS({synthesisTimeoutMs:18000})
 await t.setMetadata((i===2?'en-US-':'en-US-')+(ghost?'Aria':'Andrew')+'Neural',OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,{wordBoundaryEnabled:true})
 let res=await t.toFile(dir,s,{pitch:ghost?'-5Hz':'-9Hz',rate:ghost?'-9%':([3,6,13,16,26].includes(i)?'+12%':'+4%')})
 fs.renameSync(res.audioFilePath,dir+'.mp3')
 console.log(i);t.close?.()
}
process.exit(0)})().catch(e=>{console.error(e.message);process.exit(1)})


