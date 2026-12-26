#!/usr/bin/env bash
# Runs a HyperFrames command with a memory limit, usage reports off.  ./hf.sh snapshot --at 1,2
# HyperFrames wants FFmpeg from outside the project: set FFMPEG_DIR, or install ffmpeg on the computer.
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/hyperframes"
exec systemd-run --user --quiet --wait --pipe --collect -p MemoryMax=3G -p OOMScoreAdjust=900 -E PATH="${FFMPEG_DIR:-$D/.tools}:$PATH" -E DO_NOT_TRACK=1 -E HYPERFRAMES_NO_TELEMETRY=1 --working-directory="$PWD" node ../.claude/skills/hyperframes/scripts/plugin-cli.mjs "$@"
