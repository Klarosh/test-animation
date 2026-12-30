$ErrorActionPreference='Stop'
Push-Location "$PSScriptRoot/../../../out"
try {
$final='Kuchisake-Full-v4.mp4'
ffmpeg -v error -n -i Spirit-Draw-v3.mp4 -i Kuchi-story-v4.mp4 -filter_complex "[0:a]aresample=48000,atrim=end=6.3,afade=t=out:st=6.17:d=0.13[a];[1:a]aresample=48000,atrim=end=61[b];[0:v][a][1:v][b]concat=n=2:v=1:a=1[v][mix]" -map "[v]" -map "[mix]" -c:v libx264 -preset veryfast -crf 15 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $final
if($LASTEXITCODE){throw 'concat failed'}
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,duration,nb_frames $final
ffmpeg -hide_banner -i $final -filter_complex "[0:v]split=2[p][q];[p]fps=2,scale=108:192,tile=9x5[proof];[q]select='eq(n,54)+eq(n,153)+eq(n,383)+eq(n,563)+eq(n,705)+eq(n,1074)+eq(n,1549)+eq(n,1789)',scale=270:480,tile=4x2[high];[0:a]ebur128=peak=true[m]" -map "[proof]" -fps_mode passthrough -q:v 2 -y Kuchi-final-check-%d.jpg -map "[high]" -frames:v 1 -q:v 2 -y Kuchi-v4-scenes.jpg -map "[m]" -f null - 2>&1 | Select-Object -Last 15
} finally {Pop-Location}
