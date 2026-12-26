#!/usr/bin/env bash
# Runs one heavy step with a memory limit, so it can never take the whole computer.  ./job.sh 3G command...
M=$1; shift
exec systemd-run --user --quiet --wait --pipe --collect -p MemoryMax=$M -p OOMScoreAdjust=900 -E PATH="$PATH" --working-directory="$PWD" "$@"
