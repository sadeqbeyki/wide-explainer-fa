param([Parameter(Mandatory)][string]$In, [Parameter(Mandatory)][string]$Out)
# voice chain chosen by the owner (between samples E and F), 2026-12-28
$d = "$PSScriptRoot\voice-tools"; $tmp = "$d\tmp"; New-Item -ItemType Directory -Force "$tmp\df" | Out-Null
ffmpeg -y -loglevel error -i $In -ar 48000 -ac 1 -c:a pcm_s16le "$tmp\v.wav"
& "$d\deep-filter.exe" -D -o "$tmp\df" "$tmp\v.wav" | Out-Null
ffmpeg -y -loglevel error -i "$tmp\df\v.wav" -af "highpass=f=60,bass=g=4.2:f=170,highshelf=f=3700:g=-4.5,acompressor=threshold=-22dB:ratio=2.5:attack=15:release=180,volume=11.5dB,alimiter=limit=0.84:level=false" -ar 48000 -c:a pcm_s16le $Out
