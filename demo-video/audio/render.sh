#!/usr/bin/env bash
# Plays the score one instrument group at a time, then mixes it with the voice.
set -e; cd "$(dirname "$0")"; L=177.4; mkdir -p ../build
for s in ${@:-piano s1 s2 fx}; do ../job.sh 3G node play.cjs $L FILM $s ../build/$s.raw; done
for f in piano s1 s2 fx; do ln -f ../build/$f.raw $f.raw; done
../job.sh 3G node play.cjs $L - mix ../build/music.wav /piano.raw:1 /s1.raw:0.9 /s2.raw:0.9
../job.sh 3G node play.cjs $L - mix ../build/fx.wav /fx.raw:1
rm -f *.raw; ./mix.sh
