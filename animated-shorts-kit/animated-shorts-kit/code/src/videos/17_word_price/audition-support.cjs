const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const {MsEdgeTTS, OUTPUT_FORMAT} = require('../06_biringan/voice-tools/node_modules/msedge-tts');

process.chdir(__dirname);
const rate=24000;
const out=path.resolve('../../../out');
const roles={
  nanay:{voice:'en-US-EmmaMultilingualNeural', lines:[
    {id:'rule',text:'Singkwenta kada salita, anak.',rate:-5,pitch:-6},
  ]},
  tindero:{voice:'en-US-AndrewMultilingualNeural',lines:[
    {id:'vendor',text:'Ilan, boss?',rate:2,pitch:1},
    {id:'vendor2',text:'Ah, lima? Sige.',rate:-3,pitch:0},
  ]},
  teacher:{voice:'en-US-AvaMultilingualNeural',lines:[
    {id:'teacher',text:'Jepoy?',rate:-2,pitch:-6},
    {id:'prayer',text:'Sige, ikaw mag-lead ng prayer.',rate:1,pitch:-9},
    {id:'louder',text:'Lakasan mo.',rate:-5,pitch:-10},
  ]},
};

function run(args,input){
  return execFileSync('ffmpeg',['-v','error',...args],{input,maxBuffer:12*1024*1024});
}
function readAudio(file){
  const b=run(['-i',file,'-ar',String(rate),'-ac','1','-f','f32le','-']);
  return new Float32Array(b.buffer,b.byteOffset,b.length/4);
}
function trim(data){
  const lo=Math.max(0,data.findIndex(x=>Math.abs(x)>.006)-1100);
  const hi=Math.min(data.length,data.findLastIndex(x=>Math.abs(x)>.005)+2300);
  if(hi<=lo)throw new Error('Empty take');
  return data.subarray(lo,hi);
}
function normalized(data, target=.12){
  const power=data.reduce((n,x)=>n+x*x,0);
  const peak=data.reduce((n,x)=>Math.max(n,Math.abs(x)),0);
  const gain=Math.min(target/Math.sqrt(power/data.length),.88/peak,8);
  return Float32Array.from(data,(sample,i)=>sample*gain*Math.min(1,i/100,(data.length-i)/280));
}
function pause(seconds){return new Float32Array(Math.round(seconds*rate));}
function exportAudio(name,clips){
  const data=Buffer.concat(clips.map(samples=>Buffer.from(samples.buffer,samples.byteOffset,samples.byteLength)));
  const output=path.join(out,name+'.mp3');
  run(['-y','-f','f32le','-ar',String(rate),'-ac','1','-i','-','-b:a','96k',output],data);
  run(['-i',output,'-f','null','-']);
}

async function record(voice,cue){
  const dir=path.resolve('vo/support-audition',cue.id);
  fs.mkdirSync(dir,{recursive:true});
  const cleanFile=path.join(dir,'take.mp3');
  if(fs.existsSync(cleanFile)&&fs.statSync(cleanFile).size)return normalized(trim(readAudio(cleanFile)));
  for(let i=1;i<=3;i++){
    const client=new MsEdgeTTS({synthesisTimeoutMs:18000});
    try{
      await client.setMetadata(voice,OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,{voiceLocale:'fil-PH'});
      const result=await client.toFile(dir,cue.text,{
        rate:(cue.rate>=0?'+':'')+cue.rate+'%',
        pitch:(cue.pitch>=0?'+':'')+cue.pitch+'Hz',
      });
      const take=normalized(trim(readAudio(result.audioFilePath)));
      fs.renameSync(result.audioFilePath,cleanFile);
      console.log(cue.id,voice,(take.length/rate).toFixed(2)+'s');
      return take;
    }catch(error){
      console.error(cue.id,i,error.message);
      if(i===3)throw error;
    }finally{
      client.close();
    }
  }
}

async function audition(){
  const parts={};
  await Promise.all(Object.entries(roles).map(async ([role, spec])=>{
    const clips=[];
    for(const cue of spec.lines){
      const clip=await record(spec.voice,cue);
      parts[cue.id]=clip;
      clips.push(clip,pause(.48));
    }
    exportAudio('Voice-Audition-'+role,clips);
  }));
  const jepoy=readAudio(path.join(out,'Jepoy-ElevenLabs-Voice-Preview.mp3'));
  const cut=(a,b)=>normalized(jepoy.subarray(Math.round(a*rate),Math.round(b*rate)));
  exportAudio('Presyo-Salita-Voice-Audition',[
    cut(0,1.91),pause(.33),parts.rule,pause(.27),cut(2.20,4.60),pause(.74),
    parts.vendor,pause(.55),parts.vendor2,pause(.84),
    parts.teacher,pause(.31),cut(4.74,6.08),pause(.36),parts.prayer,pause(.75),parts.louder,pause(.22),
  ]);
}
audition().catch(error=>{console.error(error);process.exitCode=1;});
