#!/usr/bin/env bash
# One picture per second (or every N frames) of a part of the film, on one sheet.  ./sheet.sh 1200-3000 60 out.jpg
set -e; cd "$(dirname "$0")"; rm -rf build/seq; F=$1; N=$2; O=$3
CMDF=$F ./film.sh seq "$F" build/seq --every-nth-frame=$N
.tools/ffmpeg -v error -y -pattern_type glob -i 'build/seq/*.jpeg' -vf "scale=${W:-640}:-1,tile=${C:-4}x$(( ($(ls build/seq | wc -l) + ${C:-4} - 1) / ${C:-4} ))" -frames:v 1 -q:v 3 $O
