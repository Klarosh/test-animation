const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {randomUUID} = require('node:crypto');
const esbuild = require('esbuild');

process.chdir(__dirname);
const proof = process.argv.includes('proof');
const jepoyOnly = process.argv.includes('--jepoy-only');
const wordTicks = process.argv.includes('--word-ticks');
const retention = wordTicks || process.argv.includes('--retention');
const edit = retention ? require(wordTicks?'./word-tick-edit.json':'./retention-edit.json') : null;
const writeBeat = retention || process.argv.includes('--write-beat');
const cinema = writeBeat || process.argv.includes('--cinema');
const elevenCast = cinema || process.argv.includes('--eleven-cast');
const suffix = wordTicks ? '-Word-Tick-Cut' : retention ? '-Pacing-Cut' :
  writeBeat ? '-Pentel-Ending' : cinema ? '-Cinematic' :
  elevenCast ? '-ElevenLabs-Cast' : jepoyOnly ? '-Jepoy-V2-Cut' : '';
const mixSuffix = wordTicks ? '-word-ticks' : retention ? '-retention' :
  elevenCast ? '-eleven-cast' : jepoyOnly ? '-jepoy-only' : '';
const out = path.resolve('../../../out');
const name = (proof ? 'Presyo-Salita-Proof' : 'Paano-Kung-May-Presyo-ang-Bawat-Salita')+suffix;
const retainedFrames = retention ? edit.sourceRanges.flatMap(([first,end])=>
  Array.from({length:end-first},(_,i)=>first+i)) : null;
const frames = retainedFrames?.length??900;
const samples = wordTicks ? [0,21,41,47,60,181,208,217,236,412,503,549,562,578,745,774,828,868] :
  retention ? [0,65,104,202,240,299,368,420,487,560,582,648,709,744,766,786,832,881] :
  writeBeat ? [10,72,124,180,264,306,429,502,555,648,707,731,742,753,764,781,829,878] :
  [10,39,72,124,180,231,264,306,369,429,502,555,590,648,714,771,827,876];
const reference = fs.readFileSync('../12_ads_v3/film.ts','utf8');
const baseSetup = reference.slice(0, reference.indexOf('function food('));
const setup = baseSetup.replace('./timing.json','./timing'+mixSuffix+'.json').replace('proof?432:1080',cinema?'proof?540:1080':'proof?432:1080');
const baseFinish = reference.slice(reference.indexOf('async function render(){'));
let finish = cinema ? baseFinish.replace("'image/jpeg',.95","'image/jpeg',.98") : baseFinish;
if(retention)finish=finish.replace('Array.from({length:frames},(_,k)=>k)',JSON.stringify(retainedFrames));
const healthStage = fs.readFileSync('../16_health/scene.ts','utf8');
const props = healthStage.slice(0, healthStage.indexOf('function health('));
const scene = (cinema?fs.readFileSync('cinema.ts','utf8')+'\n':'') + props + fs.readFileSync('scene.ts','utf8');
const js = esbuild.buildSync({
  stdin: {contents: setup + scene + '\n' + finish, resolveDir:__dirname, loader:'ts'},
  bundle: true, write:false, loader:{'.woff2':'dataurl'},
  define:{__JEPOY_ONLY__:String(jepoyOnly),__ELEVEN_CAST__:String(elevenCast),
    __CINEMA__:String(cinema),__WRITE_BEAT__:String(writeBeat),__RETENTION__:String(retention),
    __WORD_TICKS__:String(wordTicks)},
}).outputFiles[0].contents;

const approved=path.join(out,'Paano-Kung-May-Presyo-ang-Bawat-Salita-ElevenLabs-Cast.mp4');
let audioOptions=cinema ? ['-i',approved,'-map','0:v:0','-map','1:a:0','-c:a','copy'] :
  ['-f','s16le','-ar','24000','-ac','1','-i','mix'+mixSuffix+'.pcm','-af','loudnorm=I=-14:TP=-1.5:LRA=8',
    '-ar','48000','-c:a','aac','-b:a','160k'];
if(retention){
  const count=edit.sourceRanges.length;
  const split=edit.sourceRanges.map((_,i)=>'[in'+i+']').join('');
  const cuts=edit.sourceRanges.map(([first,end],i)=>
    '[in'+i+']atrim=start_sample='+first*800+':end_sample='+end*800+',asetpts=PTS-STARTPTS[cut'+i+']');
  const join=edit.sourceRanges.map((_,i)=>'[cut'+i+']').join('');
  const filter=['[1:a]asplit='+count+split,...cuts,
    join+'concat=n='+count+':v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=8[outa]'].join(';');
  audioOptions=['-f','s16le','-ar','24000','-ac','1','-i','mix'+mixSuffix+'.pcm',
    '-filter_complex',filter,'-map','0:v:0','-map','[outa]','-ar','48000','-c:a','aac','-b:a','160k'];
}
const options = proof ?
  ['-vf','scale=156:277,tile=6x3','-frames:v','1','-q:v','2',path.join(out,name+'.jpg')] :
  [...audioOptions,'-movflags','+faststart',
    '-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf',cinema?'14':'16',
    '-t',String(frames/30),path.join(out,name+'.mp4')];
const encoder = spawn('ffmpeg', ['-v','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-', ...options],
  {stdio:['pipe','inherit','inherit'], windowsHide:true});
const token = randomUUID();
let browser, count=0, failed=false;
const total = proof ? samples.length : frames;
function stop(error) {
  if(error&&!failed){console.error(error);failed=true;process.exitCode=1;}
  if(!encoder.stdin.destroyed)encoder.stdin.end();
  browser?.kill();
  server.close();
}
const server = http.createServer((req,res) => {
  if(!req.url.startsWith('/'+token+'/')){res.writeHead(404).end();return;}
  const route=req.url.split('/')[2];
  if(route===''){
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.end('<meta charset="utf-8"><script>const report=m=>fetch("error",{method:"POST",body:String(m)});window.onerror=(m,s,l)=>report(m+" at "+l);window.onunhandledrejection=e=>report(e.reason?.stack||e.reason);window.list='+JSON.stringify(proof?samples:null)+'</script><script src="film.js" defer></script>');
    return;
  }
  if(route==='film.js'){res.setHeader('Content-Type','application/javascript');res.end(js);return;}
  if(route==='error'){
    const chunks=[];
    req.on('data',b=>chunks.push(b));
    req.on('end',()=>{res.end();stop(Buffer.concat(chunks).toString());});
    return;
  }
  if(route!=='frame'||req.method!=='POST'){res.writeHead(404).end();return;}
  const chunks=[];
  req.on('data',buf=>chunks.push(buf));
  req.on('end',()=>encoder.stdin.write(Buffer.concat(chunks),error=>{
    res.end('ok');
    if(error){stop(error);return;}
    count++;
    if(count%100===0||count===total)console.log(name,count+'/'+total);
    if(count===total)stop();
  }));
});
encoder.stdin.on('error',stop);
encoder.on('error',stop);
encoder.on('close',code=>{if(code)stop(new Error('Encoder exited with code '+code));});
server.on('error',stop);
server.listen(0,'127.0.0.1',()=>{
  browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',
    ['--headless=new','--no-first-run','--disable-background-networking','--disable-extensions','--use-gl=angle',
      '--user-data-dir='+path.join(out,'chrome-'+name),'http://127.0.0.1:'+server.address().port+'/'+token+'/'],
    {windowsHide:true,stdio:'ignore'});
  browser.on('error',stop);
  browser.on('exit',()=>{if(count<total)stop(new Error('Chrome exited before finishing the render.'));});
});

