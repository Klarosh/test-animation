const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {spawn}=require('node:child_process'),esbuild=require('esbuild');
const {randomUUID}=require('node:crypto');
process.chdir(__dirname);
const final=process.argv.includes('final');
const synced=final||process.argv.includes('synced');
const timing=synced?require('./timing.json'):{frames:1260,story:[]};
const ref=fs.readFileSync('../12_ads_v3/film.ts','utf8');
const health=fs.readFileSync('../16_health/scene.ts','utf8');
const cinema=fs.readFileSync('../17_word_price/cinema.ts','utf8');
const frames=synced?
 [...timing.story.map(q=>Math.floor((q.start+q.dur*.58)*30)),
   8,Math.floor((timing.story[2].start+.8)*30),Math.floor((timing.story[3].start+1)*30),timing.frames-3,108,345].sort((a,b)=>a-b):
 [12,54,102,151,175,217,273,301,367,425,493,567,631,760,861,914,1034,1201];
const setup=ref.slice(0,ref.indexOf('function food(')).replace("import {frames,story} from './timing.json';",
 'const championTiming='+JSON.stringify(timing)+';const frames=championTiming.frames;');
const finish=ref.slice(ref.indexOf('async function render(){')).replace("'image/jpeg',.95","'image/jpeg',.98");
const scene=[setup,health.slice(0,health.indexOf('function health(')),
 cinema.slice(0,cinema.indexOf('function cinemaKitchen(')),
 fs.readFileSync('scene.ts','utf8'),finish].join('\n');
const js=esbuild.buildSync({stdin:{contents:scene,resolveDir:__dirname,loader:'ts'},
 bundle:true,write:false,loader:{'.woff2':'dataurl'}}).outputFiles[0].contents;
const out=path.resolve('../../../out');
const name=final?'Champion-Tagahugas-ng-Plato-V6.mp4':synced?'Champion-Tagahugas-ng-Plato-V6-Proof.jpg':
 'Champion-Tagahugas-ng-Plato-Preview.jpg';
const extras=final?['-f','s16le','-ar','24000','-ac','1','-i','mix.pcm',
 '-af','loudnorm=I=-15:TP=-1.5:LRA=8','-c:a','aac','-b:a','160k','-ar','48000',
 '-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','15','-movflags','+faststart','-t',String(timing.frames/30)]:
 ['-vf','scale=180:320,tile=6x3','-frames:v','1','-q:v','2'];
const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-',
 ...extras,path.join(out,name)],
 {stdio:['pipe','inherit','inherit'],windowsHide:true});
const token=randomUUID();
const total=final?timing.frames:frames.length;
let browser,count=0,done=false;
function close(err){
 if(err){console.error(err);process.exitCode=1;}
 if(done)return;
 done=true;encoder.stdin.end();browser?.kill();server.close();
}
const server=http.createServer((req,res)=>{
 if(!req.url.startsWith('/'+token+'/')){res.writeHead(404).end();return;}
 const route=req.url.split('/')[2];
 if(!route){
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end('<meta charset="utf-8"><script>const err=m=>fetch("error",{method:"POST",body:String(m)});window.onerror=err;window.onunhandledrejection=e=>err(e.reason?.stack||e.reason);window.list='+JSON.stringify(final?null:frames)+'</script><script src="film.js" defer></script>');return;
 }
 if(route==='film.js'){res.setHeader('Content-Type','application/javascript');res.end(js);return;}
 const chunks=[];req.on('data',x=>chunks.push(x));
 req.on('end',()=>{
  const b=Buffer.concat(chunks);
  if(route==='error'){res.end();close(b.toString());return;}
  if(route!=='frame'){res.writeHead(404).end();return;}
  encoder.stdin.write(b,error=>{
   res.end();if(error){close(error);return;}
   count++;
   if(count%100===0||count===total)console.log(name,count+'/'+total);
   if(count===total)close();
  });
 });
});
encoder.stdin.on('error',close);
encoder.on('close',code=>{if(code)close(Error('FFmpeg failed '+code));});
server.listen(0,'127.0.0.1',()=>{
 browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run',
  '--disable-background-networking','--disable-extensions','--use-gl=angle','--user-data-dir='+path.join(out,'chrome-'+name),
  'http://127.0.0.1:'+server.address().port+'/'+token+'/'],{stdio:'ignore',windowsHide:true});
 browser.on('error',close);
 browser.on('exit',()=>{if(!done)close(Error('Chrome closed before preview completed'));});
});

