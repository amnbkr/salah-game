# MO SALAH · The Road to Anfield — v37

## Launch
- Open Road-to-Anfield-v37.html in a current desktop Chrome or Edge. The standalone game contains scripts, art, intro and music; optional external citations require internet.
- Editable source: unpack ZIP; run `python -m http.server 8000` in the directory; open http://localhost:8000/.
- Rebuild: `python build_offline.py ../Road-to-Anfield-v37.html`.
- Regression tests: `node tests/v37-menu-unit.cjs`, `node tests/v37-timeline-unit.cjs`, `node tests/v37-guide-unit.cjs`, `node tests/v37-sound-unit.cjs`.

## v37 changes
- Amin's approved front portrait remains the v23 artwork, with a less compressed neck (11 rather than 22 pixels removed from the 1750px image). Side and back neck adjustment is subtler. Four side/three-quarter faces were regenerated with ImageGen using the provided adult facial photos, then aligned uniformly to the existing body and shirt. Retained original lower-body proportions and original shirt silhouette below the collar; the 3x-resolution side-view sprites use the correct directional assets without mirroring. Rear views retained.
- The raw generated portrait atlas is in art-source/amin-side-atlas-v37.png (excluded from the offline game to avoid duplication); tools/prepare-amin-v37.py assembles the sprite assets using Pillow, numpy, and scipy. The user's original private reference photos are not in the package. The side faces are AI likeness approximations rather than exact profiles, because the reference photos mostly show the front or three-quarter face.
- Original night-match theme: navy panels, turquoise focus/selection and crimson accent, angled tabs, stronger typography and clearer header, redesigned roster ring, cards, map and HUD. New stylesheet football-ui-v37.css overrides the previous theme without removing any case content or roster members.
- Five original Web Audio interface effects (navigation up/down, confirm, back, stage arrival). Audio fabricated locally from short tones and filtered transients; no existing football-game sound assets used. Pointer, keyboard and gamepad actions share the same cues; independent FX toggle in menu, U keyboard shortcut, and Controls panel. Music controls remain separate. Browser autoplay rules may require a click before sound.
- v36 section assignments, content, profile navigation, station stops, uniforms, maps and resets preserved.
- Tested input/state regressions, exact face-band pixel preservation in the guide renderer, side sprite compositing, all synthesized sound paths via mocked AudioContext, and ZIP/bundle integrity. A full live-browser preview and physical controller/audio playback were not verified because the local Chromium executable is unavailable.

## v36 inherited changes (historical)
- Restored Amin's original eight-direction v23 artwork, including the approved high-resolution front, and Nourhan's original v26 eight-direction artwork. All their views now use the original directional assets rather than mirroring newer generated images. Their earlier red Liverpool shirts have the earlier trim and crest design (not the later pinstriped kit); the approved likeness and pose take priority. Both still have no jersey numbers.
- The game renderer shortens Amin's neck more noticeably: 22 px in the 1750 px front portrait, 4–6 px in original side/back views. The original head pixels are retained, the upper face is not re-generated or stretched, and clothing remains consistent across that character's views. Same corrected front portrait in home, player profile, and timeline.
- Mina's right three-quarter sprite: removed the remaining white background in both inner-arm gaps and restored a white sleeve stripe clipped by the previous matte. Also corrected the back-right inner-arm gap. The geometry and face are unchanged; corrected lossless masks live in kit-v36/mina.
- Corrected the name to Amin Abobakr in Players, profile, timeline credit and main menu. Darin is credited for Quotes and Raneem for Salah's social life on the main menu and in section headers. Their chapters have no presenter portrait; no characters or photos have been added.
- All other v35 behavior is unchanged.

## v35 inherited changes (historical)
- Amin: game renderer modestly shortens only the neck (10 pixels in the 1010px front portrait, 7–8 in side/back views), without changing the source face. The same corrected front sprite is used in the main cast, gallery, profile, and timeline. Original images retained. Timeline eliminates rapid waves, repeated hops and face-swapping animated poses. One neutral canonical face with tiny rigid weight shifts and occasional controlled knee flexes; feet remain grounded, head aspect ratio constant. Reduced-motion setting uses a static sprite.
- Presenter credit remains visible in assigned sections: Nourhan (summary), Shehata (definitions and Players/profile), Amin (Timeline pitch and every milestone slide), Mina (Map). Quotes and Social life were unassigned in v35; v36 now credits Darin and Raneem respectively.
- Exit to main menu resets the section. Timeline resets position, discovery/presented milestones, stage/kit, camera, movement state, presenter visibility/time, and open overlays. Players resets to Salah; case chapters and geographic map reset to page/location one, scroll top and focused map. Returning from an individual profile to the lineup within Players retains the current selection.
- Timeline: Salah stops at every milestone crossing, forward or backward, even already presented. Tap left/right or D-pad to start the next one-station run; a fresh input is required at a station. A held analog or D-pad input cannot bypass a stop. Analog joystick can move freely after returning to neutral. Viewing a brief is optional, never required to continue.
- X/Enter/Cross opens the brief of the stage Salah is currently in, even between two stations or during a run. Historical region selection uses the same midpoint boundaries as the clothing/stadium engine; Liverpool milestones share the red kit but have individual presentation regions. Opening the brief stops movement without teleporting. X returns to the stage; Esc also returns without movement; left/right from a brief resumes running to the next physical station. Final slide has Main menu as confirm action; H can return to menu from any stage.
- The progress meter counts unique briefs presented (not stations passed), so skipped stages remain available for later presentation.

## Controls
- Menu: arrows or WASD / D-pad or left stick; X / Enter / Cross confirm, Esc / Circle back, T / Triangle controls.
- Players: left/right rotate; X/Enter/Cross or click opens profile, Esc/Circle goes back to lineup; left/right browses other profiles.
- Map: left/right and Cross navigate locations, O toggles overview/focus; T/Triangle opens the common controls panel.
- Timeline: tap left/right or A/D / D-pad for the next station; analog stick moves freely, W/S moves depth. X/Enter/Cross presents the current stage. X/Enter/Cross returns to pitch from nonfinal briefs, final returns to main menu. Esc / Circle closes overlays or returns to menu. G / Options career destination menu, C / R1 camera, P / L1 presenter, M music, F fullscreen, H home, R restart in map, T / Triangle contextual controls. No physical controller tested.

## Key source files
- index.html: chapter/presenters, cast, roster, profile, timeline markup and presenter names.
- guide-render-v37.js: deterministic canvas neck-band composition, view cache, calm presenter animation.
- menu-v37.js: section reset, gallery and full profile cards, keyboard/controller navigation, map zoom, presenter credit.
- timeline-career-v37.js: movement/optional presentation state, region selection using all 12 gates, stop and input-neutral latch, deep timeline reset, renderer and controls.
- run-engine-v33.js: gate crossing, acceleration, stop regardless of previously presented; era-engine-v10.js: region boundaries.
- case-content-v36.js: sections, role brief, 8 location map; case-menu-v35.css: responsive menus/profiles/zoom and presenter attribution; football-ui-v37.css: visual overhaul; sound-ui-v37.js: synthesized effects; controls-v37.js: contextual control panel.
- amin-v23/: original Amin front portrait and previous turntable; amin-v37/: refined side views and retained rear views; nourhan-v26/: active original Nourhan turntable; kit-v36/mina/: fixed alpha masks. kit-v33 and kit-v34 retained for rollback.
- Other team views in kit-v34; players-v33, menu-turntable-v22, sharp-run, era media remain from v34.
- timeline-data.js, intro-v33.js, salah-intro-v25.mp4, music-v24.js, stadium-anthem-v23.mp3 retained.

## v34 features retained
Nine-player outward-facing selection circle, full individual card, Amin/Mina swapped home positions with roles unchanged, corrected Mina mask and Nourhan orientation and true 3/4 views; automatic zoom for each map location; all original and revised game art preserved.

## QA and limitations
- Menu regression checks nine player profiles, assigned presenter names, lineup/chapter reset, map camera geometry, keyboard and mocked Standard Gamepad inputs.
- Timeline regression executes actual input/state loop with render fixture: all 12 forward arrivals, 11 reverse, skip/revisit, regional brief inside both sides of clothing boundary, held D-pad/analog neutral lock, X/return, final main menu label, reset inside slide/map.
- Guide geometry regression checks neck band, stable upper-body scale, gentle movement limits. Visual comparison on dark backgrounds checked all eight original/corrected Amin head crops and the affected Mina arm/trim areas.
- Node syntax checks, offline bundle checks and ZIP integrity. Full live browser view was not verified this revision; real controller hardware not tested. The prior original site's access restriction still applies, so this is a downloadable revision.
- Sprite art remains photorealistic approximations and 2D rather than rigged 3D. No new biographies or unsupported facts added; existing HBS references retained.
