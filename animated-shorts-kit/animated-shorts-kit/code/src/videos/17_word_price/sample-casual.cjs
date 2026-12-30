const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {MsEdgeTTS, OUTPUT_FORMAT} = require('../06_biringan/voice-tools/node_modules/msedge-tts');

process.chdir(__dirname);
const takes = [
  {id:'baon', text:'Ma, pahingi ng baon.', rate:-6, pitch:-8, pause:.62, gain:1},
  {id:'reaction', text:'Ay, grabe naman.', rate:-4, pitch:-13, pause:.73, gain:.91},
  {id:'question', text:'Ha? Sandali lang.', rate:1, pitch:-5, pause:.68, gain:.96},
  {id:'attendance', text:'Present po.', rate:4, pitch:-10, pause:.13, gain:1.02},
];
const out = path.resolve('../../../out/Jepoy-Voice-Sample-Casual.mp3');

async function record(take) {
  const folder = path.resolve('vo/casual',take.id);
  fs.mkdirSync(folder,{recursive:true});
  for(let attempt=1;attempt<=3;attempt++){
    const client = new MsEdgeTTS({connectionTimeoutMs:12000,synthesisTimeoutMs:16000});
    try {
      await client.setMetadata('fil-PH-AngeloNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const result = await client.toFile(folder,take.text,{
        rate:(take.rate>=0?'+':'')+take.rate+'%',
        pitch:take.pitch+'Hz',
      });
      if(!fs.statSync(result.audioFilePath).size) throw new Error('Empty voice take');
      return result.audioFilePath;
    }catch(error){
      console.error(take.id,attempt,error.message);
      if(attempt===3) throw error;
    }finally{
      client.close();
    }
  }
}

async function makeSample(){
  const files = await Promise.all(takes.map(record));
  const parts = takes.map((take,i) =>
    '['+i+':a]silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.055,'+
    'areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.13,areverse,'+
    'highpass=f=70,volume='+take.gain+',apad=pad_dur='+take.pause+',asetpts=N/SR/TB[a'+i+']'
  );
  const labels = takes.map((_,i)=>'[a'+i+']').join('');
  const filter = parts.join(';')+';'+labels+'concat=n='+takes.length+':v=0:a=1,alimiter=limit=0.86:level=0,asetpts=N/SR/TB[out]';
  execFileSync('ffmpeg',['-v','error','-y',...files.flatMap(file=>['-i',file]),
    '-filter_complex',filter,'-map','[out]','-ar','24000','-ac','1','-b:a','64k',out],{stdio:'inherit'});
  execFileSync('ffmpeg',['-v','error','-i',out,'-f','null','-'],{stdio:'inherit'});
}
makeSample().catch(error=>{console.error(error);process.exitCode=1;});
