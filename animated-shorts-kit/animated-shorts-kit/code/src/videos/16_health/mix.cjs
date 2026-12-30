const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const lines = require('./lines.json');

process.chdir(__dirname);
const rate = 24000;
const fps = 30;
const frames = 900;
const samplesPerFrame = rate / fps;
const voice = new Float32Array(frames * samplesPerFrame);
const bed = new Float32Array(voice.length);
const phrases = {
  hook: ['HA?!', 'Kakagising ko lang,', 'bakit 15 HP na lang ako?!'],
  narrator: ['Paano kung may health bar', 'ang bawat tao?', 'At lahat ng ginagawa mo,', 'may damage?'],
  heal: ['Ayos!', "Healing pala ’to eh!"],
  mom: ['Jepoy!', 'Hugasan mo lahat', 'ng pinggan!'],
  teacher: ['Okay class,', 'surprise quiz!', 'One hundred items.'],
  one: ["MA’AM,", 'ONE HP NA LANG PO AKO!'],
  crush: [],
  yes: ['YES!', 'ETO NA ’YON!'],
  friend: [],
  system: ['Watch an ad', 'to revive?'],
  end: ['PUTEK,', 'MAY ADS NA NAMAN?!'],
};

function ffmpeg(args, input) {
  return execFileSync('ffmpeg', ['-v', 'error', ...args], {input, maxBuffer: 8 * 1024 * 1024});
}
function samples(buffer) {
  return new Float32Array(buffer.buffer, buffer.byteOffset, buffer.length / 4);
}
const story = lines.map(cue => {
  const input = samples(ffmpeg(['-i', 'vo/' + cue.id + '.mp3', '-ar', String(rate), '-ac', '1', '-f', 'f32le', '-']));
  const start = Math.max(0, input.findIndex(x => Math.abs(x) > .008) - 300);
  const end = Math.min(input.length, input.findLastIndex(x => Math.abs(x) > .006) + 900);
  const trimmed = input.subarray(start, end);
  if (!trimmed.length) throw new Error('Missing voice for ' + cue.id);
  const window = cue.end - cue.start - .018;
  const speed = Math.max(cue.id === 'end' ? .68 : cue.id === 'one' ? .86 : 1,
    trimmed.length / (window * rate));
  const robot = cue.id === 'system' ? ',highpass=f=280,lowpass=f=3400,aecho=0.8:0.78:33:0.17' : '';
  const processed = samples(ffmpeg([
    '-f','f32le','-ar',String(rate),'-ac','1','-i','-',
    '-af','atempo=' + speed.toFixed(4) + robot, '-f','f32le','-',
  ], Buffer.from(trimmed.buffer, trimmed.byteOffset, trimmed.byteLength)));
  const count = Math.min(processed.length, Math.floor((cue.end - cue.start) * rate));
  const dur = count / rate;
  let squares = 0;
  for (let i=0; i<count; i++) squares += processed[i] ** 2;
  const gain = Math.min(8, .142 / Math.sqrt(squares / count));
  const offset = Math.round(cue.start * rate);
  const lip = [];
  for (let i=0; i<count; i++) {
    const edge = Math.min(1, i / 72, (count-i) / 210);
    const s = .82 * Math.tanh(processed[i] * gain * 1.4) * edge;
    voice[offset+i] = s;
    const f = Math.floor(i / samplesPerFrame);
    lip[f] = Math.min(1, (lip[f] || 0) + Math.abs(s) * .011);
  }
  const caption = phrases[cue.id];
  const weight = line => line.replace(/[^a-z0-9]/gi,'').length + 4;
  const total = caption.reduce((sum,line) => sum + weight(line), 0);
  let read = 0;
  const captions = caption.map(line => {
    const at = read / total * (dur - .07);
    read += weight(line);
    return [at, line];
  });
  console.log(cue.id, cue.start, dur.toFixed(2), 'tempo', speed.toFixed(2));
  return {id: cue.id, start: cue.start, dur, lip, captions};
});

let seed = 293;
function hit(at, hz, dur, gain, endHz=hz, grit=0, square=0) {
  let phase=0, noise=0;
  for(let i=0; i<dur*rate; i++) {
    const u=i/(dur*rate),k=Math.round(at*rate)+i;
    if(k>=bed.length) break;
    phase+=2*Math.PI*(hz+(endHz-hz)*u)/rate;
    seed=seed*16807%2147483647;
    noise=.78*noise+.22*(seed/1073741824-1);
    const s=Math.sin(phase);
    bed[k]+=gain*Math.min(1,i/100)*(1-u)**2*(s+square*Math.sin(phase*3)+noise*grit);
  }
}
for(let i=0;i*.24<24.12;i++){
  const t=i*.24,n=[146.83,196,164.81,220][Math.floor(i/8)%4];
  if(i%4===0){hit(t,n/2,.42,.05);hit(t,110,.15,.058,46);}
  if(i%4===2)hit(t,177,.095,.023,110,4);
  if([1,4,6].includes(i%8))hit(t,n*(i%8===4?2.5:2),.19,.027,n*2,0,.2);
}
for(const at of [.40,.67,2.56,15.30,16.54,17.03])hit(at,920,.17,.115,683,0,.25);
for(const at of [3,4,5,6,18.07,22.46])hit(at,840,.17,.075,540,0,.22);
for(const at of [7.57,20.60])for(const [i,n] of [659,880,1047,1319].entries())hit(at+i*.082,n,.31,.095,n,0,.19);
for(const at of [11.10,14.91]){hit(at,187,.39,.17,44,2.5);hit(at+.08,349,.20,.06,160,0,.29);}
hit(24.17,260,.57,.28,39,2.3,.35);
hit(24.78,135,.30,.21,31,3.0);
for(const [i,n] of [415,330,262,131].entries())hit(25.16+i*.14,n,.46,.096,n*.88,0,.33);
hit(25.94,700,.18,.071,898,0,.23);
hit(29.86,123,.17,.065,42,2);
const out = Buffer.alloc(voice.length * 2);
for(let i=0;i<voice.length;i++) {
  const s = Math.tanh(voice[i] + bed[i] * (Math.abs(voice[i])>.014?.77:1));
  out.writeInt16LE(Math.round(s * 31700),i*2);
}
fs.writeFileSync('mix.pcm',out);
fs.writeFileSync('timing.json',JSON.stringify({frames,story}));
