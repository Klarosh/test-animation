const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {randomUUID} = require('node:crypto');
const esbuild = require('esbuild');

process.chdir(__dirname);
const proof = process.argv.includes('proof');
const out = path.resolve('../../../out');
const name = proof ? 'Health-Bar-Proof' : 'Paano-Kung-May-Health-Bar-ang-Tao';
const frames = 900;
const samples = [4, 34, 110, 188, 241, 328, 346, 367, 400, 474, 565, 631, 695, 735, 765, 806, 851, 897];
const reference = fs.readFileSync('../12_ads_v3/film.ts','utf8');
const setup = reference.slice(0, reference.indexOf('function food('));
const finish = reference.slice(reference.indexOf('async function render(){'));
const scene = fs.readFileSync('scene.ts','utf8');
const js = esbuild.buildSync({
  stdin: {contents: setup + scene + '\n' + finish, resolveDir:__dirname, loader:'ts'},
  bundle: true, write:false, loader:{'.woff2':'dataurl'},
}).outputFiles[0].contents;

const options = proof ?
  ['-vf','scale=156:277,tile=6x3','-frames:v','1','-q:v','2',path.join(out,name+'.jpg')] :
  ['-f','s16le','-ar','24000','-ac','1','-i','mix.pcm','-af','loudnorm=I=-14:TP=-1.5:LRA=8',
    '-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart',
    '-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','16',
    '-t','30',path.join(out,name+'.mp4')];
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
