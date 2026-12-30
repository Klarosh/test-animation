const fs=require('fs'),{MsEdgeTTS,OUTPUT_FORMAT}=require('../06_biringan/voice-tools/node_modules/msedge-tts')
;(async()=>{
let lines=fs.readFileSync('linesV2.txt','utf8').trim().split(/\r?\n/)
for(let [i,line] of lines.entries()){
 let [a,e,s]=line.split('|'),ghost=[14].includes(i)
 let dir='voicesV2/'+i
 if(fs.existsSync(dir+'.mp3'))continue
 fs.mkdirSync(dir,{recursive:true})
 let t=new MsEdgeTTS({synthesisTimeoutMs:18000})
 await t.setMetadata('en-US-'+line.split('|')[3]+'Neural',OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,{wordBoundaryEnabled:true})
 let res=await t.toFile(dir,s,{pitch:i===0||i===2?'+0Hz':i<9&&line.endsWith('Brian')?'+4Hz':'+0Hz',rate:[0,4,8,11].includes(i)?'-6%':i===5?'+6%':'+0%'})
 fs.renameSync(res.audioFilePath,dir+'.mp3')
 console.log(i);t.close?.()
}
process.exit(0)})().catch(e=>{console.error(e.message);process.exit(1)})



