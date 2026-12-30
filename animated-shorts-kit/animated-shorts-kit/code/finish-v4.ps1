$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$video='out/Biringan-Full-v4.mp4'
if(Test-Path $video){throw 'Keep the existing version'}
ffmpeg -v error -f concat -safe 0 -i out/v4-list.txt -i out/performance-v4.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -movflags +faststart $video
if($LASTEXITCODE){throw 'Mix failure'}
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames,r_frame_rate $video
ffmpeg -v error -i $video -filter_complex "[0:v]split[a][b];[a]fps=2,scale=81:144,tile=16x15:padding=1[review];[b]select='eq(n,82)+eq(n,1120)+eq(n,1652)+eq(n,1980)+eq(n,2360)+eq(n,3200)',scale=288:512,tile=3x2:padding=3[highlights]" -map "[review]" -frames:v 1 -q:v 2 out/v4-review.jpg -map "[highlights]" -frames:v 1 -q:v 2 out/v4-highlights.jpg
