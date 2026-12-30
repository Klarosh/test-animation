const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {MsEdgeTTS,OUTPUT_FORMAT}=require('../06_biringan/voice-tools/node_modules/msedge-tts');
const base=__dirname;
const dirs={'thoughts':'18_thoughts','steps':'19_steps'};
const jobs=process.argv.slice(2).map(k=>path.join(base,'..',dirs[k]));
const sr=24000;
const run=(args,input)=>execFileSync('ffmpeg',['-v','error',...args],{input,maxBuffer:16*1024*1024});
const float=b=>new Float32Array(b.buffer,b.byteOffset,b.length/4);
const decode=f=>float(run(['-i',f,'-ar','24000','-ac','1','-f','f32le','-']));
async function take(dir,voice,line){
 const [id,who,,,,style]=line;
 const approved=path.join(dir,'approved-vo',id+'.mp3');
 if(fs.existsSync(approved))return approved;
 const folder=path.join(dir,'scratch-vo',id);
 fs.mkdirSync(folder,{recursive:true});
 const target=path.join(folder,'take.mp3');
 if(fs.existsSync(target)&&fs.statSync(target).size)return target;
 for(let attempt=1;attempt<=3;attempt++){
  const tts=new MsEdgeTTS({synthesisTimeoutMs:18000});
  try{
   await tts.setMetadata(voice,OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,{voiceLocale:'fil-PH'});
   const result=await tts.toFile(folder,line[4],{
    rate:style==='thought'?'-3%':who==='kid'?'+2%':'-3%',
    pitch:who==='kid'?'0Hz':who==='teacher'?'-7Hz':'-3Hz'
   });
   if(!fs.statSync(result.audioFilePath).size)throw new Error('Empty voice take');
   fs.renameSync(result.audioFilePath,target);
   return target;
  }catch(e){console.error(id,attempt,e.message);if(attempt===3)throw e;}
  finally{tts.close();}
 }
}
function makeMix(dir,episode,sources){
 const frames=episode.seconds*30, mix=new Float32Array(frames*800), fx=new Float32Array(mix.length);
 const story=episode.lines.map(([id,who,start,end,text,style],index)=>{
  const a=decode(sources[index]);
  const lo=Math.max(0,a.findIndex(x=>Math.abs(x)>.006)-530);
  const hi=Math.min(a.length,a.findLastIndex(x=>Math.abs(x)>.006)+850);
  if(hi<=lo)throw new Error('Empty decoded take '+id);
  const source=a.subarray(lo,hi), allowed=(end-start)*sr;
  const tempo=Math.max(1,source.length/(allowed-220));
  const data=tempo>1.002?float(run(['-f','f32le','-ar','24000','-ac','1','-i','-','-af','atempo='+tempo.toFixed(5),'-f','f32le','-'],
    Buffer.from(source.buffer,source.byteOffset,source.byteLength))):source;
  const n=Math.min(data.length,Math.floor(allowed));
  const peak=data.subarray(0,n).reduce((m,x)=>Math.max(Math.abs(x),m),0);
  const rms=Math.sqrt(data.subarray(0,n).reduce((a,x)=>a+x*x,0)/n);
  const gain=Math.min(.76/peak,.139/rms);
  const offset=Math.round(start*sr);
  const lip=new Array(Math.ceil(n/800)).fill(0);
  for(let i=0;i<n;i++){
   const value=data[i]*gain*Math.min(1,i/100,(n-i)/240);
   mix[offset+i]=value;
   lip[Math.floor(i/800)]+=Math.abs(value)*.011;
  }
  console.log(path.basename(dir),id,(n/sr).toFixed(2),'tempo',tempo.toFixed(2));
  return {id,who,start,dur:n/sr,text,style,lip:lip.map(x=>Math.min(1,x))};
 });
 let seed=34;
 function hit(t,h,d,a,tail=h,grit=0){
  let phase=0,noise=0;
  for(let i=0;i<Math.round(sr*d);i++){
   const k=Math.round(t*sr)+i;
   if(k>=fx.length)break;
   const u=i/(sr*d);
   phase+=2*Math.PI*(h+(tail-h)*u)/sr;
   seed=seed*16807%2147483647;
   noise=.71*noise+.29*(seed/1073741824-1);
   fx[k]+=a*Math.min(1,i/150)*(1-u)**2*(Math.sin(phase)+noise*grit);
  }
 }
 const thoughts=episode.seconds===26;
 for(let i=0;i<episode.seconds/.28;i++){
  const t=i*.28,b=[146.8,174.6,130.8,196][Math.floor(i/8)%4];
  if(i%4===0)hit(t,b/2,.36,.027);
  if(i%4===2)hit(t,141,.086,.015,76,2.8);
  if(i%8===1||i%8===5)hit(t,b*2,.22,.020);
 }
 if(thoughts){
  for(const line of story.filter(x=>x.style==='thought')){
   hit(Math.max(0,line.start-.05),580,.23,.039,825);
  }
  hit(1.52,135,.20,.085,65,2);
  hit(16.10,240,.32,.032,125,3);
  for(const t of [24.53,24.68,24.83])hit(t,960,.42,.084,760);
 }else{
  const clicks=[.27,...Array.from({length:19},(_,i)=>12.04+i*.335)];
  for(const t of clicks){hit(t,990,.105,.045,520);hit(t,107,.10,.034,57,2);}
  for(const t of [5.84,6.38,7.10,7.62,26.16,26.64])hit(t,145,.19,.055,68,1.8);
  hit(8.24,1050,.24,.055,1290);
  hit(25.7,199,.23,.071,103,1.3);
 }
 const out=Buffer.alloc(mix.length*2);
 for(let i=0;i<mix.length;i++){
  const voice=mix[i],music=fx[i]*(Math.abs(voice)>.015?.7:1);
  out.writeInt16LE(Math.round(31000*Math.tanh(voice+music)),i*2);
 }
 fs.writeFileSync(path.join(dir,'mix.pcm'),out);
 fs.writeFileSync(path.join(dir,'timing.json'),JSON.stringify({frames,story}));
}
async function build(){
 if(!jobs.length)throw new Error('Choose thoughts or steps');
 for(const dir of jobs){
  const episode=require(path.join(dir,'episode.json'));
  const takes=[];
  for(let i=0;i<episode.lines.length;i+=3){
   takes.push(...await Promise.all(episode.lines.slice(i,i+3).map(line=>take(dir,episode.voices[line[1]],line))));
  }
  makeMix(dir,episode,takes);
 }
}
build().catch(e=>{console.error(e);process.exitCode=1;});
