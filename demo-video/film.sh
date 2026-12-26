#!/usr/bin/env bash
# Collects the pictures for Remotion, then runs it.  ./film.sh still 2520 out.jpg  |  ./film.sh render 0-599 out.mp4
set -e; cd "$(dirname "$0")"; rm -rf public; mkdir -p public/footage public/fonts
cp -l footage/*.mp4 public/footage/; cp footage/*.json public/footage/; cp -l build/chapters.mp4 assets/*.png public/; cp assets/fonts/* public/fonts/
CMD=$1; F=$2; OUT=$3; shift 3
if [ "$CMD" = still ]; then set -- still remotion/index.jsx Film "$OUT" --frame="$F" --image-format=jpeg --jpeg-quality=90 "$@"
elif [ "$CMD" = seq ]; then set -- render remotion/index.jsx Film "$OUT" --sequence --frames="$F" --image-format=jpeg --muted --scale=0.5 --concurrency=2 "$@"
else set -- render remotion/index.jsx Film "$OUT" --frames="$F" --muted --codec=h264 --crf=13 --x264-preset=fast --pixel-format=yuv420p --color-space=bt709 --image-format=jpeg --jpeg-quality=96 --concurrency="3" --media-cache-size-in-bytes=252000000 "$@"; fi
exec ./job.sh 6G npx remotion "$@" --public-dir=public --log=warn --disable-web-security
