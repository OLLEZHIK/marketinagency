---
name: orange-lemons-ad-builder
description: Use when planning, scripting, generating or iterating Orange Lemons / Plimvy AI video ads for e-commerce products — modular hook/body/CTA, swappable 2-second hooks, Higgsfield workflow, QA.
---

# Orange Lemons — modular AI ad builder

> Copy of the skill kept in the claude.ai Project "Plimvy" (`skills/orange-lemons-ad-builder.md`). That project doc is the master: update it first, then sync this file. Reference edit scripts are in `scripts/` (see the end of this file).

Use this skill for any request to plan, script, generate, assemble or iterate a short video ad for an e-commerce product: a portfolio spec ad or a client job. Also use it to make new hook variants for an ad that already exists.

## Core idea

Every ad is built from three separate modules, produced as separate clips and assembled at the end:

**HOOK + BODY + CTA**

The hook is the module we change most often. One body supports many hooks, and the body and CTA are reused across variants. Never render an ad as one long generation.

| Module | Length | Job |
|---|---|---|
| HOOK (H) | 2 s (max 3 s) | Stop the scroll. Must work with sound off. |
| BODY (B) | 10–22 s | Problem → product in action → key benefit → proof |
| CTA (C) | 2–4 s | Packshot + offer + one action |

The total is 15–30 s, vertical 9:16.

## Hook rules

1. Frame 1 already shows the subject in motion. No logo intro, no fade-in, no black frame.
2. On-screen hook text is visible from frame 1: max 7 words, inside the safe zone.
3. **Every hook variant must be visually different.** Meta's delivery system (Andromeda) groups ads that look alike and treats them as one ad, so changing only the text, voice or music does not create a new test. Each variant must differ from the others in at least 2 of: setting, subject/person, camera angle, action.
4. **Bridge rule.** The hook ends on a hard cut. The first line and first shot of the body must make sense after *every* hook of the concept. Start the body on the product or the problem, never on something like "So, as I said…".
5. Rotate hook families. Don't make all hooks of one ad from the same family:
   - **Problem close-up:** the pain, shown big and visual
   - **Result first:** the after-state, then cut back
   - **Pattern interrupt:** an unexpected object or action (product dropped into water, falling from above, rolling across a table)
   - **Satisfying / ASMR:** texture, pour, click, peel, squeeze
   - **Callout:** "If your dog chews everything…"
   - **Comparison / split screen:** old way vs. the product
   - **Grab / unbox in motion:** a hand snatches or opens the product
   - **Bold number or claim:** only claims the client can prove
   - **POV / relatable moment:** "POV: it's 7am and your hair…"

## Body templates

Pick one template per concept. Different concepts for the same client should use different templates, so the account gets real creative variety and not just more variants.

- **B1 Presenter demo (UGC-style).** An AI presenter shows and uses the product and talks to camera *as a presenter*, never as a customer with a personal history (see Compliance).
- **B2 Problem → solution, voiceover + b-roll.** Nobody talks to camera, and the shot changes every 1–2 s.
- **B3 Product hero.** Cinematic macro shots, light, liquid, motion. Music-driven, with little or no voiceover.
- **B4 Character / mascot.** A brand character explains or demonstrates the product.

Default body beats (compress them for 15 s):

| Time | Beat |
|---|---|
| 0–3 s | Problem or context |
| 3–12 s | Product in action (demo) |
| 12–18 s | Key benefit + one supporting detail |
| 18–22 s | Proof: real specs, how it works, guarantee, customer count *supplied by the client* |

A new shot every 1–2 s.

## CTA

The CTA shows a packshot identical to the product reference, the offer text, one action ("Shop now", "Get yours — link below") and the brand name. It runs 2–4 s. Make 2 CTA variants when useful: with an offer and without one.

**CTA rule (mandatory):** never animate a product that carries label text with a video model. Video models garble small packaging text (a 480p test turned "Barrier Serum" into "Bamler Serum"). Build every CTA as a **designed layout from stills** at 1080×1920:
1. Take the approved 2k packshot or product-line still, and cut the products out with background removal.
2. Place them on a clean brand-colour background, smaller than full frame, with margin on every side so 4:5 and 1:1 crops keep the products whole.
3. Add the logo, offer headline above and the button below, each in its own space; nothing overlaps the products.
4. Motion: a slow, eased push-in of at most 5%, rendered with subpixel precision (OpenCV warpAffine). Never use ffmpeg `zoompan`: it snaps to whole pixels and the frame shakes.
5. Render at 1080p from the 2k still so the label text stays sharp.
6. **The logo in the CTA must be the brand's own wordmark, exactly as it appears on the product.** Never retype it in a stock font: the letterforms will differ from the etching or label. Cut it from the 2k still, or generate a flat black-on-white logo file from the product references, then key it and recolour it (`scripts/key_logo.py`). In the kirro CTA, an Inter-typed "KIRRO" did not match the etched blade, and the user flagged it.

## Brief: inputs

Ask only for missing essentials. When the user is unavailable, assume the rest, state each assumption at the top of the creative sheet, and carry on.

- Product name, link, and 3+ real product photos. For portfolio spec ads, generate a packshot first (see Workflow).
- Target buyer: who they are, their pain, their situation.
- ONE core message, plus the proof behind it.
- Offer (discount, free shipping, bundle) or none.
- Platforms and lengths.
- Tone, brand colors, fonts.
- Banned claims and legal limits.

Portfolio spec ads use **invented brands only**: no real brands, logos, celebrities, or likenesses of real people.

## Planning output: the creative sheet

Before generating anything, write a creative sheet in markdown and save it as `<BRAND>_<CONCEPT>_sheet.md`:

1. Concept name, angle, target buyer, body template (B1–B4), stated assumptions.
2. **Hooks table:** ID | family | visual (what we see) | on-screen text | first spoken line (optional) | image prompt | video prompt
3. **Body table:** shot # | time | visual | VO / presenter line | caption | image prompt | video prompt
4. **CTA:** visual | text | VO
5. **Render list:** which H × B × C combinations to assemble.

Write scripts and on-screen text in English (US English unless the client is in the UK or Ireland).

## Production workflow (Higgsfield)

1. **Lock the product.** Upload the real product photos. For spec ads, first generate one clean packshot image and save it as the product reference (element). Every shot that shows the product starts from this reference through image-to-video. Never let a model invent packaging text or logos.
2. **Keyframes first.** Generate a still image for each shot, check it against the reference, then animate it (image-to-video). Generate 3–5 s per clip and trim to length in the edit.
3. **One presenter per ad.** Keep the same AI person (character reference) across every shot of an ad. Use lip-sync only for lines the presenter speaks.
4. **Voice per module.** One voice per ad. Generate the hook, body and CTA voiceover as separate files so hooks can be swapped.
5. **Sound.** Put a library sound effect on each hook (whoosh, pop, pour, click) when one fits. Lay music on the assembled timeline, not per clip, so the music continues smoothly across the hook→body cut.
6. **Cost check.** Before a batch, estimate its credit cost with the estimate tools and tell the user if it is high. Check which models are available (`models_explore`) rather than assuming model names.
7. **Assemble.** H + B + C, burn in captions, export every combination on the render list.

### Model and cost rules (decided Dec 19, 2026)
- **Video: Seedance 2.5 only**, never 2.6 or other video models.
  - **Scenes with a face: 720p** (about 28 credits per 4 s), straight from the approved keyframe. The 480p + upscale route ruins faces.
  - **Scenes without a face** (product, macro, hands, splash): **480p** (about 12 credits per 4 s), then the ByteDance upscaler to 1080p (about 1 credit).
  - Measured on the dewlin ad (Dec 19, 2026): face detail fell from 287 (2k keyframe) to 131 at frame 0 of the 480p clip and to 93 by second 3, and the face drifted. In the 15 s multi-shot body, shots 2–4 without their own keyframe were 3–4× softer than shot 1.
- **Every shot gets its own approved 2k keyframe** as `start_image`. No shot is invented by the model inside a long multi-shot generation. Generate shots separately, 4–5 s each; faces drift over longer takes.
- **One identity source per person**: build every keyframe of a presenter from the same Nano Banana 3 master portrait. Do not mix references from different models.
- **Check the whole body chain on the keyframe, before any video**: shoulder → arm → wrist → hand must be visibly connected. A hand that comes straight out of the chest or floats in front of the body is rejected at the image stage, because the video inherits it (the dewlin hook was lost to this). Write prompts so the forearm and sleeve are in frame whenever a hand is near the face.
- **Hands are checked as hard as faces.** Before editing, inspect every scene's hands at full resolution on at least 4 frames: count fingers, check the thumb is on the correct side, and look for see-through or ghost fingers. Prefer simple hand poses in prompts (one fingertip, the back of the hand toward the camera, a hand holding the product); avoid fingers stretching or pinching skin, which breaks anatomy. Never put a caption over a hand.
- **QA gate before editing**: measure sharpness per shot (Laplacian variance of the face or product region) and compare the face at frame 0 with mid-clip frames. Regenerate any shot under about 60% of the hook's value, or any shot where the face changes.
- **Voice**: Seed Audio presets sound synthetic. Use ElevenLabs v4 (`elevenlabs_v4`, about 0.5 credits a line); send the user 2–3 short voice samples to pick from, because Claude cannot hear them.
- **All images, people included: Nano Banana 3**, called explicitly as `model: nano_banana_3` (about 0.75 credits). Do not use GPT Image, which costs more and is no better here, and do not use `auto` for people, which can route to Seedream.
- **Products, packaging, logos: Nano Banana 3** (`auto`, use_case product / ads_social), which renders label text best.
- One video take per step, and the user approves each stage (product, then hook, then body, then CTA, then sound) before the next. State what will run and its cost before every generation.
- **Scene by scene, never one long take.** Every scene is its own 4 s generation (about 28 credits at 720p) from its own keyframe. A failed scene is redone alone, never the whole body.
- **Scenes are interchangeable modules**: same set, light, time of day and wardrobe; each starts and ends on a calm, near-still beat; no text in frame; one VO line and one caption per scene. Any hook can then cut to any body scene, and product scenes (dropper macro, texture, splash) are reused in the brand's next ads.
- **Every scene has its own camera position and its own movement** (user rule, Dec 20, 2026). Vary the angle (low macro, overhead, 3/4 high, eye level), the scale (extreme close-up, medium, wide) and the move (slow push-in, slide along the product, orbit, overhead drift). Two scenes in a row from the same angle with a locked-off camera make the ad look static. The kirro v1 knife ad was rejected for four side views at counter height in a row.
- **One face, one model**: one master portrait per presenter, made with Nano Banana 3, and every keyframe of that person is built from it alone.
- **Compare before every launch**: before any video generation, put the keyframe side by side with the master face and the product packshot. Launch only if face, hair, wardrobe and label all match. After generation, run the sharpness and face-drift check.
- **The product must not change between scenes: check it three times, side by side with the packshot** (user rule, Dec 20, 2026; the most important check):
  1. each keyframe, before its video;
  2. the start, middle and end frames of each 480p draft, before the upscale;
  3. every scene of the final edit, before anything is sent to the user.
  Compare shape and proportions, surface pattern and material, colours, handle or cap, and every small part (bolster, pin, collar). Any mismatch means the scene is redone. In kirro v1 the hook and bread shots showed a shorter, wider blade with a blotchy hammered pattern instead of the approved fine flowing Damascus: in effect a different knife.
- **Product reference sheet first**: before scene keyframes, generate one sheet of the product alone (full profile from both sides plus close-ups of distinctive parts). Pass it with the packshot to every keyframe.
- **Product in hand: find a real reference for the grip first** (user rule, Dec 20, 2026). Before any keyframe where a hand holds or uses the product, search for how the real object is held (photos plus a how-to source). Write that grip into the prompt finger by finger, then check the keyframe hand against the reference. A generic "hand grips the handle" gives anatomically wrong grips.
  - Chef's knife: pinch grip. Thumb and the side of the curled index finger pinch the blade just in front of the bolster; middle, ring and little fingers wrap the handle; no finger on the spine.
  - The other hand guides the food in a claw: fingertips tucked, knuckles toward the blade.
- **Natural physics only**: food and materials must react as they really would (a sliced baguette does not slide apart on its own). If an action looks unnatural in the draft, replace it with a simpler, natural action rather than re-rolling it.
- No in-video text. Captions go on in the edit, never over the eyes or face: below the face, inside the centre square.

### Product text: overlay the real label, never trust the video model's text
Video models redraw packaging text in every frame, at any resolution: the font drifts, the colour shifts and small lines turn to mush, and the upscaler adds halos. So:
- **Static product shots** (product on a surface, only a drop, pour or dropper moves): **never stabilise or warp the frame**. Warping the whole frame onto the keyframe makes the background swim (dewlin S2: up to 18 px). Leave the generated frames untouched. Cut the label from the 2k keyframe with a soft feathered edge and pin it at **one fixed position for the whole shot**: one homography (median of a few frames), one light gain and a fixed grain, so the label does not shimmer. Scripts: `scripts/fix_pinned.py`, `scripts/pin_label.py` (dewlin S2, Dec 20, 2026: label 0.02 px, background untouched).
- **Product in hand**: prompt the hand to hold it **steady, label to camera, no rotation**; then track the label (optical flow on label and cap points only, never fingers) and overlay the 2k label. Planar tracking fails when a round bottle turns. In that case keep the label small or out of focus rather than readable and wrong.
- Readable brand text belongs to stills and the CTA layout. Check every frame with text at 100% before delivery.
- With text handled this way, product-only shots can stay at 480p + upscale.

### Physical actions: set the camera so the model can see the result
- **Cut, split, pour:** never put the cut plane flat to the camera. With the blade face-on, the model slid the knife behind the tomato instead of cutting it (kirro hook, Dec 20, 2026). Either view along the blade, or prompt the half nearest the camera to fall toward it cut face first.
- **Text-bearing parts that move:** only the plain side faces the camera (unetched blade side, label turned away). Show the logo in a static macro and in the CTA.
- **Check the contact sheet of every 480p draft before the upscale.** A failed scene costs one redo (about 13 credits), never the whole ad.

### Framing for crops
Generate 9:16, but keep the product, hands, face and action inside the **centre square** (y ≈ 22–78% of the frame), so 4:5 (1080×1350) and 1:1 (1080×1080) crops lose nothing. Captions are rendered separately per format.
- 4:5 = crop of the captioned 9:16 at y=285 (captions at y≈1255 in 9:16 survive).
- 1:1 = crop of the **clean** video at y=370, with its own caption layer (captions at y≈770 of the square) and its **own square CTA layout**. Cropping the captioned 9:16 to 1:1 cuts the second caption line and the CTA button.
- The CTA push-in grows the frame outward, so keep CTA elements at least 30 px inside each crop window.

### Sound
- VO: ElevenLabs v4 (`elevenlabs_v4`, about 0.5 credits a take), with the voice chosen by the user from 2–3 samples. Never use Seed Audio presets, which sound synthetic.
  - Write the VO first and time it to about 2.7 words per second of video.
  - Generate it as one dialogue turn per scene, cut it at the silences (`silencedetect`), and place each phrase at the start of its shot.
  - Approved voices: Maeve (soft female, dewlin and squishi) and Harrison (calm male, kirro).
- Music: `elevenlabs_music_v2_5`, instrumental (about 2.6 credits).
  - Prompt for a full mix from the first second, "no fade-in, no ambient pads, no fade-out". The squishi music came back as a quiet ambient swell and had to be redone.
  - Before using a track, check its loudness envelope and its onsets.
  - Line the cuts up with the bar lines, with a start offset and `atempo` of at most ±12%.
  - Duck the music under the VO with sidechain compression.
- SFX: never synthesize them. The Epidemic Sound host is blocked from the workspace. Use designed SFX from the Higgsfield sound library (`search_sound_effects`) or none, and lean on music with built-in hits.
- Master to −14 LUFS integrated, −1 dBTP.

### Brand realism
Even an invented brand must look like a real one: logo, a full label (product name, key ingredient line, volume), a box and a 2–3 product line, consistent across all shots. Labels hold only large text.

## Tech spec

- 1080×1920, 9:16, 30 fps, H.264 MP4. Optional extra cuts: 4:5 (1080×1350) and 1:1.
- Safe zone: keep text and the product away from roughly the top 14%, the bottom 20% and the right 15% of the frame, where platform buttons and captions sit.
- Captions: burned in, max 2 lines, large and high-contrast, phrase by phrase.
- Audio: about −14 LUFS integrated, voiceover clearly above the music, no clipping.
- Site version (this repo): 720×1280, `-crf 26`, AAC 96k, `+faststart`, 1–3 MB, plus a `.jpg` poster, in `public/media/<brand>/<brand>_<slug>_9x16.mp4` (see README "Video slots").

## Approved reference edit: dewlin "Tight skin" (Dec 20, 2026)

The user approved this edit and VO as the standard to match.
- **Structure (14.9 s):** hook 2 s → presenter with product 2.3 s (0.3 s picture-only dissolve from the hook) → product macro 2.5 s with no caption, the label speaks → hand macro 3 s → slowed (0.65×, motion-interpolated) closing smile 2 s → CTA layout 3 s.
- **Cost:** about 92 credits for 2 face scenes at 720p, 2 faceless scenes at 480p + upscale, Nano Banana keyframes, ElevenLabs VO and music. Plus about 30 for one hook redo.
- **VO:** ElevenLabs v4, preset voice **Maeve** (`voice_id 64cf4f1a-61c8-5938-9aea-83d12b2e1d13`). Write the script as one dialogue turn per scene, then cut it at the silences and place each line at the start of its scene.
- **Music:** `elevenlabs_music_v2_5`, instrumental, modern upbeat pop at about 110 bpm, with a riser in the hook and a drop on the first cut. Use `atempo` (about ±10%) and a start offset so the drop lands on the hook cut and the ending lands on the CTA; duck under the VO with sidechain compression; master to −14 LUFS.
- **Captions:** Inter ExtraBold, 64–74 px, white rounded box with dark text, 1–2 lines, placed per scene in empty space and checked in 9:16, 4:5 and 1:1.

## Edit anti-patterns: never do this (from the dewlin v3 review, Dec 19, 2026)

What went wrong in the dewlin edit, and the rule that replaces it:

| Don't | Do instead |
|---|---|
| Captions over the product or its label (the "Meet dewlin Barrier Serum" box sat on the bottle's own label) | Find the empty area of **each** scene and put the caption there. When the label is readable in frame, the label is the caption: no text on that shot, and the VO says it. |
| Captions over the face, eyes or hands | Same: captions only on empty background, sweater or towel. |
| Three-line caption blocks, or long sentences on screen | **At most 2 lines, ideally 1; at most 5–6 words per caption.** Split a long VO line into several short captions that follow the voice. |
| Small or low-contrast caption type (about 58–60 px) | At least 72 px bold at 1080 width, high contrast (white box with dark text, or white text with a dark outline), readable on a phone at arm's length. |
| One fixed caption position for every scene | Position is chosen per scene from a check of that scene's frames; it must sit inside the safe zone and the 1:1 window. |
| Soft lo-fi "calm" music that sits behind the video | Ad music has energy: a modern, upbeat track with a clear beat, a hit or drop on the hook-to-body cut and a lift into the CTA. Music is chosen as carefully as the picture; send 2 options. |
| Home-made synthesized SFX (sine "drop", noise "whoosh") | Real, designed SFX from a library, or none. Never ship synthetic placeholder sounds. |
| A generic AI voice picked without listening (Seed Audio preset) | ElevenLabs voices, chosen by the user from samples. |
| Stretching a too-short scene with a freeze frame and a zoom | Say the scene is short and offer a video extension (Seedance `video_extension`, about 28 credits per 4 s at 720p) or a new take. Never fake length. |
| A hard jump cut between two shots of the same person in the same framing | A 0.3 s cross-dissolve of the **picture only**; captions switch at the dissolve midpoint and never dissolve into each other. |
| Final checks done only on small thumbnails | Check every scene at full resolution on a phone-sized preview: hands, face, label, caption placement, safe zones. |

## Naming and folders

```
<brand>/<concept>/
  refs/      product reference images, presenter reference
  hooks/     H01.mp4, H02.mp4 …
  body/      B01.mp4 …
  cta/       C01.mp4 …
  vo/        H01_vo.mp3, B01_vo.mp3, C01_vo.mp3
  music/
  final/     <BRAND>_<CONCEPT>_H01-B01-C01_9x16_v1.mp4
  <BRAND>_<CONCEPT>_sheet.md
```

## Default delivery pack (one concept)

1 body + 4–5 visually different hooks + 1–2 CTAs = 5 finished ads. Deliver the separate modules as well, so the client's media buyer can recombine them.

## Iteration mode

When the client shares results (hook rate / thumb-stop, hold rate, CTR, CPA), decide what to change:

| Signal | Change |
|---|---|
| Low hook rate, good conversion | New hooks only; keep the body |
| Good hook rate, viewers drop early in the body | Body pacing: show the demo sooner, cut faster |
| Good hold, low CTR | CTA and offer |
| Everything is tired (fatigue) | A new concept: different angle and template, not more variants |

Keep a winners log in the concept folder: which hook family and template won, for which product type.

## Compliance (US / UK / EU)

- AI people never claim personal use or results ("I've used it for 3 months", "my skin cleared up"). The presenter is a demonstrator. The US FTC rule on reviews and testimonials (16 CFR Part 465) bans testimonials from people who don't exist or who have no real experience of the product, and it covers AI-generated ones.
- No health, medical or before/after claims unless the client supplies proof. Supplements and skincare are the strictest categories.
- No real brands, logos, celebrities, or real people's likenesses in spec ads.
- Remind the client to apply platform AI-content labels where required.

## QA checklist

Regenerate any shot that fails a check:

- [ ] Product identical to the reference (shape, color, label text) in every shot
- [ ] No AI tells: plastic or poreless skin, overly perfect faces, warped hands or fingers, garbled text, morphing objects, dreamy slow camera moves everywhere, shallow blur on everything, a voice that changes mid-ad
- [ ] Frame 1 of each hook has motion and text
- [ ] The ad works on mute (captions carry the story)
- [ ] The body cuts every 1–2 s
- [ ] Hooks are visually distinct from each other (Hook rule 3)
- [ ] Every hook→body transition plays naturally (bridge rule)
- [ ] CTA on screen ≥2 s, inside the safe zone
- [ ] Length within spec; no audio clipping

## Scripts in this folder

Reference implementations from the spec ads (dewlin, squishi, kirro, tundro, chewdy). Setup and the full workflow: `SETUP.md`. Paths inside them point at the original job folders: adapt them. Python 3 with `opencv-python`, `numpy`, `Pillow`; `ffmpeg` for cutting and encoding.

| Script | What it does |
|---|---|
| `scripts/pin_label.py` | Pins a static label (and optionally a lid emboss) from the 2k keyframe onto untouched frames: one median homography, one light gain, fixed grain, feathered mask |
| `scripts/fix_pinned.py` | First version of the same method (dewlin S2) |
| `scripts/captions.py` | Caption PNG overlays per scene and per format (9:16 and 1:1), left or right aligned |
| `scripts/end_card_packshot.py` | CTA end card from the 2k packshot: keyed logo, tagline, button, eased 4% push-in |
| `scripts/end_card_line.py` | End card from a product-line still: headline phase, then logo + CTA phase |
| `scripts/key_logo.py` | Turns a flat black-on-white logo into a recoloured PNG with alpha |
| `scripts/pin_track.py` | Pins the 2k logo patch onto a product that moves with the camera: per-frame ECC homography on the product colour mask, smoothed (chewdy B1) |
| `scripts/check.py` | Check 2: start, middle and end frames of a draft plus a product crop, with sharpness values |
| `scripts/sfxcheck.py` | Peak level, transient count and activity of each sound effect, to catch silent or flat-noise effects |
| `scripts/build_caps.py` | Caption PNGs per scene for 9:16 and 1:1 (white box, accent bar); font folder from `INTER_DIR` |
| `scripts/build_cta.py` | End card from the line still and the keyed logo, in 9:16 and 1:1; edges extended so zooming out shows no seams |
| `scripts/assemble.py` | Cuts each scene, overlays its captions and concatenates hook + body + CTA for 9:16 and 1:1 |
| `scripts/mix.py` | VO cut at its silences and placed per scene, SFX per scene, music with the drop on the hook cut, ducked under the VO |
| `scripts/finish.py` | Two-pass loudnorm to −14 LUFS, a limiter for true peak, and exports 9:16, 4:5 (y=285), 1:1 and the site version with poster |
| `scripts/fix_colour_glow.py` | Removes a coloured artefact the model added in one area of a clip (tundro H1 red glow) |
