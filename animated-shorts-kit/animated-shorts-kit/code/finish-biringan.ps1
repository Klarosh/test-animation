$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$video = 'out/Biringan-Full-v3.mp4'
if(Test-Path $video){throw 'This version exists'}
ffmpeg -v error -i out/raw-v2-final.mp4 -i out/body-v3.mp4 -i out/sarcastic.wav -filter_complex "[0:v]setsar=1,fps=30,format=yuv420p[a];[1:v]setsar=1,fps=30,format=yuv420p[b];[a][b]concat=n=2:v=1:a=0[v]" -map "[v]" -map 2:a -c:v libx264 -preset veryfast -crf 16 -threads 6 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart $video
if ($LASTEXITCODE) {throw 'Assembly failed'}
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames $video
ffmpeg -v error -i $video -vf "fps=2,scale=90:160,tile=16x14:padding=1" -frames:v 1 -q:v 2 out/full-review.jpg
ffmpeg -v error -i $video -vf "select='eq(n,82)+eq(n,1088)+eq(n,1540)+eq(n,1955)+eq(n,2421)+eq(n,3028)',scale=288:512,tile=3x2:padding=3" -frames:v 1 -q:v 2 out/full-highlights.jpg
