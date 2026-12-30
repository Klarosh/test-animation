const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
process.chdir(__dirname);
const script = require('./lines.json');
const jepoyOnly = process.argv.includes('--jepoy-only');
const wordTicks = process.argv.includes('--word-ticks');
const retention = wordTicks || process.argv.includes('--retention');
const elevenCast = retention || process.argv.includes('--eleven-cast');
const suffix = wordTicks ? '-word-ticks' : retention ? '-retention' :
  elevenCast ? '-eleven-cast' : jepoyOnly ? '-jepoy-only' : '';
const edit = retention ? require('./retention-edit.json') : null;
const tickEdit = wordTicks ? require('./word-tick-edit.json') : null;
const castCues = {
  rule: {role:'nanay', clip:[.06,2.82],start:2.59,end:5.39},
  what: {start:5.54,end:7.98},
  vendor: {role:'tindero',clip:[.045,1.035]},
  vendor2: {role:'tindero',clip:[1.34,3.08],start:12.64},
  teacher: {role:'teacher',clip:[.058,.94]},
  prayer: {role:'teacher',clip:[1.185,3.42],start:20.22,captionAt:.73},
  louder: {role:'teacher',clip:[3.53,4.56],start:27.15},
};
const rate = 24000;
const frames = 900;
const mix = new Float32Array(rate * 30);
const fx = new Float32Array(mix.length);

function run(args, input) {
  return execFileSync('ffmpeg', ['-v','error',...args], {input,maxBuffer:8*1024*1024});
}
function toSamples(raw) {
  return new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
}
function readVoice(file){
  return toSamples(run(['-i',file,'-ar',String(rate),'-ac','1','-f','f32le','-']));
}
const jepoy = readVoice('../../../out/Jepoy-ElevenLabs-Voice-Preview.mp3');
const cast = elevenCast ? Object.fromEntries(['nanay','tindero','teacher'].map(role=>
  [role,readVoice(path.join('vo','eleven-cast',role+'.mp3'))])) : {};
const story = script.map(baseCue => {
  const cue=elevenCast ? {...baseCue,...castCues[baseCue.id]} : baseCue;
  if(jepoyOnly&&!cue.source){
    return {id:cue.id,start:cue.start,dur:cue.end-cue.start,lip:[],
      captions:cue.captions.map(line=>[0,line])};
  }
  const range=cue.clip||cue.source;
  const recorded=cue.role ? cast[cue.role] : jepoy;
  const input=range ? recorded.subarray(Math.round(range[0]*rate),Math.round(range[1]*rate)) :
    readVoice(path.join('vo',cue.id+'.mp3'));
  const lo = range ? 0 : Math.max(0, input.findIndex(x => Math.abs(x) > .007) - 360);
  const hi = range ? input.length : Math.min(input.length, input.findLastIndex(x => Math.abs(x) > .006) + 1000);
  if(hi<=lo) throw new Error('Silent take: '+cue.id);
  const take = input.subarray(lo,hi);
  const span = cue.end - cue.start;
  const speed = range ? 1 : Math.max(1, take.length / ((span-.018)*rate));
  const filter = ['atempo='+speed.toFixed(4),'highpass=f=80','acompressor=threshold=0.14:ratio=2:attack=12:release=70'];
  const processed = range ? take : toSamples(run(['-f','f32le','-ar','24000','-ac','1','-i','-',
    '-af',filter.join(','),'-f','f32le','-'],Buffer.from(take.buffer,take.byteOffset,take.byteLength)));
  const n = Math.min(processed.length, Math.floor(span*rate));
  if(elevenCast&&n<processed.length)throw new Error('Approved voice take exceeds its cue: '+cue.id);
  const rms = Math.sqrt(processed.subarray(0,n).reduce((s,x)=>s+x*x,0)/n);
  const level = Math.min(8, .146/rms);
  const offset = Math.round(cue.start*rate);
  const lip = new Array(Math.ceil(n/800)).fill(0);
  for(let i=0;i<n;i++){
    const peak = range ? processed[i]*level : .83*Math.tanh(processed[i]*level*1.5);
    const s = peak * Math.min(1,i/66,(n-i)/160);
    mix[i+offset] = s;
    const f = Math.floor(i/800);
    lip[f] = Math.min(1, lip[f]+Math.abs(s)*.011);
  }
  const dur=n/rate, captions=cue.captions.map((line,i)=>[
    i ? (cue.captionAt??(cue.id==='what'?.77:Math.min(.58,dur*.35))) : 0,line]);
  console.log(cue.id, cue.start, dur.toFixed(2), 'tempo', speed.toFixed(2));
  return {id:cue.id,start:cue.start,dur,lip,captions};
});
if(elevenCast){
  for(let i=1;i<story.length;i++){
    const prior=story[i-1];
    if(prior.start+prior.dur>story[i].start)throw new Error('Overlapping dialogue: '+prior.id+' and '+story[i].id);
  }
}
if(retention){
  let balance=edit.startingBalance;
  for(const charge of edit.charges){
    const cue=story.find(q=>q.id===charge.cue);
    const count=cue.captions.flatMap(([,line])=>line.trim().split(/\s+/)).length;
    balance-=edit.pricePerWord*charge.words;
    if(count!==charge.words||balance<0||charge.frame/30<cue.start+cue.dur){
      throw new Error('The amount or timing does not match the spoken phrase: '+charge.cue);
    }
    if(wordTicks){
      const ticks=tickEdit.cueFrames[cue.id];
      if(ticks.length!==count||ticks.some((frame,i)=>frame/30<cue.start||
          frame/30>cue.start+cue.dur||(i>0&&frame<=ticks[i-1]))){
        throw new Error('Word ticks do not match the approved voice take: '+cue.id);
      }
    }
  }
  for(const cue of story){
    if(!(tickEdit??edit).sourceRanges.some(([first,end])=>cue.start>=first/30&&cue.start+cue.dur<=end/30)){
      throw new Error('A retention cut crosses dialogue: '+cue.id);
    }
  }
  if(balance!==0)throw new Error('Final balance must be zero');
}
let seed = 314159;
function tone(at, hz, duration, gain, end=hz, noise=0, upper=0){
  let phase=0, rough=0;
  for(let i=0;i<duration*rate;i++){
    const u=i/(duration*rate), j=Math.round(at*rate)+i;
    if(j>=fx.length) break;
    phase+=2*Math.PI*(hz+(end-hz)*u)/rate;
    seed=seed*16807%2147483647;
    rough=.74*rough+.26*(seed/1073741824-1);
    fx[j]+=gain*Math.min(1,i/95)*(1-u)**2*(Math.sin(phase)+noise*rough+upper*Math.sin(phase*3));
  }
}
function coin(at){
  tone(at,1540,.15,.092,823,0,.24);
  tone(at+.067,988,.20,.084,397,0,.18);
}
const coinTimes=retention ? edit.charges.map(charge=>charge.frame/30) :
  [2.18,elevenCast?7.92:7.38,19.24];
if(wordTicks){
  for(const frame of Object.values(tickEdit.cueFrames).flat()){
    tone(frame/30,1280,.084,.048,934,0,.28);
    tone(frame/30+.031,975,.11,.038,555,0,.16);
  }
}else for(const t of coinTimes)coin(t);
for(const t of [0,8.68,15.35])tone(t,200,.21,.061,70,1.8);
tone(12.31,420,.20,.082,675,0,.32);
tone(14.46,180,.38,.12,86,1.3);
tone(wordTicks?tickEdit.cueFrames.grabe.at(-1)/30+.025:retention?coinTimes[2]+.025:19.28,
  216,.40,.13,55,0,.25);
for(const t of [23.37,23.55])tone(t,290,.20,.099,190,0,.4);
tone(25.40,280,.21,.100,420,2.5);
tone(wordTicks?28.75:28.77,136,.28,.13,50,3.2);
tone(wordTicks?28.86:29.01,440,.34,.070,660,0,.3);
if(jepoyOnly){
  for(const cue of script.filter(cue=>!cue.source))tone(cue.start,480,.15,.048,710,0,.27);
  for(const at of [13.04,13.36,13.66,13.96,14.23])tone(at,520,.14,.057,260,1.4);
  tone(17.25,116,.32,.045,62,3.3);
  tone(22.93,160,.27,.057,63,2.8);
}
for(let i=0;i*.28<22.62;i++){
  const t=i*.28,b=[146.83,196,130.81,164.81][Math.floor(i/8)%4];
  if(i%4===0)tone(t,b/2,.41,.046);
  if(i%4===2)tone(t,177,.073,.020,110,4);
  if(i%8===1||i%8===6)tone(t,b*2,.20,.031,b*2,0,.19);
}
const pcm=Buffer.alloc(mix.length*2);
for(let i=0;i<mix.length;i++){
  const out=Math.tanh(mix[i]+fx[i]*(Math.abs(mix[i])>.018?.8:1));
  pcm.writeInt16LE(Math.round(31700*out),i*2);
}
fs.writeFileSync('mix'+suffix+'.pcm',pcm);
fs.writeFileSync('timing'+suffix+'.json',JSON.stringify({frames,story}));
