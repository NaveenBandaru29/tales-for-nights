# Tales for Nights: product showcase film

Source of the film. It is separate from the app: nothing here is part of the app build. The storyboard is in `STORYBOARD.md`.

| Folder | What it holds |
| --- | --- |
| `sample-data/` | Realistic sample content for the test database, and the script that adds or removes it |
| `narration/` | The script, the voice files and the word times |
| `record/` | Records the running app frame by frame at 2880 x 1620 |
| `footage/` | The recordings, each with the path of its cursor |
| `hyperframes/` | Opening, name, trust and closing chapters (HyperFrames) |
| `remotion/` | The film: edit, camera, cursor, titles, transitions (Remotion) |
| `audio/` | Music, sounds and the mix (FFmpeg) |

## Make it again

`node_modules/`, the skills and the finished renders are not in Git. Run `npm install` first. The scripts expect FFmpeg at `.tools/ffmpeg` (`mkdir -p .tools && ln -s ../node_modules/ffmpeg-static/ffmpeg .tools/ffmpeg`). Heavy steps run through `job.sh`, which limits their memory; it needs Linux with systemd.

```bash
node --env-file=../.env.local sample-data/seed.mjs   # add the sample content (--takes: undo what filming did, --remove: take all of it out)
node record/auth.cjs && node record/takes.cjs home   # record one scene from a production build on port 3210
./hf.sh render . -o ../build/chapters.mp4 -f 60      # the HyperFrames chapters
node audio/events.mjs && ./audio/render.sh           # music, sounds and mix
./make.sh                                            # picture, sound and subtitles into the final MP4
```

The picture is made in parts of 15 seconds, one at a time, and takes about 25 minutes. `remotion/edit.mjs` holds every time, camera move and title. Change it, then run `./make.sh`.

The recorder and `audio/play.cjs` need Playwright: set `PLAYWRIGHT` to the folder of `playwright-core`.

Remotion is free for individuals and companies of up to three people; a larger company needs a licence.
