const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
process.chdir(__dirname);
const hz=24000;
// These edits use the five supplied takes. Timestamps are seconds within each MP3.
const clips=[
 ['hook','01-jepoy',0,2.14,1.09,['Pinakamalaking pagkakamali ko?']],
 ['setup','01-jepoy',5.76,10.51,1.30,['May paligsahan sa tapat ng tindahan.','Ang mananalo, may malaking premyo.']],
 ['sam','01-jepoy',10.67,14.91,1.17,['Una, tinalo ko si Sam.','Isang segundo lang.','Bagsak!']],
 ['dadLine','02-tatay',2.56,4.06,1.00,['Ang lakas mo, anak!']],
 ['lolo','03-jepoy',0,3.80,1.13,['Pati si Lolo, ngumiti lang.','Tapos biglang sumuko.']],
 ['final','03-jepoy',7.04,9.93,1.10,['Hanggang sa huling laban…','Si Nanay.']],
 ['momLine','04-nanay',0,1.92,1.00,['Anak, good luck.']],
 ['flick','05-jepoy',0,2.38,1.08,['Isang pitik lang…','Panalo ako?']],
 ['celebrate','05-jepoy',2.57,5.76,1.14,['Nag-celebrate ang buong kanto.','May trophy pa!']],
 ['plaque','05-jepoy',9.64,13.10,1.08,['Champion.','Tagahugas ng plato.','Isang linggo.']],
 ['plot','05-jepoy',13.24,18.84,1.19,['Kaya pala lahat sila nagpapatalo!','At si Nanay?','Siya ang nag-organize ng paligsahan.']],
 ['lesson','05-jepoy',19.17,25.19,1.19,['Lesson learned.','Pag masyadong madaling manalo,','basahin mo muna ang premyo.']],
];
const processAudio=(args,input)=>execFileSync('ffmpeg',['-v','error',...args],{input,maxBuffer:16*1024*1024});
const decode=buf=>new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
const originals=new Map();
let offset=Math.round(.045*hz);
const story=[];
const speech=clips.map(([id,name,start,end,tempo,text])=>{
 if(!originals.has(name))originals.set(name,decode(processAudio(['-i',path.join('vo',name+'.mp3'),'-ar','24000','-ac','1','-f','f32le','-'])));
 const source=originals.get(name);
 const first=Math.round(start*hz),last=Math.round(end*hz);
 if(last>source.length)throw new Error('Source range outside '+name);
 const piece=source.subarray(first,last);
 const trim=decode(processAudio(['-f','f32le','-ar','24000','-ac','1','-i','-','-af',
  'atempo='+tempo,'-f','f32le','-'],Buffer.from(piece.buffer,piece.byteOffset,piece.byteLength)));
 const peak=trim.reduce((m,x)=>Math.max(Math.abs(x),m),0);
 const rms=Math.sqrt(trim.reduce((sum,x)=>sum+x*x,0)/trim.length);
 const gain=Math.min(.77/peak,.122/rms,4);
 const lip=new Array(Math.ceil(trim.length/800)).fill(0);
 const samples=Float32Array.from(trim,(x,i)=>{
  const value=x*gain*Math.min(1,i/150,(trim.length-i)/220);
  lip[Math.floor(i/800)]+=Math.abs(value)*.012;
  return value;
 });
 const who=name.includes('tatay')?'dad':name.includes('nanay')?'mom':'kid';
 const cue={id,who,start:offset/hz,dur:trim.length/hz,text,lip:lip.map(x=>Math.min(1,x))};
 story.push(cue);
 console.log(id,cue.start.toFixed(2),cue.dur.toFixed(2));
 const entry={offset,samples};
 offset+=samples.length+Math.round((id==='plaque'?.14:id==='momLine'?.14:.056)*hz);
 return entry;
});
const frames=Math.ceil((offset/hz+.78)*30);
if(frames/30>45||frames/30<35)throw new Error('Film duration outside target: '+frames/30);
const mix=new Float32Array(frames*800);
for(const {offset,samples} of speech)mix.set(samples,offset);
let seed=453;
const at=id=>story.find(x=>x.id===id).start;
const end=id=>{const cue=story.find(x=>x.id===id);return cue.start+cue.dur;};
function effect(at,h,d,volume,tail=h,rough=0){
 let phase=0,noise=0;
 for(let i=0;i<Math.round(hz*d);i++){
  const k=Math.round(at*hz)+i;
  if(k>=mix.length||k<0)continue;
  const u=i/(hz*d);
  seed=seed*16807%2147483647;
  noise=.68*noise+.32*(seed/1073741824-1);
  phase+=6.283185*(h+(tail-h)*u)/hz;
  mix[k]+=volume*Math.min(1,i/160)*(1-u)**2*(Math.sin(phase)+noise*rough);
 }
}
for(const t of [.10,.28,at('celebrate')+.22,at('celebrate')+.42])effect(t,137,.20,.034,85,5);
effect(end('sam')-.34,155,.31,.16,48,2.2);
effect(at('dadLine')-.045,190,.29,.055,105,2.2);
effect(end('lolo')-.18,360,.22,.042,192,1.2);
effect(at('flick')+.30,790,.15,.065,410,1.1);
effect(at('plaque')+.06,326,.48,.115,94,1.1);
effect(at('plaque'),1700,.24,.073,225,3.8);
effect(at('plaque')+.19,116,.32,.081,48,2);
effect(at('plot')+.20,185,.28,.092,63,2);
for(let i=0;i<4;i++)effect(at('lesson')+.18+i*.26,[1220,1510,1340,1490][i],.26,.040,880,1.1);
const output=Buffer.alloc(mix.length*2);
for(let i=0;i<mix.length;i++)output.writeInt16LE(Math.round(31900*Math.tanh(mix[i])),i*2);
fs.writeFileSync('mix.pcm',output);
fs.writeFileSync('timing.json',JSON.stringify({frames,story}));
console.log('Length',frames/30,'seconds');
