---
title: "Freefall vs VeloDive: which free Skydive alternative fits?"
seoTitle: "Freefall, the Skydive alternative, vs VeloDive"
description: "Freefall is a free Skydive alternative with more AI choices and early Windows and Linux versions. VeloDive is a signed Mac app that checks each step."
slug: freefall-vs-velodive
keyword: "freefall skydive"
group: alternatives
date: 2026-12-24
updated: 2026-12-24
card: "What Freefall does better, what people report about 0.3.0, and where VeloDive differs."
takeaways:
  - "Freefall is a free, open source Skydive alternative by Walid Boulanouar. It is not made by OpenAI. The newest release is 0.3.0, from 17 December 2026."
  - "Freefall offers more: early Windows and Linux versions, more AI choices, a mode that only shows you where to click, and a much bigger community."
  - "People report tasks that stop part-way in 0.3.0 and background scrolling that does nothing. Some fixes are already done and wait for the next release."
  - "VeloDive is one signed Mac app, runs on Intel and older Macs, and reads the screen again after each step. It is newer, Mac only, and slow on long jobs with a local AI."
related: [velodive-vs-openai-skydive, is-openai-skydive-open-source, local-ai-computer-use-mac]
faq:
  - q: "When did Freefall come out?"
    a: "Its code went up on GitHub on 15 December 2026, the day after OpenAI announced Skydive. [Version 0.3.0](https://github.com/walidboulanouar/freefall/releases) followed on 17 December and was still the newest release on 24 December."
  - q: "Is Freefall safe to use?"
    a: "Its code is open, and it asks before sending, deleting or paying. Two cautions: it is not signed with an Apple Developer ID yet, and your screen goes to whichever online AI you pick. Choose a local AI to keep the screen on your Mac."
  - q: "Does Freefall work on Windows?"
    a: "Yes, as a preview. Its [README](https://github.com/walidboulanouar/freefall) says the Windows and Linux versions still need more testing on real machines. VeloDive has neither."
  - q: "Do I need to pay for Freefall?"
    a: "The app is free. You pay the AI company for what you use, unless you run a local AI or sign in with a ChatGPT plan you already have."
sources:
  - title: "Freefall README"
    publisher: "Freefall on GitHub"
    url: "https://github.com/walidboulanouar/freefall"
  - title: "Freefall 0.3.0 release"
    publisher: "Freefall on GitHub"
    url: "https://github.com/walidboulanouar/freefall/releases/tag/v0.3.0"
  - title: "Freefall benchmarks"
    publisher: "Freefall on GitHub"
    url: "https://github.com/walidboulanouar/freefall/blob/main/BENCHMARKS.md"
  - title: "Freefall issues 214, 1720, 1995, 2629 and 2673"
    publisher: "Freefall on GitHub"
    url: "https://github.com/walidboulanouar/freefall/issues"
  - title: "How Freefall works, and what we took from it"
    publisher: "VeloDive on GitHub"
    url: "https://github.com/furqan4545/VeloDive/blob/main/docs/FREEFALL-STUDY.md"
---
Freefall is the free Skydive alternative to pick for the widest choice of AI models, a bigger community, or early Windows and Linux versions. Pick VeloDive if you want a signed Mac app that checks its own work, or if your Mac has an Intel chip. Both are open source.

VeloDive is ours, and it began as a study of Freefall. So we link every problem we name, and we say what Freefall does better.

## What is Freefall, and is it the same as Skydive?

No. Skydive is OpenAI's paid feature inside ChatGPT. [Freefall](https://github.com/walidboulanouar/freefall) is a separate project by Walid Boulanouar, free under the MIT licence. You hold Control + Space, say what you want, and it clicks and types using the AI you chose. It is one of several [Skydive alternatives you can use for free](/blog/openai-skydive-alternatives), with 41,351 GitHub stars on 24 December 2026.

If you are still sorting out the names, we explain [which GitHub projects people mean by "Skydive"](/blog/is-openai-skydive-open-source).

## How do Freefall and VeloDive compare?

Both are free, open source and driven by voice, and both can work in the background while you use your mouse. Freefall gives you more choice: more systems, AI models and modes. VeloDive gives you less to set up: one signed app that downloads its own local AI. This table is as of 24 December 2026.

| | Freefall 0.3.0 | VeloDive 1.0.17 |
|---|---|---|
| Price | Free, MIT licence | Free, MIT licence |
| Mac | [macOS 14 or later, Apple silicon](https://github.com/walidboulanouar/freefall) | macOS 10.15 or later, Apple silicon and Intel |
| Windows and Linux | Early versions | None |
| First open | You approve it in System Settings, as it is not signed with an Apple Developer ID | Opens normally: signed and notarized by Apple |
| Online AI | OpenAI, Claude, Gemini, OpenRouter, DeepSeek or a ChatGPT plan | The same, except a Gemini key |
| Local AI | You set up Ollama, LM Studio or similar | Downloads its own, or uses Ollama, LM Studio or Jan |
| Hands-free | Live mode, with an online AI | Yes, with speech turned into text on the Mac |
| Built as | A Mac app plus a separate Python "brain" | One Mac app |

::art two-pointers

## What does Freefall do better than VeloDive?

Quite a lot. Freefall runs on more systems, connects to more AI models, and has far more people testing and fixing it. It also has modes we do not: one that shows you where to click without touching anything, and a practice run that shows its plan and clicks nothing.

- **Windows and Linux.** Both are previews, but they exist. More options are in [Skydive on Windows, and what else works there](/blog/chatgpt-skydive-windows).
- **Live conversation, as a preview.** You can talk over it while it works, using Google's live voice model.
- **One-app privacy.** Private mode sends only the app you pick and blacks out the rest of the screen.
- **Works with other AI tools.** Claude Code, Codex and Cursor can use Freefall to control the screen.
- **Published tests.** On small test jobs, [two online models finished 26 of 30 runs each](https://github.com/walidboulanouar/freefall/blob/main/BENCHMARKS.md), typically in under 4 seconds. Our local AI takes 20 to 40 seconds for a single step.

## What problems do people report with Freefall?

Two stand out: tasks that stop part-way, and steps marked as done when nothing happened. Most of these rest on one person's report, so your Mac may behave. All are on Freefall's own pages, checked on 24 December 2026. The project changes daily, and some may be fixed by the time you read this.

| What happened | Reported | On 24 December |
|---|---|---|
| [Tasks stop part-way and the app loses touch with its "brain"](https://github.com/walidboulanouar/freefall/issues/1995) | 17 December, 0.3.0 | Open |
| [Typing in the background marked done, but the page was empty](https://github.com/walidboulanouar/freefall/issues/214) | 15 December, 0.1.0; a restart cured it | Open |
| [Background scrolling moves nothing in Safari, Chrome or TextEdit](https://github.com/walidboulanouar/freefall/issues/2673) | 21 December, code newer than 0.3.0 | Open |
| [Two on-device speech models fail to download](https://github.com/walidboulanouar/freefall/issues/1720) | 17 December, 0.3.0 | Fixed for the next release; the Whisper models work now |
| [One AI model deleted a test report without asking](https://github.com/walidboulanouar/freefall/blob/main/BENCHMARKS.md) | 15 December, Freefall's own test | The other two models passed every safety check |

GitHub shows [2,487 open items](https://github.com/walidboulanouar/freefall) for Freefall, which sounds alarming. Only 423 are issues; the other 2,064 are changes people have offered. A popular project collects both. VeloDive has none open, which proves little, because far fewer people have tried it.

**What we tested ourselves:** on 18 December 2026, version 0.3.0 built without trouble on our M5 Pro, its quick tests passed 599 out of 599, and its practice run worked. We have not raced the two apps on real jobs. The full notes are in [our Freefall study](https://github.com/furqan4545/VeloDive/blob/main/docs/FREEFALL-STUDY.md).

## What does VeloDive do differently?

VeloDive is one Mac app with nothing separate to lose touch with. After each step it [looks at the screen again](/#how) to see what really happened. Fixed rules, not an AI's opinion, decide when it must ask you first. When it is unsure which file you mean, it asks.

::clip asks-back

Now the weak side. With a local AI, long jobs are slow. The local AI that sees the screen needs Apple silicon, macOS 14 or later and 32 GB of memory. Here is [what each size of Mac can run](/blog/local-ai-computer-use-mac). There is no Windows or Linux version, and the first public release was only in December 2026.

We also owe Freefall credit. Running each command the moment the AI writes it, and pressing buttons by number instead of guessing where they are, are ideas we kept from it.

## Where do you download the real Freefall?

Use only [its GitHub releases page](https://github.com/walidboulanouar/freefall/releases) or freefall.run, both named in its own README. In December a [look-alike GitHub page](https://github.com/walidboulanouar/freefall/issues/2629) offered a Windows file that was not Freefall and was reported as malware. That page is gone, but others could appear.

On a Mac, the first open is blocked. Open System Settings > Privacy & Security and click Open Anyway. Once is enough.

## Which one should you pick?

Start with your computer, then your files. On Windows or Linux, VeloDive is not an option. On an Intel Mac, or one older than macOS 14, Freefall is not. On a recent Mac both run and both are free, so try the same small job in each.

| Your situation | Our pick |
|---|---|
| Windows or Linux | Freefall, as a preview |
| Intel Mac, or macOS 10.15 to 13 | VeloDive, with an online AI for whole jobs |
| You want Gemini, or a live conversation | Freefall |
| You want a local AI without setting up a server | VeloDive |
| You want another AI tool to control your screen | Freefall |
| You want long jobs done fastest and can pay | Skydive: see [where it beats VeloDive](/blog/velodive-vs-openai-skydive) |
