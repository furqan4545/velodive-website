/* Our own animated drawings: plain HTML and SVG, moved by CSS (src/blog/art.css). They play only while on
   screen, can be paused, and rest on their last frame for people who turn motion off. */

const V = `<svg viewBox="240 190 570 630" aria-hidden="true"><path fill="currentColor" d="M506 796C630.4 529.8 516.7 295 278 214C251.7 452.6 332.5 686.7 506 796Z"/><path fill="currentColor" d="M764 330C554.4 375.3 485.4 556.2 566 742C719.2 628 806 465.8 764 330Z"/></svg>`
const FOLDER = `<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M3 8a5 5 0 0 1 5-5h9.5c1.4 0 2.7.6 3.6 1.6L23.400 7H40a5 5 0 0 1 5 5v2H3z" fill="#5aa6e6"/><rect x="3" y="10" width="42" height="27" rx="5" fill="#8cc6f3"/></svg>`
const CURSOR = `<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M2 2v19l5-4.600 3.200 7.300 3.400-1.500-3.200-7.100H17z" fill="currentColor" stroke="#fff" stroke-width="1.800" stroke-linejoin="round"/></svg>`
const LAPTOP = (inner: string) =>
  `<div class="mac"><div class="mac-screen">${inner}</div><div class="mac-base"></div></div>`

export const ART: Record<string, { alt: string; caption: string; html: string }> = {
  'hold-talk': {
    alt: 'Someone holds fn and Control and says “Open my Downloads folder”. They let go, VeloDive says “On it”, and the Downloads folder opens.',
    caption: 'Hold fn + Control, say it, let go. A drawing of how VeloDive takes a request.',
    html: `<div class="ht-win"><div class="win-bar"><i></i><i></i><i></i><b>Downloads</b></div><div class="ht-files">${FOLDER}${FOLDER}${FOLDER}${FOLDER}</div></div>
<div class="ht-row"><div class="ht-keys"><kbd>fn</kbd><kbd>control</kbd></div>
<div class="ht-pill"><span class="ht-dot">${V}</span><span class="ht-lines"><span class="l1">Listening<em><i></i><i></i><i></i><i></i><i></i></em></span><span class="l2">“Open my Downloads folder”</span><span class="l3">On it</span><span class="l4">Opened Downloads</span></span></div></div>`,
  },
  'where-it-goes': {
    alt: 'Two pictures side by side. With an online AI, pictures of the screen travel from the Mac to a company’s servers and back. With an AI on the Mac, they go round inside the Mac and nothing leaves.',
    caption: 'Where your screen goes: to a company’s servers with an online AI, nowhere with an AI that runs on your Mac.',
    html: `<div class="wg wg-out"><p>Online AI</p><div class="wg-scene">${LAPTOP('<span class="wg-lines"></span>')}<div class="wg-wire"><i></i><i></i><i></i></div><div class="wg-cloud"><span></span><span></span><span></span></div></div><small>Goes to their servers</small></div>
<div class="wg wg-in"><p>AI on your Mac</p><div class="wg-scene">${LAPTOP(`<span class="wg-chip">${V}</span><span class="wg-orbit"><i></i></span>`)}</div><small>Stays on your Mac</small></div>`,
  },
  'two-pointers': {
    alt: 'A Mac screen with two windows. You keep typing a letter with your own pointer while VeloDive’s blue pointer moves files into a folder in the other window.',
    caption: 'Two pointers: yours stays with you while VeloDive works in another window.',
    html: `<div class="tp-win tp-a"><div class="win-bar"><i></i><i></i><i></i><b>Letter</b></div><div class="tp-text"><span></span><span></span><span></span><span class="typing"></span></div></div>
<div class="tp-win tp-b"><div class="win-bar"><i></i><i></i><i></i><b>Desk</b></div><div class="tp-files"><u class="f1"></u><u class="f2"></u><u class="f3"></u><div class="tp-folder">${FOLDER}</div></div></div>
<div class="tp-you">${CURSOR}<b>You</b></div><div class="tp-ai">${CURSOR}<b>VeloDive</b></div>`,
  },
  'listening-counts': {
    alt: 'A bar shows a weekly Skydive allowance. It goes down while you speak, while Skydive works, and also while it only listens and nobody says anything.',
    caption: 'The allowance goes down while Skydive works, and also while it only listens. A drawing, not to scale.',
    html: `<div class="lc-pill"><span class="lc-mic"><svg viewBox="0 0 18 22" aria-hidden="true"><rect x="5.500" y="1" width="7" height="12.500" rx="3.500" fill="currentColor"/><path d="M2 10.500a7 7 0 0 0 14 0M9 17.500V21" stroke="currentColor" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg></span><span class="lc-lines"><span class="s1">You speak</span><span class="s2">Skydive works</span><span class="s3">Nobody speaks, it still listens</span></span></div>
<div class="lc-meter"><div class="lc-head"><b>Weekly allowance</b></div><div class="lc-track"><span></span></div><div class="lc-key"><span class="k1">Speaking</span><span class="k2">Working</span><span class="k3">Silent, but on</span></div><div class="lc-time"><span class="t1"></span><span class="t2"></span><span class="t3"></span><i></i></div></div>`,
  },
}
