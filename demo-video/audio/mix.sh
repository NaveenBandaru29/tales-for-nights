#!/usr/bin/env bash
# Narration over the music: the music steps back while the voice speaks. Result: build/sound.wav at -15 LUFS.
set -e; cd "$(dirname "$0")/.."; F=.tools/ffmpeg; L=177.4
IN=(); FILTER=""; MIXED=""; i=0
while read -r id at; do IN+=(-i "narration/voice/$id.wav"); ms=$(python3 -c "print(round($at*1000))"); FILTER+="[$i]aresample=48000,adelay=${ms}:all=1[v$i];"; MIXED+="[v$i]"; i=$((i+1)); done < <(node -e "import('./remotion/edit.mjs').then(m=>m.voice.forEach(v=>console.log(v.join(' '))))")
$F -v error -y "${IN[@]}" -filter_complex "${FILTER}${MIXED}amix=inputs=$i:normalize=0,highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=2,acompressor=threshold=-22dB:ratio=2.6:attack=8:release=140:makeup=2,deesser=i=0.25,apad,atrim=0:$L,aformat=channel_layouts=mono" -ar 48000 build/voice.wav
$F -v error -y -i build/voice.wav -i build/music.wav -i build/fx.wav -filter_complex "
[0]loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,asplit=3[v][k1][room];[room]aecho=0.7:0.5:31|47:0.09|0.06,volume=0.18[air];
[1]bass=g=-3.5:f=150,treble=g=2:f=3000,volume=-5dB,equalizer=f=2600:t=q:w=0.9:g=-2.5[m];[m][k1]sidechaincompress=threshold=0.02:ratio=5:attack=60:release=650:makeup=1[md];
[2]volume=-13dB[f];
[v]aformat=channel_layouts=stereo[vs];[air]aformat=channel_layouts=stereo[as];
[vs][as][md][f]amix=inputs=4:normalize=0,afade=t=out:st=$(python3 -c "print($L-1.2)"):d=1.2,atrim=0:$L" -ar 48000 -c:a pcm_f32le build/premix.wav
S=$($F -hide_banner -i build/premix.wav -af loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
G=$(python3 -c "import json,sys;print(-15-float(json.loads(sys.argv[1])['input_i']))" "$S")
$F -v error -y -i build/premix.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=80:level=0,aresample=48000" -c:a pcm_s24le build/sound.wav
$F -hide_banner -i build/sound.wav -af ebur128=peak=true -f null - 2>&1 | tail -12
