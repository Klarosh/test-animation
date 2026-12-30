const fs=require('fs'),{execFileSync:run}=require('child_process');process.chdir(__dirname);
const R=24000,voice=new Float32Array(R*190),music=new Float32Array(voice.length),story=[];
let start=0;
for(const line of fs.readFileSync('lines.txt','utf8').trim().split(/\r?\n/)){
 const [id,text,r,p,gap]=line.split('|'),a='vo/'+id;
 const shot={id,text,start,words:[],lip:[]};story.push(shot);
 let dur=0;
 if(text){
 const meta=JSON.parse(fs.readFileSync(a+'/metadata.json')).Metadata.map(x=>x.Data);
 const raw=run('ffmpeg',['-v','error','-i',a+'.mp3','-ar','24000','-ac','1','-f','f32le','-']);
 let data=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
 if(!['hook','portal','warn'].includes(id)){
 let cuts=[],begin=0;
 for(let i=0;i<data.length;i++)if(Math.abs(data[i])>.003){
 if(begin&&i-begin>R*.44)cuts.push([begin+3600,i-3600]);begin=i
 }
 for(const [a,b] of cuts.reverse()){
 data=Float32Array.from([...data.subarray(0,a),...data.subarray(b)]);
 for (const w of meta) if(w.Offset>1e7*b/R)w.Offset-=1e7*(b-a)/R;
 }
 }
 let lo=data.findIndex(x=>Math.abs(x)>.005),hi=data.findLastIndex(x=>Math.abs(x)>.005);
 lo=Math.max(0,lo-1400);hi=Math.min(data.length-2,hi+1900);
 let speed=id==='hook'?1.02:['yes','far','mama','stop','no','hook'].includes(id)?.925:.955;
 dur=(hi-lo)/R/speed;
 let rms=0;for(let x of data)rms+=x*x;
 const gain=Math.min(6,.132/Math.sqrt(rms/(hi-lo)))*(id==='punch'||id==='what'||id==='end'?1.25:1);
 for(let i=0;i<Math.floor(dur*R);i++){
 const u=i/(dur*R);
const up=['run','stop','pre','no','two','free'].includes(id);
const dry=['yes','mama','far','home'].includes(id);
const swing=up?-.044:dry?.032:.015;
const swing2=['punch','end','theft','aside','rant','gossip'].includes(id)?.028:.008;
const x=Math.min(hi-1,lo+(hi-lo)*(u+swing*(u-u*u)+swing2*Math.sin(u*Math.PI*4)/(4*Math.PI))),j=Math.floor(x),k=Math.floor(start*R)+i;
 voice[k]=.84*Math.tanh((data[j]+(data[j+1]-data[j])*(x-j))*gain*1.28);
 let frame=Math.floor(i/800);shot.lip[frame]=Math.min(1,(shot.lip[frame]||0)+Math.abs(voice[k])*.009);
 }
 shot.words=meta.map(w=>[w.text.Text,Math.max(0,(w.Offset/1e7-lo/R)/speed)]);
 }
 shot.dur=dur;start=Math.ceil(30*(start+dur+Number(gap)+.18+(id==='ride'?.85:id==='far'?.56:id==='yes'?.2:0)))/30;
 
}
const frames=Math.round(start*30);fs.writeFileSync('timing.json',JSON.stringify({story,frames}));console.log(frames,start);
let seed=283;
function hit(t,h,d,a,end=h,no=0){
 let phi=0,l=0;for(let i=0;i<d*R;i++){
 const u=i/(R*d);phi+=6.283185*(h+(end-h)*u)/R;
 seed=seed*16807%2147483647;l=.78*l+.22*(seed/1073741824-1);
 music[Math.floor(t*R)+i]+=a*Math.min(1,i/110)*(1-u)**2*(Math.sin(phi)+no*l);
 }}

const at=id=>story.find(q=>q.id===id).start;
for(let i=0;i*.225<at('mama');i++){
let t=i*.225,b=[146.83,196,164.81,220][Math.floor(i/8)%4]
if(i%4===0){hit(t,b/2,.42,.092);hit(t,119,.15,.091,45)}
if(i%4===2)hit(t,190,.105,.028,122,5)
if([1,4,6].includes(i%8))hit(t,b*(i%8===4?2.5:2),.19,.048)
}
for(let id of ['ad','foodad','pay','free','two','wait'])for(let j=0;j<3;j++)hit(at(id)+.09*j,[660,880,1320][j],.31,.115)
for(let id of ['yes','pre','mama','far','no'])hit(at(id),168,.54,.2,40,2)
for(let t=at('run');t<at('door');t+=.19)hit(t,95,.11,.14,42,3)
for(let t=at('ride');t<at('far');t+=.14)hit(t,66,.21,.044,56,1)
for(let f of [355,439])hit(at('stop')+.4,f,.43,.058)
for(let t=at('sys');t<at('no');t+=.5)hit(t,850,.1,.079,440)
hit(at('no')+.44,680,.77,.14,59,4)
hit(at('no')+1.12,133,.22,.2,32,4)
hit(0,173,.27,.16,53,2)
hit(.52,960,.18,.09,465)
hit(.69,780,.19,.085,415)
for(let i=0;i<8;i++)hit(at('question')+i*.41,[330,392,494,440,392,330,494,659][i],.36,.054)


for(let id of ['ride','ad','foodad','home','pay'])hit(at(id)-.09,300,.21,.045,62,5)
for(let t=at('ride');t<at('pay');t+=.053)hit(t,91+16*Math.sin(t*4),.083,.029,55,2)
for(let t=at('wait');t<at('far');t+=.35)hit(t,1060,.1,.047,855)
hit(at('sys'),370,.4,.12,98)
const out=Buffer.alloc(frames*800*2);for(let i=0;i<out.length/2;i++)out.writeInt16LE(Math.round(31000*Math.tanh(voice[i]+music[i])),i*2);
fs.writeFileSync('mix.pcm',out);
