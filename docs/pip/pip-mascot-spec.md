# Pip: implementation spec

Written 3 December 2026 for the engineer building the ausafkhan.com chat assistant's character.

**Build what the reference prototype shows.** This document tells you which parts to port unchanged, which parts you have to build because the prototype does not have them, and which parts are review tooling to leave behind.

| File | What it is |
|---|---|
| [pip-prototype.html](pip-prototype.html) | The reference build. Open it from disk in a browser. It is the source of truth: where this document and the file disagree, the file wins. |
| [pip-assets/](pip-assets/) | The launcher still images, already exported. Ship the White files. |

The same prototype is published privately at https://claude.ai/artifact/DK7oMaWQ2xNq8iyMgdMiFN. Nobody else can open that link until its owner shares it, so work from the local file.

## 1. Decisions

Recorded on 3 December 2026.

| Topic | Decision |
|---|---|
| Colour | **White `#F3F0EA`.** Sky `#6EC1FF` was the other candidate and was not chosen. Keep the body colour as one constant (section 5). |
| Proportions and face | The prototype's Revised cut, as built. This includes round bead eyes and a blush tinted from the body colour. |
| How it is made | **The procedural mesh from the prototype, ported as it is.** This replaces the original brief's line that the final version should be a glTF, Spline or Rive model, and the owner has confirmed that change. No modeller is needed. |
| Animation timing | Smooth. The stop-motion option stays off. |
| Name | "Pip" is still a placeholder. Keep it in one string constant. |

### What it should look like

These are the exported launcher stills. They are the visual reference for colour and face.

| Eyes open | Blink |
|---|---|
| ![White, eyes open](pip-assets/pip-white-open.png) | ![White, blink](pip-assets/pip-white-blink.png) |

The hex values are the material's input colour, not the colour you will see on screen. The lighting and tone mapping in section 5 darken and shade it. Match the stills, not the hex.

What was observed in the prototype:
- White reads strongly on dark, at chat size and at 64px.
- On paper it is visible through its shading and contact shadow, at both sizes, but at lower contrast, because the body colour is almost the same as the page.
- If it turns out too faint on paper at 64px, strengthen the paper contact shadow first (0.3 toward 0.4) and leave the body colour alone. This adjustment has not been tried.

## 2. The three piles

### Port unchanged

| Part | Where it is in `pip-prototype.html` |
|---|---|
| Body shape, both cuts | `CUTS.rev`, `CUTS.launch`, `shape()` |
| Surface lumps, eye sockets, thumb flat | `build()` |
| Face: eyes, highlights, happy arcs, five mouths, blush | the mesh setup after `const unit=`, and the layout half of `build()` |
| Colours derived from the body colour | `paint()` |
| Surface texture: grain and fingerprint | `field()`, the `PR` block, `grainTex()` |
| Renderer, camera, lighting, contact shadow | from `const R=` to `const con=` |
| The five states and the click reaction | `step()` |
| Pose application | `apply()` |
| The clock | `loop()` |
| Reduced-motion still poses | `settle()`, `HOLD` |
| Launcher markup and CSS | the `.corner` block in the HTML, and the CSS in section 7 |

### Build new

The prototype does not do these. Each one is specified below.

| Part | Section |
|---|---|
| Load the 3D only when it is needed | 8 |
| Fall back to the still when WebGL is missing or fails | 8 |
| Greeting trigger, once per visit, with dismissal that lasts the visit | 7 |
| Bottom-right placement that never covers page content | 7 |
| The chat itself, full screen on phones | 9 |
| State shown in text as well as motion | 9 |
| Wiring states to backend events | 9 |
| Cross-fade between still poses under reduced motion | 6 |
| React when the reduced-motion setting changes after load | 6 |
| Render only while the character is on screen and the chat is open | 8 |
| Pointer-follow limited to a radius around the character | 6 |

### Leave behind

These exist only so the design could be reviewed. Do not ship them.

- The Cut switch and the whole `CUTS.orig` entry.
- The Grain slider. Grain is fixed per cut.
- The Sky, Terracotta and Slate comparison colours.
- The Background toggle. The site's own theme drives it.
- The Timing toggle and the stop-motion code path.
- `stills()` and `shoot()` at runtime. They are the export tool for the launcher images (section 7).
- The "What was built" table and the page's own layout and fonts.

## 3. Sizes

| Where | Size | What is shown | Cut |
|---|---|---|---|
| Launcher, desktop | 64 × 64px | Still image | Launcher cut |
| Launcher, phones | 56 × 56px | Still image | Launcher cut |
| Chat header avatar | 32 to 40px | Still image | Launcher cut |
| Character in the open chat | 120 to 160px tall | Live 3D | Revised cut |

For the live character, make the canvas at least as wide as it is tall. With the prototype's camera the character fills about 64% of the canvas height, which leaves room for the hop and the orbiting dot. A 160px character needs a canvas about 250px tall.

## 4. Shape

Everything starts from a unit sphere. Each vertex direction `(x, y, z)` with `y` up is pushed through `shape()`, which is copied here for reading.

`sm(a, b, x)` is the prototype's own smoothstep. **Port it as written.** Several calls pass the edges in descending order, which many library smoothsteps do not accept.

```js
function shape(P,x,y,z){
 if(y>0){const f=1-P.a*Math.pow(y,P.p);return[x*f+P.lean*y*y,P.top*y,z*f*.92*(1-P.pinch*sm(.55,1,y))]}
 const r=Math.hypot(x,z);if(r<1e-6)return[0,-P.b,0];
 const e=2/P.n,k=Math.pow(r,e)/r;return[x*k,-P.b*Math.pow(-y,e),z*k*.92]}
```

In words: the top half tapers into a tip that leans to one side and is pinched front to back. The bottom half is a superellipse, which gives a flat base. Depth is 92% of width.

The parameters for the two cuts, copied from the prototype:

```js
 rev:{name:'Revised',top:1.25,a:.6,p:2,lean:.14,n:2.5,b:.95,pinch:.45,lump:.022,socket:.03,flat:.95,dents:0,
  eye:{x:.34,y:-.05,rx:.115,ry:.135,hi2:true},mouth:{y:-.2,w:.19},cheek:{x:.52,y:-.2,on:true,pink:false},rough:.82,sheen:.08,glow:0,grain:12,print:.28},
 launch:{name:'Launcher cut',top:1.3,a:.6,p:2,lean:.18,n:2.5,b:.95,pinch:.45,lump:.022,socket:.03,flat:.95,dents:0,
  eye:{x:.36,y:-.05,rx:.15,ry:.17,hi2:false},mouth:{y:-.26,w:.29},cheek:{x:.52,y:-.2,on:false,pink:false},rough:.82,sheen:.08,glow:0,grain:0,print:0},
```

| Key | Meaning |
|---|---|
| `top`, `b` | Height above and below the widest point. Body width is 2.0. |
| `a`, `p` | How fast the top half tapers. |
| `lean` | Sideways shift of the tip. |
| `n` | Squareness of the bottom half. 2 is round, higher is flatter. |
| `pinch` | Front-to-back flattening near the tip. |
| `lump` | Strength of the large soft bumps. |
| `socket` | Depth of the dent each eye sits in. |
| `flat` | Where the thumb flat cuts in. Lower is a bigger flat. |
| `eye` | Centre `(±x, y)` in front view, half-width `rx`, half-height `ry`, and whether the second highlight shows. |
| `mouth` | Vertical position and overall width. |
| `cheek` | Blush position and whether it shows. |
| `rough`, `sheen`, `glow` | Material settings. |
| `grain`, `print` | Strength of the fine grain and of the fingerprint patch. |

### Mesh

- `SphereGeometry(1, 144, 108)`, rotated `-π/2` about Y so the seam is at the back.
- Displacement depends only on the vertex direction, which keeps the seam closed. Keep it that way.
- `build()` applies, in order: soft lumps (reduced by 85% over the face), one dent per eye, the shape function, then the thumb flat. It finishes with `computeVertexNormals()`.
- The thumb flat is a plane cut on the lower left flank, direction `(-0.78, -0.25, 0.57)` normalised. Vertices beyond it are pulled back 85% of the way.
- The body sits in a group raised by `b`, so its base rests on the ground at world `y = -1`. All rig motion pivots at the base.

### Face

Every face part is placed with `surf(P, X, Y)`, which returns the point and normal on the body for a front-view position. Each part is offset along the normal and turned so its local +Z follows the normal. Port `dirAt()`, `surf()` and `place()` unchanged.

| Part | Geometry | Offset along normal |
|---|---|---|
| Eye bead | Ellipsoid, radii `(rx, ry, 0.6·rx)`, glossy black | −0.25 × its depth, so it sits in the dent |
| Highlight 1 | Sphere, radius `0.27·rx`, at `(0.29·rx, 0.36·ry, 0.92·depth)` in the eye | inside the eye group |
| Highlight 2 | Sphere, radius `0.11·rx`, at `(−0.27·rx, −0.33·ry, 0.92·depth)`. Revised cut only | inside the eye group |
| Happy eye | Half torus, radius 0.098, tube 0.026, scaled by `rx / 0.115` | +0.012 |
| Mouth group | Scaled by `mouth.w / 0.19` | +0.004 |
| Smile | Torus arc of 1.92 rad (110°), tube 0.02, with a sphere cap on each end | in the mouth group |
| Frown | The smile turned 180° | in the mouth group |
| Flat | Ellipsoid, radii `(0.07, 0.02, 0.02)` | in the mouth group |
| Small o | Ellipsoid, radii `(0.036, 0.042, 0.016)` | in the mouth group |
| Open | Ellipsoid, radii `(0.066, 0.056, 0.018)` | in the mouth group |
| Blush | Ellipsoid, radii `(0.1, 0.055, 0.012)`. Revised cut only | +0.003 |

Rules that matter:
- **The eye closes as one piece.** The bead and its highlights are in one group, and the blink scales that group vertically. Never scale the bead alone.
- **Mouths are swapped, not morphed.** Exactly one mouth mesh is visible at a time.
- **Every mouth sits above the surface.** The first prototype buried its frown in the body. Check all five are visible after any change to the shape.

## 5. Colour, material and light

### Colour tokens

| Token | Value | Notes |
|---|---|---|
| Body | `#F3F0EA` White | One constant. Everything below derives from it. |
| Mouth line | body × 0.2 | Multiply in linear colour, as `paint()` does. |
| Mouth hole | body × 0.09 | Same. |
| Blush | body hue moved halfway toward red, saturation +0.1, lightness −0.1, opacity 0.3 | See `paint()` for the exact hue rule. |
| Sheen colour | body mixed 60% toward white | |
| Eye | `#111012` | |
| Thinking dot | `#1d1c1a` on paper, `#e9e6df` on dark | |
| Contact shadow | `#1d1c1a` at 0.3 on paper, `#000000` at 0.6 on dark | |

A faint colour mottle is baked into the vertex colours: body × `(1 + mott × 0.5)`. See the `mott` loop.

### Material

- Body: `MeshPhysicalMaterial`, vertex colours on, roughness 0.82, sheen 0.08, sheen roughness 0.7, no emissive, with the normal map below.
- Eyes: `MeshPhysicalMaterial`, roughness 0.05, clearcoat 1, clearcoat roughness 0.03. Highlights are plain white `MeshBasicMaterial`.
- Blush: `MeshStandardMaterial`, roughness 1, transparent, `depthWrite: false`.
- Mouth line: roughness 0.7. Mouth hole: roughness 1.

### Surface texture

One 1024 × 512 normal map, built in code by `grainTex()`:
- Four layers of value noise, cell sizes 4, 8, 16 and 32px.
- Grain strength is `grain / 100 × 1.6`. That is 0.192 for the Revised cut and 0 for the Launcher cut.
- One fingerprint patch on the right flank, strength 0.28, Revised cut only.
- Both fade out toward the top and bottom of the texture so nothing pinches at the tip.

In production, generate this once and cache it, or bake it to an image file.

### Renderer, camera and light

Copy these from the prototype exactly. Colour parity depends on them.

- `WebGLRenderer` with antialiasing and alpha, pixel ratio capped at 2, sRGB output, ACES Filmic tone mapping, exposure 1, transparent clear.
- Camera: perspective, field of view 26° (38° when the canvas is taller than it is wide), at `(0, 0.6, 7.4)`, looking at `(0, 0.15, 0)`.
- Environment: the five soft boxes in the `sb(...)` calls, run through `PMREMGenerator.fromScene(env, 0.04)`.
- Key light: directional, `#fff0e0`, intensity 1.45, at `(2.6, 4.5, 3.6)`.
- No shadow maps. Grounding is one flat contact ellipse: a 2.3 × 2.3 plane just under the base with a radial alpha texture.

**Pin three.js to 0.160.0.** The look was only checked on that version. Lighting units and colour handling have changed between three.js releases, so an upgrade needs a visual re-check against the stills.

## 6. Motion

### Clock

- Simulate in fixed steps of 1/60 s, driven by real elapsed time.
- Cap one frame's elapsed time at 0.1 s. Run at most 5 steps per frame and drop the rest.
- This is what keeps a 120 Hz screen from playing at double speed. Do not replace it with a per-frame increment.

### Springs

Each pose channel chases a target once per step: `v += (target − x) × k; v *= d; x += v`.

| Channel | k | d |
|---|---|---|
| Hop height | 0.16 | 0.72 |
| Squash (vertical scale) | 0.2 | 0.7 |
| Nod (rotation X) | 0.06 | 0.8 |
| Turn (rotation Y) | 0.05 | 0.82 |
| Tilt (rotation Z) | 0.07 | 0.78 |
| Eye openness | 0.3 | 0.6 |
| Eye glance X, Y | 0.12 | 0.74 |

Squash keeps volume: horizontal scale is `1 + (1 − vertical) × 0.7`.

### Always running

| Behaviour | Values |
|---|---|
| Breathing | Vertical scale `1 + 0.012 × sin(2π·t / 4.5)` |
| Blink | First at 2.5 s, then every 3 to 7 s at random. Lasts 0.12 s. Eye openness × 0.08. Skipped while the happy eyes show. Highlights hide when openness is below 0.45. |
| Pointer-follow | Turn target `px × 0.35`, nod target `−py × 0.14`, with `px` and `py` from −1 to 1 |

### States

Times are seconds since the state began. Anything not listed stays at rest.

| State | When (from the brief) | What it does | Ends |
|---|---|---|---|
| `idle` | Nothing happening | Every 20 to 40 s (first at 12 s) a 1.2 s glance: eyes shift 0.02 to one side and the body turns up to 0.22 rad that way. No hops. | Stays |
| `think` | The assistant is searching its documents | Tilt `0.1 + 0.05·sin(1.2t)`, turn 0.28, nod −0.14, eyes up and aside `(0.012, 0.02)`, flat mouth. A dot of radius 0.12 orbits at `(1.45·cos 2.4t, 0.45 + 0.2·sin 2.4t, sin 2.4t)`. | Stays until the answer starts |
| `talk` | An answer is streaming in | For the first 1.5 s the mouth steps through `o, open, smile, open, o, smile` at 7 shapes a second, with a small nod `0.04 + 0.03·sin(9t)` and squash `+0.018·abs(sin 9t)`. After that: smile, nod 0.03, still. | Return to `idle` when the stream ends |
| `none` | No grounded answer exists | 0 to 0.3: stretch to 1.06, flat mouth. 0.3 to 0.95: turn −0.3, eyes aside, tilt −0.06, frown. From 0.95: tilt 0.07, turn 0.12, smile. | Holds the last pose |
| `happy` | A call is booked or a message is sent | 0 to 0.12: squash to 0.82. 0.12 to 0.62: hop to 0.55 with a quarter twist (0.785 rad at the peak), happy eyes. 0.62 to 0.74: landing squash 0.86. Happy eyes until 1.6. Open mouth until 1.6. | Back to `idle` at 1.8 |
| `boop` | The visitor clicks the character in the chat | 0 to 0.1: squash to 0.84. Then a decaying wiggle `0.08·sin(15t)·e^(−4t)`. Happy eyes until 0.7. | Back to `idle` at 0.9 |

### Changes to make while porting

- **Pointer-follow radius.** The prototype follows the pointer anywhere on its stage. In the chat, follow only while the pointer is within about 240px of the character.
- **Greeting is not a 3D state.** It belongs to the launcher and is done in CSS (section 7).

### Reduced motion

When the visitor has asked for reduced motion:
- Do not run the loop. On each state change, reset the springs, step the simulation silently to the hold time below, and draw one frame. `settle()` does this.
- Hold times: `idle` 0.5, `think` 1, `talk` 0.2, `none` 2, `happy` 1.
- No blink, no pointer-follow, no click reaction.

Two things to add, which the prototype does not have:
- Cross-fade between poses over 150 ms or less. The prototype switches instantly.
- Listen for the setting changing. The prototype reads `prefers-reduced-motion` once at load.

## 7. Launcher

The launcher is a still image moved by CSS. It needs no JavaScript library and no WebGL.

### Images

| File | Size on disk |
|---|---|
| `pip-white-open.webp`, `pip-white-blink.webp` | 2.3 KB, 1.8 KB |
| The same two as `.png` | 26 to 28 KB each |

All are 192 × 192px with a transparent background, which covers 64px at 3× density. One set works on both themes. Use the WebP files and keep the PNGs as masters. The `pip-sky-*` files in the same folder are left over from the colour comparison and are not used.

To re-export after a colour or shape change: open `pip-prototype.html` from disk, pick the colour, and run this in the browser console. This snippet has not been run; the files in `pip-assets/` were exported another way.

```js
for (const [cls, name] of [['eo', 'open'], ['eb', 'blink']]) {
  const a = document.createElement('a');
  a.href = document.querySelector('.lz .' + cls).src;
  a.download = 'pip-' + name + '.png';
  a.click();
}
```

### Markup

Port this structure. The launcher is a real button.

```html
<div class="note" role="status"><b>pip · assistant</b><span class="nt"></span><button class="x" aria-label="Dismiss greeting">×</button></div>
<button class="launch" aria-label="Open the chat about Ausaf's work"><span class="lz"><img class="eo" alt=""><img class="eb" alt=""></span></button>
```

### CSS

Copied from the prototype. `.corner` is the prototype's mock page corner; in production, put `play` and `open` on whatever element wraps the note and the launcher.

```css
.note{background:var(--s-panel);color:var(--s-ink);border:1px solid var(--s-rule);border-radius:4px;padding:8px 12px 10px;font-size:15px;line-height:1.45;max-width:250px}
.note b{display:block;font:500 11px/1.7 var(--mono);letter-spacing:.04em;color:var(--s-mute)}
.corner .note{position:absolute;right:92px;bottom:24px;padding-right:34px;opacity:0}
.note .x{position:absolute;top:0;right:0;width:34px;height:34px;border:0;background:none;color:var(--s-mute);font-size:18px;line-height:1;cursor:pointer}
.launch{position:absolute;right:16px;bottom:14px;width:64px;height:64px;padding:0;border:0;background:none;border-radius:50%;cursor:pointer}
.launch::before{content:"";position:absolute;left:8px;right:8px;bottom:0;height:10px;border-radius:50%;background:radial-gradient(closest-side,var(--s-shadow),transparent)}
.lz{position:absolute;inset:0;transform-origin:50% 94%}
.lz img{position:absolute;inset:0;width:64px;height:64px}
.lz .eb{opacity:0}
.launch.bl .eo{opacity:0}
.launch.bl .eb{opacity:1}
.corner.play .lz{animation:rise .5s cubic-bezier(.34,1.56,.64,1) both,wig .6s .5s ease-out both,breathe 4.5s 1.2s ease-in-out infinite}
.corner.play .launch::before{animation:nout .3s .25s reverse both}
.corner.play .note{animation:nin .25s .8s both,nout .3s 6.8s forwards}
.corner.play .note:hover,.corner.play .note:focus-within{animation-play-state:paused}
.corner.open .note{animation:none;opacity:1}
@keyframes rise{from{translate:0 130%}to{translate:0 0}}
@keyframes wig{0%,100%{rotate:0deg}25%{rotate:7deg}50%{rotate:-5deg}75%{rotate:3deg}}
@keyframes breathe{50%{scale:1 1.015}}
@keyframes nin{from{opacity:0;translate:6px 0}to{opacity:1;translate:0 0}}
@keyframes nout{to{opacity:0}}
@media(prefers-reduced-motion:reduce){.corner.play .lz,.corner.play .launch::before{animation:none}.corner.play .note{animation:none;opacity:1}}
```

Contact shadow colour (`--s-shadow`): `rgba(29,28,26,.3)` on paper, `rgba(0,0,0,.7)` on dark. The other `--s-*` variables are the site's panel, ink, rule and muted colours.

Changes for production:
- Use `position: fixed` in place of `absolute`, and the placement rules below.
- The 64px size is hard-coded in two rules, `.launch` and `.lz img`. Override both for the 56px phone size.

### Rest state

The prototype has `play` set from the moment the page loads. Production starts the greeting later, so the state before and after it has to be defined. Adding `play` to a launcher that is already sitting in place would make it vanish and rise again.

| Situation | Launcher | Note |
|---|---|---|
| First page of a visit, before the trigger | Held below the bottom edge | Has the `hidden` attribute |
| At the trigger | Add `play`: it rises, wiggles, then breathes | Remove `hidden`, set its text |
| Later pages in the visit, or after dismissal | In place from the start. It breathes and blinks but does not rise | Has the `hidden` attribute |

The note must carry the `hidden` attribute whenever it is not showing. Opacity 0 alone leaves its dismiss button focusable.

These rules are new for production and are not in the prototype. `wait` and `rest` go on the same wrapper as `play`.

```css
/* new for production, not in the prototype */
.wait .lz{translate:0 130%}
.wait .launch::before{opacity:0}
.rest .lz{animation:breathe 4.5s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.rest .lz{animation:none}}
```

### What the CSS does

| Time | What happens |
|---|---|
| 0 to 0.5 s | The launcher rises from below the bottom edge and overshoots slightly |
| 0.5 to 1.1 s | One wiggle |
| 0.8 s | The note fades in beside it |
| from 1.2 s | Breathing, 1.5% vertical scale every 4.5 s |
| 6.8 to 7.1 s | The note fades out, then is hidden so its dismiss button cannot be focused |

- The note pauses its timer while hovered or focused.
- Blink: every 3 to 7 s at random, add the class `bl` to the launcher for 130 ms. That swaps the two images.
- Under reduced motion nothing moves and the note is simply visible.

### Greeting rules to build

The prototype plays the greeting on load and on a Replay button. Production needs these rules:

- **Once per visit.** Record it in `sessionStorage` and do not greet again in the same visit.
- **Trigger.** Start it after 2 s without input once the page has loaded, or when the first scroll stops, whichever comes first. Never during first paint.
- **Dismissal.** One click on ×, or the Esc key, hides the note for the rest of the visit. Record that in `sessionStorage` too.
- **Screen readers.** Put the greeting text into the `role="status"` element at the moment it appears. In the prototype the text is already in the DOM, so it may never be announced.
- **Copy.** "Hi, I'm Pip. Ask me what Ausaf has built."

### Placement rules to build

Superseded on 2026-12-07 by the "hero companion" placement (see `docs/PLAN.md`). The corner launcher and greeting note below are no longer built.

- Pip stands in a card in the hero: the right column at 60rem and wider, under the intro text on narrower screens. The card holds the greeting, an ask box and three suggestion chips.
- When the card scrolls out of view, an "Ask Pip" pill docks at the top right of the page column, plus the device safe-area insets.
- The chat opens as a full-height panel on the right, 420px wide, and full screen under 600px.
- Keep a visible focus ring: 2px in the site's accent colour, offset 2px.
- Hide it when printing.

### Note style

A margin note, not a chat bubble: the site's panel colour, a 1px rule border, 4px corners, the site's serif at 15px, and a small monospace label above the text. Maximum width 250px. See `.note` in the prototype.

## 8. Loading and fallback

Measured for three.js 0.160.0 (`three.min.js`): 670 KB raw, 167 KB gzipped, 135 KB with Brotli. That is far heavier than the rest of the site, so it must not load with the page.

- **With the page:** launcher markup, CSS, the greeting logic and two WebP stills. No three.js.
- **On intent:** start loading three.js and the character code on the first `pointerenter`, `focus` or `touchstart` on the launcher, or when the chat opens. Whichever comes first.
- **Until it is ready:** show the still in the chat where the live character will be. Swap to the canvas after its first frame has drawn.
- **If WebGL is missing or anything fails:** keep the still. In the prototype, `new THREE.WebGLRenderer` throws when WebGL is unavailable and nothing catches it. Wrap the setup in `try`/`catch`.
- **Rendering:** run the loop only while the chat is open, the canvas is on screen and the tab is visible. The prototype draws every frame while its stage is on screen.
- **Clean up:** when the chat closes, stop the loop. Dispose of geometries, materials, textures and the renderer if the chat is torn down.

A suggested split, not a requirement:

| Module | Loads | Contains |
|---|---|---|
| Launcher | With the page | Markup, CSS, greeting rules, blink timer |
| Character | On intent | three.js and the port of the prototype's script |

A suggested interface for the character module: `createPip(canvas, { color, theme })` returning `setState(name)`, `setTheme(theme)` and `dispose()`.

## 9. Chat and state wiring

The chat itself is outside this document. What the character needs from it:

- Clicking the launcher opens the chat. On phones the chat is full screen.
- The backend sets the state. The event names are **to be defined** with whoever owns the backend. The table in section 6 gives the condition for each state in the brief's words.
- **State is never shown by motion alone.** The chat panel says it in text too.

| State | Text shown in the chat |
|---|---|
| `think` | Checking my notes… |
| `talk` | The streamed answer itself |
| `none` | That's not in my notes. Want to book a call with Ausaf? |
| `happy` | Booked! Ausaf will see you then. |

## 10. Acceptance checklist

### Look
- [ ] The launcher matches the stills in section 1 on both the paper and dark themes.
- [ ] The live character matches the prototype's Revised cut side by side, in White.
- [ ] The launcher is still readable on the paper background at 64px.
- [ ] All five mouths and the happy eyes are visible.
- [ ] The blink closes the whole eye, with no highlight left floating.

### Motion
- [ ] Every state runs at the same speed on a 60 Hz and a 120 Hz screen.
- [ ] `talk` settles after 1.5 s and returns to `idle` when the stream ends.
- [ ] `none` ends on the helpful pose, not a sad one.
- [ ] `idle` never hops.

### Launcher
- [ ] The greeting plays once per visit and not during first paint.
- [ ] × and Esc dismiss the note for the rest of the visit.
- [ ] The note waits while hovered or focused.
- [ ] The launcher never covers page content at any width.
- [ ] The launcher is reachable by keyboard, has a visible focus ring and a spoken label.
- [ ] A screen reader announces the greeting.

### Loading
- [ ] No three.js request until the visitor shows intent.
- [ ] With WebGL turned off, the still shows and the chat still works.
- [ ] Nothing renders while the chat is closed or the tab is hidden.

### Reduced motion
- [ ] Each state shows one still pose, with a cross-fade of 150 ms or less.
- [ ] The launcher does not rise, wiggle, breathe or blink.
- [ ] Turning the setting on or off while the page is open takes effect.

### Never run on the prototype, so check these first
- [ ] The published page at the claude.ai link. Only a local copy was checked.
- [ ] Reduced motion.
- [ ] The stop-motion toggle. It is being dropped, so this only matters if it comes back.
- [ ] Esc to dismiss, and hover-to-pause on the note.
- [ ] The desktop layout at full size.
- [ ] How the motion feels in real time. Stills taken at set times landed in the right phase of each animation, but nobody has judged the feel.
