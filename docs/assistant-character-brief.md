# Portfolio assistant character: design brief

Status: reviewed and superseded (2026-12-03). Owner: Ausaf. The review's outcome is the implementation spec in [pip/pip-mascot-spec.md](pip/pip-mascot-spec.md), with the reference build in [pip/pip-prototype.html](pip/pip-prototype.html). Where this brief and the spec disagree, the spec wins. In particular: the colour is White (`#F3F0EA`), and the final version is the procedural mesh from the prototype, not a glTF, Spline or Rive model.

## What it is

ausafkhan.com will have a chat assistant that answers questions about Ausaf's work for hiring managers, recruiters, founders and freelance clients. Every answer is grounded in an approved set of documents about him. This character is the face of that assistant: it greets visitors, shows what the assistant is doing, and is how people open the chat.

The site itself is quiet and editorial (an "engineer's logbook": serif for reading, monospace for labels, warm paper background, one rust accent, light and dark modes). The character is the one playful element on the page.

## Decided so far

| Topic | Decision |
|---|---|
| Form | A soft 3D character, not a flat icon or a chat bubble |
| Shape | Drop: round body with a soft tip on top |
| Material | Clay: matte, hand-made, with faint lumps, a few thumb dents and fine grain |
| Eyes | Glossy black beads, pressed slightly into the clay, two highlights each |
| Face | Small smile, light blush on the cheeks |
| Arms, legs, accessories | None. All expression comes from the body and face |

## Still open

- **Colour.** Candidates: Sky blue, Peach, Butter, Lilac, Mint, chalk white, or the site's rust. It has to work on both the paper background (#F5F3EE) and the dark one (#151513).
- **Name.** "Pip" is a placeholder.
- **Voice.** Friendly and brief. Lines are short and scripted for greetings. Answers come from the assistant.

## States and gestures

Each state is triggered by an event from the assistant's backend.

| State | When | Gesture |
|---|---|---|
| Greeting | A visitor arrives (once per visit) | Drops in, lands with a squash, wiggles hello with happy eyes, small hop |
| Idle | Nothing happening | Breathes, glances around every few seconds, occasional hop, follows the pointer |
| Thinking | The assistant is searching its documents | Tilts, looks up, sways, a small dot orbits |
| Talking | An answer is streaming in | Nods and squashes in rhythm, mouth opens and closes |
| Not in my notes | No grounded answer exists | Shrugs (lifts, glances aside), then deflates with a small frown, and offers a call with Ausaf |
| Happy | A call is booked or a message is sent | Spinning jump |
| Boop | The visitor clicks it | Squish, squint, giggle wiggle |

## Placement and behaviour

- Lives in a card in the hero, with an "Ask Pip" pill at the top once the hero scrolls away (decided 2026-12-07). It never covers the work on the page.
- Greets once per visit with one short line. One click dismisses it, and it stays dismissed for that visit.
- Clicking it opens the chat. On phones the chat is full screen.
- Respects reduced-motion settings with a still pose and no bouncing.
- State is never shown by motion alone: the chat panel also shows it in text.

## Technical constraints

- Rendered in the browser. The current prototype uses Three.js with procedural clay. The final version should be a proper model, delivered as glTF (or a Spline or Rive file), that loads only after the page has rendered.
- Must look right at launcher size (about 64 to 96 px) as well as larger in the open chat. Fine clay detail will not read at the small size.
- Keep the download small: the site is otherwise very light.

## What we would like from the review

1. Does the character fit the site, or does it clash with the editorial style? What would tie them together?
2. Shape and proportions: tip, body width, where the face sits, eye size and spacing.
3. Colour: which candidate, or another, against both backgrounds and next to the rust accent.
4. Clay finish: how much hand-made detail, and what should change at small sizes.
5. Gestures: timing, exaggeration, and whether the greeting (about 3 seconds) is too long.
6. What it should look like as a simplified small version, or a still image, for the launcher.
7. Anything that makes it feel generic, or too close to existing AI mascots.

## Design notes so far (from the prototype rounds)

- The drop silhouette reads clearly at a glance. Its tip can read as water or flame, and a slight lean might add personality.
- Wider-set eyes placed lower on the body read as cuter. Larger eyes read as younger.
- A rust character could compete with the site's rust links. A contrasting colour such as Sky stands apart, but loses the brand tie.
- Plain glossy finishes (vinyl, gummy) looked like toys. Clay feels hand-made and personal, which suits a portfolio.
- OpenAI's "dots" were an inspiration for the overall direction (simple, soft, coloured, characterful). The character must stay clearly original: its own shape, finish and behaviour.

## Prototype

A live prototype with every state, the colour candidates, a light/dark switch and a handmade-detail slider is shared alongside this brief.
