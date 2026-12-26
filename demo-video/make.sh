#!/usr/bin/env bash
# Picture (Remotion), sound and subtitles (FFmpeg) into the final MP4.  ./make.sh [folder for the result]
set -e; cd "$(dirname "$0")"; F=.tools/ffmpeg; OUT=${1:-build}; mkdir -p build "$OUT"
LAST=$(node -e "import('./remotion/edit.mjs').then(m=>console.log(Math.round(m.LENGTH*m.FPS)-1))")
# The picture is made in parts of 15 seconds, because the memory use grows with every second. SKIP_PICTURE=1 uses the parts that exist.
if [ -z "$SKIP_PICTURE" ]; then
  rm -f build/part-*.mp4
  for ((a = 0; a <= LAST; a += 900)); do b=$((a + 899 < LAST ? a + 899 : LAST)); ./film.sh render "$a-$b" "build/part-$a-$b.mp4"; done
fi
for f in $(ls -v build/part-*.mp4); do echo "file '$(basename "$f")'"; done > build/parts.txt
node subtitles.mjs build/film.srt
$F -v error -stats -y -f concat -safe 0 -i build/parts.txt -i build/sound.wav -i build/film.srt -map 0:v -map 1:a -map 2:s \
  -c:v libx264 -preset slow -crf 16 -maxrate 30M -bufsize 60M -profile:v high -pix_fmt yuv420p -g 120 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -threads 8 \
  -c:a aac -b:a 320k -c:s mov_text -metadata:s:s:0 language=eng -metadata:s:a:0 language=eng -metadata title="Tales for Nights: product showcase" -movflags +faststart "$OUT/TALES-FOR-NIGHTS-PRODUCT-SHOWCASE.mp4"
