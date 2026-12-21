# Claude Code setup: Plimvy video ad pipeline

This file tells Claude Code what must be installed and connected, and how to run the pipeline that made the dewlin, squishi, kirro, tundro and chewdy ads. The creative rules are in `SKILL.md` next to this file. Read both before any video work. The master copy of the skill is the claude.ai Project doc `skills/orange-lemons-ad-builder.md`; if the two differ, the project doc wins, and this copy should be updated from it.

## 1. Install on the machine

| Tool | Version used | Why |
|---|---|---|
| ffmpeg | 6.1+ with libx264, aac, `loudnorm`, `sidechaincompress`, `silencedetect`, `ebur128` | cutting, captions, concat, mixing, mastering |
| Python | 3.11+ | edit scripts |
| Python packages | `pip install opencv-python numpy pillow` | frame checks, captions, CTA, logo pinning |
| Inter font (OTF) | ExtraBold and Medium | captions and CTA text. Set `INTER_DIR` to the folder with the `.otf` files (default `/usr/share/fonts/opentype/inter`; on a Mac, for example, `~/Library/Fonts`). |
| Node.js | 20+ (22 used) | building the Astro site |
| git and GitHub CLI `gh` | any recent | pushing to the repo and opening PRs |
| curl | any | downloading results from the Higgsfield CDN |

Check with: `ffmpeg -version`, `python3 -c "import cv2, numpy, PIL"`, `node -v`, `gh auth status`.

## 2. Connect Higgsfield (MCP)

All images, videos, voices, music and sound effects come from the **Higgsfield MCP server**. Add it to Claude Code with the server URL from your Higgsfield account:

```
claude mcp add --transport http higgsfield <HIGGSFIELD_MCP_URL>
```

Then run `/mcp` in Claude Code and sign in. These tools must be available:
- `generate_image`, `generate_image_batch`;
- `generate_video_batch`, `upscale_video`;
- `generate_audio`, `generate_audio_batch`;
- `jobs_wait`, `show_generation_by_ids`;
- `balance`, `list_voices`, `models_explore`.

| What | Model and settings |
|---|---|
| Images (keyframes, product, logo) | `nano_banana_3`, `resolution: 2k`, references with role `image_references`, about 0.75 credits each |
| Video | `seedance_2_5` only, `mode: omni_reference`, `duration: 4`, `generate_audio: false`. The approved keyframe has role `start_image`; the product sheet and the person or dog sheet have role `image_references`. |
| Video without a face or animal | `480p` (about 12 credits), then `upscale_video` with provider `bytedance`, preset `aigc`, `1080p`, fps 24, width 480 and height 854 (about 1 credit) |
| Video with a human face or an animal | `720p` (about 28 credits); never upscale those |
| Voice | `elevenlabs_v4`. Pass a `dialogue` array of `{text, voice_type: "preset", voice_id}`, one item per line. Maeve = `64cf4f1a-61c8-5938-9aea-83d12b2e1d13`; Harrison = `573e5163-59b3-4926-aab1-951ef2985f81`. |
| Music | `elevenlabs_music_v2_5` with `duration` (ask for 30 s and pick the section); about 2.6 credits |
| Sound effects | `mirelo_text_to_audio` with `duration`; about 0.5 credits each |

Tool quirks:
- Use `generate_video_batch` even for one video: the single `generate_video` tool can be deferred and fail validation.
- At most **4 jobs run at once**. Submissions above that are refused, so submit in groups.
- `jobs_wait` waits at most 15 s per call; call it again until the job is done.
- Download each result with `curl -s -o <file> "<result_url>"` from the job's `result_url`.

## 3. Folder layout per ad

```
<brand>/
  brand/   packshot, product sheet, line still, flat logo, keyed logo, presenter or dog sheet
  kf/      keyframes (2k PNG)
  vid/     drafts and upscales, plus check sheets (*_check.jpg)
  audio/   vo_*.mp3, music.mp3, sfx/*.mp3
  edit/    build_caps.py, build_cta.py, assemble.py, mix.py, finish.py, caption PNGs, seg/
  final/   <BRAND>_<CONCEPT>_H01-B01-C01_{9x16,4x5,1x1}.mp4 and <brand>_hero_9x16.mp4/.jpg
```

Copy the scripts from `scripts/` into `edit/` and adapt the file names, timings and caption positions for each ad.

## 4. Workflow (in this order)

1. **Plan.** Write the creative sheet: hooks, body, CTA, captions, VO lines, camera per scene. State the credit budget and get the user's go-ahead before spending. Check the balance with `balance`.
2. **Product first:**
   - a packshot (2 variants; the user picks one);
   - a product reference sheet;
   - a flat black-on-white logo copied from the product;
   - a line still with the colourways;
   - a person or animal master sheet if one appears.
3. **Keyframes:**
   - One 2k keyframe per scene, built from the sheets.
   - If a hand holds the product, look up a real grip reference first and write the grip into the prompt finger by finger.
   - Check 1: compare every keyframe with the product sheet at full resolution. That means shape, colour, details and the wordmark letter by letter, plus the face or dog against its sheet.
   - Keep the camera at most about 25° above when text on a curved surface is in frame.
4. **Videos, one scene at a time.** Submit one scene, run check 2, and only then submit the next. Never batch all scenes.
   - Check 2: `python3 check.py clip.mp4 out.jpg x0 y0 x1 y1` writes start, middle and end frames plus a crop with sharpness values.
   - Look for product drift, face or dog drift, hands, physics and garbled text.
   - When a scene passes, upscale it if it was made at 480p.
5. **Fix text instead of re-rolling when only the logo is wrong:**
   - static product: `fix_pinned.py`;
   - product that moves with the camera: `pin_track.py video.mp4 keyframe.png out.mp4 x0,y0,x1,y1 h,s,v h,s,v t0 t1`;
   - a coloured artefact in one area of the frame: `fix_colour_glow.py`.
6. **Sound:**
   - One VO line per scene, plus one per hook.
   - Effects: check each one with `python3 sfxcheck.py sfx/*.mp3`. Regenerate any that are near silent or flat noise.
   - Music: find the drop and put it on the hook-to-body cut. Match the tempo to the cut grid (120 bpm with 0.5 s cuts).
7. **Edit:**
   - `build_caps.py` makes the caption PNGs per scene and per format: at most 2 lines, never over the product, hands or face, inside the safe zone.
   - `build_cta.py` makes the end card from the line still and the keyed logo, in 9:16 and 1:1.
   - `assemble.py H1` (add `--body` to rebuild the body) builds the segments and concatenates them.
   - `mix.py H1` mixes VO, SFX and ducked music.
   - `finish.py H1` masters to −14 LUFS with true peak at most −1 dBTP (target −2 plus a limiter) and exports 9:16, 4:5 (crop at y=285) and 1:1. H1 also gets the site version (720×1280, crf 26, AAC 96k, `+faststart`) with its jpg poster.
8. **Check 3 before sending.**
   - Build contact sheets of every version and format.
   - Product identical in every scene; captions clear of the product, hands and face; the CTA whole in 4:5 and 1:1.
   - Measure loudness with `ffmpeg -i f.mp4 -af ebur128=peak=true -f null -`.
9. **Deliver.** Send the three 9:16 files first, then the 4:5, 1:1 and site files. Record job IDs, cost and lessons in the project doc `content/<brand>-...md`, and any new rule in the skill.

## 5. Putting an ad on the site (this repo)

1. Copy the site files to `public/media/<id>/`. Hook switcher files are named `<id>_H01_9x16.mp4` (+ `.jpg`), `_H02_`, `_H03_`.
2. Add or update the entry in `src/data/work.ts`; the hook switcher lives in `src/data/hooks.ts`. Update the video slots table in `README.md`.
3. Run `npm run build` and check that `dist/` pages reference the new mp4 files.
4. Commit to a feature branch and open or update a PR. **Never push or merge to `main` without the user's explicit approval**: pushing to main deploys the live site.

## 6. Hard rules (summary; details in SKILL.md)

- **Spend:** state the credit cost before larger spend and wait for a go-ahead. Run one scene at a time.
- **Product:** check that it does not change, three times. The logo stays visible on the product wherever physics allows. The CTA logo is cut or keyed from the product, never retyped in a font.
- **Camera and physics:** every scene gets its own camera position and movement. Natural physics only.
- **Honesty:** no fake testimonials. AI people never speak about "their experience"; the narrator talks about the product. No unprovable claims ("indestructible", health or before/after).
- **Sound:** never synthesize sound effects yourself (sine drops, noise whooshes); use Mirelo or a sound library.
