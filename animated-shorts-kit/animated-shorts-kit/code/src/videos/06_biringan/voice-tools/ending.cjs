const {MsEdgeTTS,OUTPUT_FORMAT}=require("msedge-tts"),fs=require('fs');
(async()=>{
const t=new MsEdgeTTS();
await t.setMetadata('fil-PH-AngeloNeural',OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
const lines=['Sa Pilipinas, lahat ng tao, pinanganak na may isang libong social credit points.','Kapag umabot ka sa zero…','Ipapatapon ka sa Biring-an!'];
for(const [i,line] of lines.entries()){
 if(i!==2)continue; const dir=__dirname+'/alt';fs.mkdirSync(dir,{recursive:true});
 console.log(await t.toFile(dir,line,{rate:'+5%',pitch:'+6Hz'}));
}
process.exit(0)
})().catch(e=>{console.error(e.message);process.exit(1)})

