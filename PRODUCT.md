# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React 19 + TypeScript + Tailwind CSS v4, chosen because the user asked for their Liquid Glass UI library (bilalgursen/liquid-glass), which needs React 19 and Tailwind v4. Static build, deployed on Vercel from a public GitHub repo (furqan4545/velodive-website), served at velodive.com (domain registered and DNS-hosted on Cloudflare).

## Users

Mac owners who want their computer to do things when they say them: people who would rather say "reply to this email saying I'm in" than click through it, people who care that their voice and screen stay on their own Mac, and tinkerers who follow open-source AI tools. They arrive from Instagram reels, GitHub and search, on a Mac or a phone.

## Product Purpose

VeloDive is a free, open-source (MIT) macOS app. You hold fn + Control, say what you want, let go, and a voice AI agent sees the screen and uses the Mac for you: it clicks, types, scrolls, draws, finds and reads files, runs safe terminal commands, then says what it did. The website explains it in seconds, lets visitors feel it working through live demos, and sends them to get it.

## Positioning

One native Swift app you talk to, not a framework or a research demo. Runs fully on the Mac with local open models by default (Muse Glimmer 1.5 in llama.cpp), works in the background without taking your pointer, talks back with its own voice, asks when it is unsure instead of guessing, and runs on macOS 10.15+ on Apple silicon and Intel.

## Operating Context

Talk key fn + ⌃ (hold), ⌃⌥K to type a command, ⌃⌥H hands-free, Esc Esc to stop. A small glass pill (the bar) shows listening, planning, working, done. Setup is a glass window, one step per screen: brain, permissions, hearing, only-my-voice (optional), speaking, try it. Settings is a glass window with a sidebar of 8 pages.

## Capabilities and Constraints

- Download: since 22 Dec 2026 the main action downloads the signed, notarized DMG from https://github.com/furqan4545/VeloDive/releases/latest/download/VeloDive.dmg (always the newest release). The version and size come from GitHub's release API (the appcast.json feed can't be read cross-site from a browser). Building from source stays as a developer option.
- Facts on record (README): speech to text ~40 ms for a 5 s sentence on an M5 Pro; "On it" in 0.1 s; understanding 13–20 s; each AI step 20–40 s with Muse Glimmer 1.5; Parakeet Small 90 MB; Kokoro voice 290 MB; Muse Glimmer 19.2 GB; macOS 10.15+; Apple silicon (32 GB+ for the local brain) and Intel.
- Online brains are optional: ChatGPT plan sign-in, OpenAI, Claude, OpenRouter or DeepSeek keys. Never the default.
- No pricing: the app is free.

## Brand Commitments

- Name: VeloDive (one word, capital V and D).
- Mark: a V of two sharp blades, the left one longer, filled with the winter sky gradient #72B5EC → #BDB6D3, on snow white (scripts/make_icon.swift in the app repo).
- Palette (user's own): sky #72B5EC, ice #94C2DE, snow #FBF9FB, frost #F7F6F3, dusk #BDB6D3. The app's windows are see-through glass in this winter palette; the user rejected default grey window colours and dark/amber looks.
- The user asked for their Liquid Glass UI library on the site, Apple's design language, and the feel of heyclicky.com, tangerineformac.com and yummyorange.com (their own site): highly interactive, animated, nothing static.
- Voice: plain everyday words, no jargon (user's standing rule).

## Evidence on Hand

- Real GIFs and screenshots of the app: sayso/docs/media (hud.gif, onboarding.gif, settings.gif, onboarding-*.png, settings-*.png, hud-*.png, command-panel.png).
- Comparison facts vs Freefall, cua, UI-TARS desktop, Agent S, Self-Operating Computer, Open Interface, macOS-use (README, as of 21 Dec 2026).
- No testimonials, user counts, reviews, press or customer logos exist. Do not invent any.

## Product Principles

- Show it working: every claim is demonstrated by the real interface doing a real request.
- Private by default: voice and screen stay on the Mac unless the person picks an online model.
- It asks instead of guessing, and it can always be stopped.
- Plain words over technical ones.

## Accessibility & Inclusion

Keyboard reachable, visible focus, reduced motion respected (demos rest on a readable still state), WCAG AA contrast for text.
