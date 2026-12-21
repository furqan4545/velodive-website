---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface brief: velodive.com home page

Scope: the one-page marketing site for VeloDive, the free open-source voice agent for macOS. Visitor mode: Persuade.
Audience and job: Mac owners arriving from Instagram reels, GitHub and search; they must understand in seconds that they can talk to their Mac and it does the work on their own machine, then go get it.
Action: "Get VeloDive on GitHub" (no packaged download yet; user decision 21 Dec 2026).
Proof on hand: the app's real GIF recordings and screenshots (docs/media), its real Caramel-2 voice lines (rendered from the app's voice server), README facts. No testimonials, counts or press exist.
Constraints: the user's palette (sky #72B5EC, ice #94C2DE, snow #FBF9FB, frost #F7F6F3, dusk #BDB6D3), the user's Liquid Glass UI kit installed verbatim, Apple design language, inspiration heyclicky.com / tangerineformac.com / yummyorange.com, highly interactive, plain words.

## Direction contract

THESIS: The page is a Mac desktop under VeloDive's winter sky, and the visitor makes it work by talking: hold Control (or press and hold the bar) and VeloDive acts on mock Safari, Mail, Finder and a whiteboard with its glowing cursor. It refuses the category default of a headline over a screenshot and a row of feature cards; every section is a working demo of one behaviour.

OWN-WORLD: Snow ground, a drifting winter-sky (sky → ice → dusk) WebGL wallpaper in the hero, sky bands later; deep navy ink for text; the two-blade V mark; Mona Sans wide display over the Mac's system text; light macOS windows with traffic lights; VeloDive's glass bar (liquid glass kit) as the one recurring object; key caps that press when the visitor presses the real keys.

STORY: Understand (talk, it does it) → believe (it sees the screen, works in the background, asks before risky steps and when unsure, talks back in its own voice, runs on your Mac, sets up in minutes, compares well) → act (Get VeloDive on GitHub; copy the three build commands).

FIRST VIEWPORT: Menu-bar nav (clear over the sky, live clock, VeloDive glyph that lights while listening, Get VeloDive button). Left: h1 "Talk to your Mac. It does the work.", one line with fn + ⌃ key caps, two buttons, one fact line, then "Try saying" with four request buttons, a Sound switch and Pause. Right (680 px): three cascaded macOS windows plus desktop PDFs, the AI cursor, and the glass VeloDive bar at the bottom right; the demo plays itself on arrival and hands over on the first touch.

FORM: Pinned whole by the user's brief, no roll. seed: none (pinned) — "here is the inspiration we need to copy … use my own brand theme and liquid glass library for design, also use apple design and taste-skill … use beautiful animations, gifs and interactions, no static stuff, website should be highly interactive."

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Signature interaction: hold-to-talk on the hero (real Control key or press-and-hold), Esc twice stops, Confirm/Cancel answers the bar's question. Motion grammar: springs with no bounce (0.3–0.5 s), ease-out cubic-bezier(0.23,1,0.32,1) for UI, press scale 0.97, hover only on fine pointers, reduced motion rests every demo on a readable still.
Build path: code-led (no comp round; image generation not used).
