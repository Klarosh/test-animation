param([string]$Version = 'v1', [string]$Browser = 'C:\Program Files\Google\Chrome\Application\chrome.exe')
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:VIDEO = '05_biringan'
$video = "out/Biringan-$Version.mp4"
if (Test-Path $video) { throw 'Choose a new -Version to keep the previous render.' }
if (!(Test-Path node_modules/.bin/remotion.cmd)) {
    npm.cmd ci
    if ($LASTEXITCODE) { throw 'npm ci failed' }
}
.\node_modules\.bin\tsx.cmd --tsconfig src/videos/05_biringan/tsconfig.json src/engine/check/gates.ts
if ($LASTEXITCODE) { throw 'Check the camera and scene' }
node src/videos/05_biringan/sound.cjs
if ($LASTEXITCODE) { throw 'Audio generation failed' }
.\node_modules\.bin\remotion.cmd render src/videos/05_biringan/index.tsx Biringan "out/raw-$Version.mp4" --browser-executable="$Browser" --gl=angle --concurrency=2 --crf=16
if ($LASTEXITCODE) { throw 'Render failed' }
ffmpeg -v error -i "out/raw-$Version.mp4" -f f32le -ar 48000 -ac 1 -i out/sfx.f32 -af "alimiter=limit=0.9" -c:v copy -c:a aac -b:a 160k -movflags +faststart $video
if ($LASTEXITCODE) { throw 'Audio mix failed' }
ffmpeg -v error -i $video -vf "fps=2,scale=162:288,tile=5x4" -frames:v 1 "out/Biringan-$Version.jpg"
