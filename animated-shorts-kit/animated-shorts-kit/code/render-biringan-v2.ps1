param([string]$Version='v2')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$env:VIDEO='06_biringan'
if (Test-Path "out/Biringan-$Version.mp4") {throw 'Choose another version'}
.\node_modules\.bin\tsc.cmd --project src/videos/06_biringan/tsconfig.json --noEmit
if ($LASTEXITCODE) {throw 'Types'}
.\node_modules\.bin\tsx.cmd --tsconfig src/videos/06_biringan/tsconfig.json src/engine/check/gates.ts
if ($LASTEXITCODE) {throw 'Gates'}
$source='src/videos/06_biringan/voice-tools'
node src/videos/06_biringan/sound.cjs
ffmpeg -y -v error -i "$source/0/audio.mp3" -i "$source/1/audio.mp3" -i "$source/alt/audio.mp3" -filter_complex "[0:a]atrim=start=0.12,asetpts=PTS-STARTPTS,asetrate=27120,aresample=48000,atempo=0.885[a];[1:a]asetrate=27120,aresample=48000,atempo=0.76,adelay=4420[b];[2:a]asetrate=27120,aresample=48000,atempo=0.69,adelay=6750[c];[a][b][c]amix=inputs=3:normalize=0,apad,atrim=duration=10,loudnorm=I=-15:TP=-2:LRA=7" -ar 48000 out/Tagalog-v2.wav
ffmpeg -y -v error -i out/Tagalog-v2.wav -f f32le -ar 48000 -ac 1 -i out/sfx.f32 -filter_complex "[1:a]volume=0.25[s];[0:a][s]amix=inputs=2:normalize=0,alimiter=limit=0.95:level=0:latency=1" out/mix-v2.wav
ffmpeg -i out/mix-v2.wav -af volumedetect -f null - 2>&1 | Select-String "volume:"
.\node_modules\.bin\remotion.cmd render src/videos/06_biringan/index.tsx Biringan "out/raw-$Version.mp4" --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe" --gl=angle --concurrency=2 --crf=16
if ($LASTEXITCODE) {throw 'Video'}
ffmpeg -v error -i "out/raw-$Version.mp4" -i out/mix-v2.wav -c:v copy -c:a aac -b:a 160k -movflags +faststart "out/Biringan-$Version.mp4"
ffmpeg -v error -i "out/Biringan-$Version.mp4" -vf "fps=2,scale=180:320,tile=5x4" -frames:v 1 "out/Biringan-$Version.jpg"


