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
 let speed=id==='follow'?1:1.025;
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
 shot.fx=+gap>=.55;shot.dur=dur;start=Math.ceil(30*(start+dur+Number(gap)+.035))/30;
 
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
const b=run('ffmpeg',['-v','error','-i','vo/huss.mp3','-ar','24000','-ac','1','-f','f32le','-'])
let sample=new Float32Array(b.buffer,b.byteOffset,b.length/4)
sample=sample.slice(sample.findIndex(v=>Math.abs(v)>.004),sample.findLastIndex(v=>Math.abs(v)>.004))
for(let q of story)if(q.fx){
 let time=q.start+q.dur-.025
 for(let n=0;n<3;n++){
 let d=n===2?.29:.174,o=Math.round((time+n*.177)*R)
 for(let k=0;k<d*R;k++)music[o+k]+=1.7*sample[Math.floor(sample.length*k/(d*R))]*Math.min(1,k/100,(d*R-k)/120)
 hit(o/R,420+n*180,d,.041,89,9)
 }
 hit(time+.344,148,.42,.215,35,1)
}
for(let i=0;i*.213<at('space');i++){
 let t=i*.213,h=[147,175,220,196,147,175,247,220][Math.floor(i/8)%8]
 if(i%4===0){hit(t,h*.5,.37,.096);hit(t,121,.16,.123,41)}
 if(i%4===2)hit(t,227,.107,.045,98,6)
 if([1,4,6].includes(i%8))hit(t,h*(i%8===4?2.5:2),.154,.05)
}
for(let id of ['dont','bite','pole','broke','last','scream'])hit(at(id),133,.47,.17,37,2)
for(let n=0;n<2;n++){hit(at('ping')-.21+n*.135,880+n*405,.4,.12);hit(at('bite')+.18*n,387,.135,.072,128,2)}
for(let i=0;i<8;i++)hit(at('money')+1.55+i*.12,745+i*80,.27,.066)
hit(at('tea')-.27,1180,.54,.073,1760)
hit(at('space')-.84,122,.95,.15,870,4)
hit(at('follow'),67,3.6,.126,112)
for(let n=0;n<14;n++)hit(at('ask')+n*.385,[330,392,440,494][n%4],.29,.055)

const out=Buffer.alloc(frames*800*2);for(let i=0;i<out.length/2;i++)out.writeInt16LE(Math.round(31000*Math.tanh(voice[i]+music[i])),i*2);
fs.writeFileSync('mix.pcm',out);
