---
title: "Local AI computer use on a Mac: what works, what you need"
seoTitle: "Local AI computer use on a Mac: which Mac you need"
description: "Local AI computer use on a Mac works today with nothing sent to the cloud. Short commands need 16 GB of memory, real jobs need 32 GB, and those are slow."
slug: local-ai-computer-use-mac
keyword: "local ai computer use mac"
group: mac
date: 2026-12-24
updated: 2026-12-24
card: "Which Mac you need, which apps run fully on it, and how long real jobs take."
takeaways:
  - "An AI on your own Mac can see the screen and work your apps. For real jobs, plan on Apple silicon, macOS 14 or later and 32 GB of memory."
  - "With 16 GB, expect short commands only. VeloDive's small model, Kinglet, is about 4.3 GB and cannot see the screen."
  - "It is slower than the cloud: on our M5 Pro with 48 GB, answering a question from a lease took 40 seconds and sorting 18 files took 1 minute 37 seconds."
  - "Private means every part is local: the speech, the AI, the safety check and the voice. Turning off Wi-Fi is a good first test."
related: [control-mac-with-voice, best-ai-agents-for-mac, organize-files-on-mac-with-ai]
faq:
  - q: "Can ChatGPT Skydive run locally on a Mac?"
    a: "No. Skydive runs on OpenAI's servers and has no local mode. You need a different app if you want the AI on your own computer."
  - q: "Can I use Ollama for computer use on a Mac?"
    a: "Yes. VeloDive, Freefall and Opensky can all connect to Ollama. Choose a model that accepts pictures, such as [Muse Glimmer](https://ollama.com/library/muse-glimmer), or it cannot see your screen."
  - q: "Does local AI computer use work on an Intel Mac?"
    a: "Not in a useful way. VeloDive runs on Intel Macs, but its own local AI needs Apple silicon. On Intel you can use its fixed commands and file search, or connect an online AI."
  - q: "Is a local AI free to use?"
    a: "VeloDive, Opensky and Freefall are free, and a local AI has no fee per use. You pay in memory, disk space and waiting time."
sources:
  - title: "Muse Glimmer"
    publisher: "Ollama"
    url: "https://ollama.com/library/muse-glimmer"
  - title: "Run Opensky locally"
    publisher: "Opensky on GitHub"
    url: "https://github.com/saadkamal/opensky/blob/main/docs/local.md"
  - title: "Freefall README"
    publisher: "Freefall on GitHub"
    url: "https://github.com/walidboulanouar/freefall"
  - title: "Local AI can still send screenshots to OpenAI (issue 1220, fixed)"
    publisher: "Freefall on GitHub"
    url: "https://github.com/walidboulanouar/freefall/issues/1220"
  - title: "Perplexity Computer now runs fully local on Mac"
    publisher: "Perplexity"
    url: "https://perplexity.ai/hub/blog/perplexity-computer-now-runs-fully-local-on-mac"
  - title: "Turn Voice Control on or off on Mac"
    publisher: "Apple Support"
    url: "https://support.apple.com/guide/mac-help/turn-voice-control-on-or-off-mchl63d14732/27/mac/27"
  - title: "Meet Skydive"
    publisher: "OpenAI"
    url: "https://openai.com/index/meet-skydive/"
  - title: "Let Claude use your computer from the CLI"
    publisher: "Anthropic"
    url: "https://code.claude.com/docs/en/computer-use"
---
Yes, local AI computer use on a Mac works today. An AI on your own machine can see the screen, click, type and handle files, with nothing sent to the cloud. For real jobs you need Apple silicon (M1 or later), macOS 14 or later and 32 GB of memory, and you need some patience: each step takes 20 to 40 seconds on our M5 Pro with 48 GB.

## What Mac do you need for local AI computer use?

For an AI that sees your screen and does whole jobs, plan on an Apple silicon Mac with 32 GB of memory. With 16 GB you get short commands, such as opening apps and tabs. With 48 GB you can keep a fast small model and a capable big one loaded together. These figures are for VeloDive, which is ours. Its local AI needs Apple silicon and macOS 14 or later at every size.

| Memory | What runs on the Mac | What you can expect |
|---|---|---|
| 8 GB | No AI model of ours | Fixed commands ("scroll down") and finding files by name, which need no AI |
| 16 or 24 GB | Kinglet, about 4.3 GB to download | Short commands in your own words. It cannot see the screen |
| 32 GB | Muse Glimmer 1.5, 19.3 GB to download | Whole jobs. It sees the screen, at 20 to 40 seconds a step |
| 48 GB | Both together | Short commands in 0.3 to 1.7 seconds, and whole jobs |

The times come from our M5 Pro with 48 GB. Expect longer waits on an older chip.

Why so much memory? The whole model has to sit in memory while your apps run. Muse Glimmer takes about 20 GB, so a 32 GB Mac has roughly 12 GB left for macOS and everything you have open. Close heavy apps first.

To check yours, choose Apple menu > About This Mac and read the chip and memory lines.

> **Good to know:** Memory is not storage. A Mac with 512 GB of storage can still have only 16 GB of memory.

## Which apps can use your Mac with no cloud at all?

Several free apps can, among them VeloDive, Opensky and Freefall. Perplexity Computer can too, with a paid plan. Apple's Voice Control also works on the Mac itself, but it follows fixed commands and does not plan a job. This is how they stood on 24 December 2026.

| App | The AI on your Mac | Good for |
|---|---|---|
| VeloDive (ours) | Muse Glimmer or Kinglet, downloaded by the app | Whole jobs by voice, on a 32 GB Mac |
| [Opensky](https://github.com/saadkamal/opensky/blob/main/docs/local.md) | One small model that sees the screen, 1.9 GB | Scrolling, finding a button, explaining what is on screen |
| [Freefall](https://github.com/walidboulanouar/freefall#what-leaves-your-computer) | Any model you run in Ollama or LM Studio | People who already run local models |
| [Perplexity Computer](https://perplexity.ai/hub/blog/perplexity-computer-now-runs-fully-local-on-mac) | Its own choice of models; 36 GB or more recommended | Work across files, Notes, Mail and Numbers, on a Pro, Max or Enterprise plan |
| [Apple Voice Control](https://support.apple.com/guide/mac-help/turn-voice-control-on-or-off-mchl63d14732/27/mac/27) | None needed, after one download | Clicking and typing by voice, one command at a time |

Two well-known names are missing. [Skydive sends live video of your desktop to OpenAI](https://openai.com/index/meet-skydive/), and [Claude's computer use needs a paid Claude plan](https://code.claude.com/docs/en/computer-use). Both are covered in [our guide to AI agents for the Mac](/blog/best-ai-agents-for-mac), and the free ones in [the Skydive alternatives list](/blog/openai-skydive-alternatives).

## What can a local AI do, and how long does it take?

It can find and read files, tidy folders, write an email up to the Send button, and work buttons in your apps. Short commands feel quick. Jobs with several steps take from 40 seconds to a couple of minutes. These are our own timings in VeloDive, on our M5 Pro with 48 GB.

| What we asked for | Time |
|---|---|
| Find and open an invoice PDF | 0.34 seconds |
| Short commands, such as "Open the calculator" | 0.3 to 1.7 seconds |
| "What does my lease say about leaving early?" | 40 seconds |
| Write an email and stop at Send | 1 minute 6 seconds |
| "Clean up this folder" | 1 minute 37 seconds for 18 files |

Private papers are the best reason to accept the wait. Here the AI reads a lease and answers from it, and the lease stays on the Mac.

::clip lease-answer

For tidying in particular, start with [the safe ways to let AI sort your files](/blog/organize-files-on-mac-with-ai). Apple's free tools are enough for some of it.

## Is a local AI really private?

Only if every part is local. A computer-use app has up to four: turning speech into text, the AI that reads the screen, the safety check, and the voice that answers. One online part is enough to send your words or a picture of your screen to a company.

::art where-it-goes

This has gone wrong before. In an early Freefall version, choosing a local model [could still send screenshots to OpenAI](https://github.com/walidboulanouar/freefall/issues/1220) through its safety check. Its maker confirmed the problem and fixed it in version 0.3.0. For the rest of the app, see [Freefall's strengths and known problems](/blog/freefall-vs-velodive).

A quick test for any app:

1. Finish all its downloads.
2. Turn off Wi-Fi and unplug any network cable.
3. Ask about something on your screen: "What is this window about?" Then ask for one harmless click.
4. If both work, the AI is on your Mac.

The test does not show what an app sends once you are back online, so read its privacy page too.

In VeloDive, speech always becomes text on the Mac, and the safety check is a set of fixed rules, not a second AI. With a local model, [your screen and files stay on the Mac](/#private). It still goes online to check for updates and to open websites you ask for.

## How do you set up a local AI that uses your apps?

With VeloDive, you download one app, pick the model that fits your memory, and allow three permissions. You do not need Ollama or the Terminal. The slow part is the model: 19.3 GB for Muse Glimmer, so start it on a fast connection.

::shot onboarding-brain

1. Download VeloDive, open it and, at the AI step, choose the model for your memory from the table above.
2. Allow Microphone, Accessibility and Screen Recording when it asks.
3. Hold fn + Control, say "open Safari", and let go.
4. For the first real job, use copies of a few files, and leave Ask Before Risky Actions on.

::download

New to talking to your Mac? We compare [four ways to work it by voice](/blog/control-mac-with-voice), including Apple's own.

## When is an online AI the better choice?

Choose online if your Mac has less than 32 GB and you want more than short commands, or if you cannot wait. Skydive is far faster on long jobs, works on Windows, and saves you the 19.3 GB download. The trade is that your screen goes to a company.

You do not have to pick one for good. VeloDive can use your ChatGPT plan or an online AI key for everyday jobs, and the local model when the files are private. Try it that way before you spend money on a bigger Mac. For a straight comparison, read [VeloDive against Skydive](/blog/velodive-vs-openai-skydive).
