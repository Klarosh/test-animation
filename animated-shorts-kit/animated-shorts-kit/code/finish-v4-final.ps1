$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$video='out/Biringan-Full-v4-final.mp4'
if(Test-Path $video){throw 'Keep the existing version'}
ffmpeg -v error -i out/intro-v4.mp4 -i out/body-v4.mp4 -i out/performance-v4.wav -filter_complex "[0:v]setsar=1,fps=30,format=yuv420p[x];[1:v]setsar=1,fps=30,format=yuv420p[y];[x][y]concat=n=2:v=1:a=0[v]" -map "[v]" -map 2:a -c:v libx264 -preset veryfast -crf 16 -threads 8 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart $video
if($LASTEXITCODE){throw 'Mix failure'}
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames,r_frame_rate $video
ffmpeg -v error -i $video -filter_complex "[0:v]split[a][b];[a]fps=2,scale=81:144,tile=16x15:padding=1[review];[b]select='eq(n,82)+eq(n,1120)+eq(n,1652)+eq(n,1980)+eq(n,2360)+eq(n,3200)',scale=288:512,tile=3x2:padding=3[highlights]" -map "[review]" -frames:v 1 -q:v 2 out/v4-final-review.jpg -map "[highlights]" -frames:v 1 -q:v 2 out/v4-final-highlights.jpg
