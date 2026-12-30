$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../../../out"
try {
$final='Kuchisake-Full-v5.mp4'
"file 'Spirit-Draw-v5.mp4'`nduration 6.3`nfile 'Kuchi-story-v5.mp4'" | Set-Content Kuchi-v5-list.txt -Encoding ascii
ffmpeg -v error -n -f concat -safe 1 -i Kuchi-v5-list.txt -f s16le -ar 24000 -i "$PSScriptRoot/draw.pcm" -f s16le -ar 24000 -i "$PSScriptRoot/final5.pcm" -filter_complex "[1:a]afade=t=out:st=6.16:d=0.14[a];[a][2:a]concat=n=2:v=0:a=1,loudnorm=I=-14:TP=-2:LRA=9,aresample=48000[m]" -map 0:v -map "[m]" -c:v copy -c:a aac -b:a 192k -movflags +faststart $final
if($LASTEXITCODE){throw 'concat failed'}
ffprobe -v error -show_entries format=size:stream=codec_name,width,height,avg_frame_rate,duration,nb_frames $final
ffmpeg -hide_banner -i $final -filter_complex "[0:v]split=2[p][q];[p]fps=2,scale=108:192,tile=9x5[proof];[q]select='eq(n,54)+eq(n,153)+eq(n,383)+eq(n,563)+eq(n,705)+eq(n,1074)+eq(n,1549)+eq(n,1789)',scale=270:480,tile=4x2[high];[0:a]ebur128=peak=true[m]" -map "[proof]" -fps_mode passthrough -q:v 2 -y Kuchi-v5-check-%d.jpg -map "[high]" -frames:v 1 -q:v 2 -y Kuchi-v5-scenes.jpg -map "[m]" -f null - 2>&1 | Select-Object -Last 14
} finally {Pop-Location}
