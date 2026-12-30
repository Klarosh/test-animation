const fs=require('fs'),{execFileSync:run}=require('child_process');process.chdir(__dirname);
const R=24000,voice=new Float32Array(R*190),music=new Float32Array(voice.length),story=[];
let start=0;
for(const line of fs.readFileSync('lines.txt','utf8').trim().split(/\r?\n/)){
 const [id,text,r,p,gap]=line.split('|'),a='vo/'+id;
 start=({warn:4.59,portal:6.92,mano:10})[id]??start;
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
 let speed=({hook:(hi-lo)/R/4.35,warn:(hi-lo)/R/1.48,portal:(hi-lo)/R/1.73,aunt:1,agents:.995,medal:.99,what:1.015,end:1.005})[id]||1.025;
 dur=(hi-lo)/R/speed;
 let rms=0;for(let x of data)rms+=x*x;
 const gain=Math.min(6,.132/Math.sqrt(rms/(hi-lo)))*(id==='punch'||id==='what'||id==='end'?1.25:1);
 for(let i=0;i<Math.floor(dur*R);i++){
 const u=i/(dur*R);
const up=['what','reply','aunt','burn','rant','price','change','share','me','mano','hm','hero'].includes(id);
const dry=['medal','agents','curse','flood','warn','label','special'].includes(id);
const swing=up?-.044:dry?.032:.015;
const swing2=['punch','end','theft','aside','rant','gossip'].includes(id)?.028:.008;
const x=Math.min(hi-1,lo+(hi-lo)*(u+swing*(u-u*u)+swing2*Math.sin(u*Math.PI*4)/(4*Math.PI))),j=Math.floor(x),k=Math.floor(start*R)+i;
 voice[k]=.84*Math.tanh((data[j]+(data[j+1]-data[j])*(x-j))*gain*1.28);
 let frame=Math.floor(i/800);shot.lip[frame]=Math.min(1,(shot.lip[frame]||0)+Math.abs(voice[k])*.009);
 }
 shot.words=meta.map(w=>[w.text.Text,Math.max(0,(w.Offset/1e7-lo/R)/speed)]);
 }
 shot.dur=dur;start=Math.ceil(30*(start+dur+Number(gap)))/30;
 
}
const frames=Math.round(start*30);fs.writeFileSync('timing.json',JSON.stringify({story,frames}));console.log(frames,start);
let seed=283;
function hit(t,h,d,a,end=h,no=0){
 let phi=0,l=0;for(let i=0;i<d*R;i++){
 const u=i/(R*d);phi+=6.283185*(h+(end-h)*u)/R;
 seed=seed*16807%2147483647;l=.78*l+.22*(seed/1073741824-1);
 music[Math.floor(t*R)+i]+=a*Math.min(1,i/110)*(1-u)**2*(Math.sin(phi)+no*l);
 }}
const old=fs.readFileSync('../../../out/sfx.f32');const fx=new Float32Array(old.buffer,old.byteOffset,old.length/4);
for(let i=0;i<10*R;i++)music[i]=fx[i*2]*.24;
const at=id=>story.find(q=>q.id===id).start;
for(let i=0;10+i*.23<start;i++){
 const t=10+i*.23;
 if((t>=at('burn')&&t<at('bag'))||(t>=at('reward')&&t<at('lola'))||(t>at('wait')&&t<at('end'))||t>=at('end')+.12)continue;
 const m=t>=at('mayor')&&t<at('city')?.749:t>=at('city')?1.33:1;
 const root=m*[146.83,196,164.81,220][Math.floor(i/8)%4];
 if(i%4===0){hit(t,root/2,.42,.098,root/2);hit(t,119,.15,.092,45)}
 if(i%4===2)hit(t,190,.105,.028,122,5);
 if([1,4,6].includes(i%8)){let n=root*(i%8===4?2.5:2);hit(t,n,.14,.049);hit(t,n*2,.075,.019)}
}
for(const id of ['plus','hundred','medal','reward','road','dry','health']){let t=at(id);hit(t,784,.24,.14);hit(t+.105,1175,.36,.12)}
for(const id of ['minus','fine','more','drop','ban']){let t=at(id);hit(t,195,.46,.17,67);hit(t,213,.46,.14,75)}
for(const id of ['what','cash','flood','rich','curse','punch','end','drop']){let t=at(id);hit(t,136,.44,.24,38,1)}
for(let j=0;j<4;j++)hit(at('drop')+.4+.14*j,350-j*40,.12,.23/(j+1),180,3);
for(let i=0;i<8;i++)hit(at('sing')+.34*i,[392,440,494,587,554,440,392,375][i],.44,.077,390+i*7);
for(let i=0;i<3;i++)hit(at('screen')+.65*i,600,.14,.1,1100);
hit(at('post')+.2,86,.2,.11,180,6);hit(at('oops')+.28,500,1.3,.185,30,3);
hit(at('city'),330,1.42,.12);hit(at('city'),494,1.55,.1);
hit(start-.96,196,.5,.18,100);hit(start-.84,146,.59,.19,74);
for(let id of ['mano','gossip','flash','bag','hall','peek','city']){
 const t=at(id);for(let k=0;k<12;k++)hit(t-.22+k*.016,115+11*k,.1,.012*k/12,42,12);
}
for(let id of ['reply','hero','mayor','wait']){hit(at(id)-.13,480,.116,.046,225);hit(at(id)-.07,626,.102,.038,417)}
for(let id of ['drop','reward','punch']){for(let k=1;k<=3;k++)hit(at(id)+.084*k,92,.25,.049/k,49)}
const out=Buffer.alloc(frames*800*2);for(let i=0;i<out.length/2;i++)out.writeInt16LE(Math.round(31000*Math.tanh(voice[i]+music[i])),i*2);
fs.writeFileSync('mix.pcm',out);
run('ffmpeg',['-y','-v','error','-f','s16le','-ar','24000','-i','mix.pcm','-af','loudnorm=I=-14:TP=-1.5:LRA=8','-ar','48000','../../../out/performance-v4.wav']);



