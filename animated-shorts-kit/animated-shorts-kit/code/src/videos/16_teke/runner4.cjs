const fs=require('fs'),http=require('http'),{spawn}=require('child_process'),esbuild=require('esbuild'),path=require('path');
process.chdir(__dirname);
const {frames,story}={frames:64,story:[{start:0}]},proof=process.argv[2]==='proof',ver=process.argv[3]||'v4';
const out=path.resolve('../../../out'),name=proof?'proof-'+ver:'Runner-Intro-V4';
const samples=[.25,1,2.4,3.1,3.9,5.8,6.7,7.5,9,10.7,11.8,13,18,19.8,21,24.8,25.6,28,29.8,30.5,31,32,33.9,35.3,37.3,37.9,38.4,39,39.4,39.7].map(x=>Math.floor(x*30));
const js=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['runner4.ts'],bundle:true,write:false,define:{'process.env.NODE_ENV':'"production"'},loader:{'.woff2':'dataurl'}}).outputFiles[0].contents;
const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-',...(proof?['-vf','scale=144:256,tile=6x5','-frames:v','1','-q:v','2',out+'/'+name+'.jpg']:['-f','s16le','-ar','24000','-i','mix.pcm','-t','2.133333','-af','loudnorm=I=-14:TP=-1.5:LRA=8','-c:a','aac','-b:a','160k','-movflags','+faststart','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','10M','-bufsize','18M',out+'/'+name+'.mp4'])],{stdio:['pipe','inherit','inherit']});
let browser,n=0;
const token=require('crypto').randomBytes(16).toString('hex');
const server=http.createServer((req,res)=>{
 if(!req.url.startsWith('/'+token+'/')){res.writeHead(404);res.end();return}
 const route=req.url.split('/')[2];
 if(route===''){res.setHeader('Content-Type','text/html');res.end('<meta charset="utf-8"><script>window.onerror=(m,s,l)=>fetch("error",{method:"POST",body:m+" "+l});window.onunhandledrejection=e=>fetch("error",{method:"POST",body:String(e.reason.stack||e.reason)});window.list='+JSON.stringify(proof?samples:null)+'</script><script src="film.js" defer></script>');return}
 if(route==='film.js'){res.setHeader('Content-Type','application/javascript');res.end(js);return}
 if(route==='error'){req.on('data',buf=>console.error(buf.toString()));req.on('end',()=>{res.end();encoder.stdin.end();browser.kill();server.close();process.exitCode=1});return}
 if(route!=='frame'||req.method!=='POST'){res.end();return}
 const chunks=[];req.on('data',x=>chunks.push(x));req.on('end',()=>{
 encoder.stdin.write(Buffer.concat(chunks),()=>{res.end('ok');n+=Math.min(8,(proof?samples.length:frames)-n);if(n%200===0)console.log(n,frames);
 if(n===(proof?samples.length:frames)){encoder.stdin.end();browser.kill();server.close();console.log(name,n)}})
 });
});
encoder.on('close',code=>{if(code){process.exitCode=code;browser?.kill();server.close()}});
server.listen(0,'127.0.0.1',()=>{
 browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-first-run','--disable-background-networking','--disable-extensions','--use-gl=angle','--enable-unsafe-swiftshader','--user-data-dir='+path.join(out,'chrome-'+name),'http://127.0.0.1:'+server.address().port+'/'+token+'/'],{windowsHide:true,stdio:'ignore'});
});









