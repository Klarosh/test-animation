const fs=require('fs'),http=require('http'),{spawn}=require('child_process'),esbuild=require('esbuild'),path=require('path');
process.chdir(__dirname);
const {frames,story}={frames:2400,story:[{start:0}]},proof=process.argv[2]==='proof',ver=process.argv[3]||'v4';
const out=path.resolve('../../../out'),name=proof?'proof-'+ver:'Teke-Teke-Chase-picture';
const samples=[.3,1.5,2.5,3.87,4.28,4.53,4.83,5.12,5.44,5.82,6.8,7.4,8.8,9.5,10.6,11.4,12.2,13,13.7,15,16,18,18.85,20.1,21,24,30,34,38,39.5].map(t=>Math.floor(t*60));
const js=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['cut.ts'],bundle:true,write:false,define:{'process.env.NODE_ENV':'"production"'},loader:{'.woff2':'dataurl'}}).outputFiles[0].contents;
const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','-',...(proof?['-vf','scale=144:256,tile=6x5','-frames:v','1','-q:v','2',out+'/'+name+'.jpg']:['-f','s16le','-ar','24000','-i','mix.pcm','-af','loudnorm=I=-14:TP=-1.5:LRA=8','-c:a','aac','-b:a','160k','-movflags','+faststart','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','10M','-bufsize','18M',out+'/'+name+'.mp4'])],{stdio:['pipe','inherit','inherit']});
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








