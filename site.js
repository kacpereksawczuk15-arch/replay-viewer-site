// Site script. Change the app name, version and links here.
{
const SITE = {
  name: "Replay Viewer",          // app name: change it here only
  version: "0.1.0",
  github: "https://github.com/kacpereksawczuk15-arch/replay-viewer-site"   // the repo people download from (public repo whose Releases hold the installers)
};
// Every download button opens the newest release on GitHub. To link straight to a file instead,
// use e.g. SITE.github + "/releases/latest/download/<file name>".
SITE.links = { mac: SITE.github + "/releases/latest", windows: SITE.github + "/releases/latest", linux: SITE.github + "/releases/latest" };

// Original pixel sprites: one letter per pixel, "." is empty.
const P = {k:"#1d1406",y:"#f5d327",Y:"#fff07a",o:"#c9a10f",g:"#3e7d24",G:"#6fb83a",w:"#ffffff",
  s:"#e0a879",S:"#c08458",h:"#f2c81f",m:"#8f4f33",e:"#2f7f3f",d:"#3a3a3a",D:"#555555",l:"#8b8b8b",L:"#c6c6c6",
  b:"#3b6fd1",B:"#82b4ff",r:"#c0392b",i:"#d8d8d8",I:"#9a9a9a",u:"#ffde4d",U:"#b88a00",c:"#5ff2ea",C:"#1fa7a0",n:"#2a2a2a"};
const S = {
  lemon:["......gG....",".....gGG....","....kkkkk...","..kkYYyyykk.",".kYYyyyyyyok","kYyyyyyyyyok","kyyyyyyyyyok","kyyyyyyyyook",".kyyyyyyook.","..kkoooookk.","....kkkkk..."],
  head:["hhhhhhhh","hhhhhhhh","hssssssh","swwsswws","sewsswes","ssssssss","sSmmmmSs","ssssssss"],
  sun:["y....y....y",".y...y...y.","...YYYYY...","..YYuuuYY..","yyYuuuuuYyy","..YuuuuuY..","..YYuuuYY..","...YYYYY...",".y...y...y.","y....y....y"],
  clock:["...kkkkk...","..kuuuuuk..",".kuwwwwwuk.","kuwwwkwwwuk","kuwwwkwwwuk","kuwwwkkkwuk","kuwwwwwwwuk",".kuwwwwwuk.","..kuuuuuk..","...kkkkk..."],
  camera:["...........",".kkk.......","kDDDkkkkkkk","kDdddddddDk","kdddkkkdddk","kddkBBbkddk","kddkBbbkddk","kdddkkkdddk","kDdddddddDk","kkkkkkkkkkk"],
  disk:["kkkkkkkkkk.","kbbwwwwbbbk","kbbwwwdbbbk","kbbwwwwbbbk","kbbbbbbbbbk","kbwwwwwwwbk","kbwddddwwbk","kbwwwwwwwbk","kbwddddwwbk","kkkkkkkkkkk"],
  computer:["kkkkkkkkkkkk","kddddddddddk","kdbbbbbbbbdk","kdbBbbbbbbdk","kdbbbbbbbbdk","kdbbbbbbbbdk","kddddddddddk","kkkkkkkkkkkk","....kddk....","..kkkkkkkk..","..kllllllk..","..kkkkkkkk.."],
  iron:["............","....kkkkkkk.","...kiiiiiik.","..kiwwiiiIk.",".kiiiiiiIIk.","kkkkkkkkIk..","kiiiiiiIk...","kIIIIIIk....","kkkkkkk....."],
  gold:["............","....kkkkkkk.","...kuuuuuuk.","..kuwwuuuUk.",".kuuuuuuUUk.","kkkkkkkkUk..","kuuuuuuUk...","kUUUUUUk....","kkkkkkk....."],
  gem:["...kkkkkk...","..kcwwcccCk.",".kcwccccccCk","kkkkkkkkkkkk","kcccccccccCk",".kcccccccCk.","..kccccccCk.","...kcccCk...","....kcCk....",".....kk....."],
  sound:["....k....","...kk..k.","kkkDk.k..","kDDDk..k.","kDDDk.k.k","kDDDk..k.","kkkDk.k..","...kk..k.","....k...."],
  mute:["....k....","...kk....","kkkDk.r.r","kDDDk..r.","kDDDk.r.r","kDDDk....","kkkDk....","...kk....","....k...."]
};
const svg = n => { const rows=S[n]; if(!rows) return ""; const w=Math.max(...rows.map(r=>r.length)); let r="";
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{ if(P[ch]) r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${P[ch]}"/>`; }));
  return `<svg class="sprite" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`; };
document.querySelectorAll("[data-sprite]").forEach(el => el.insertAdjacentHTML("afterbegin", svg(el.dataset.sprite)));

// Name, version and links
document.querySelectorAll("[data-name]").forEach(el => el.textContent = SITE.name);
document.querySelectorAll("[data-version]").forEach(el => el.textContent = SITE.version);
document.title = document.title.replace("Replay Viewer", SITE.name);
document.querySelectorAll("[data-dl]").forEach(a => { a.href = SITE.links[a.dataset.dl] || "#"; a.target = "_blank"; a.rel = "noopener"; });
document.querySelectorAll("[data-gh]").forEach(a => { a.href = SITE.github; a.target = "_blank"; a.rel = "noopener"; });

// Synthesized sounds (Web Audio, no recorded game audio). Everything runs through a soft reverb.
let ctx, bus, verb, muted = false;
try { muted = localStorage.getItem("muted") === "1"; } catch(e) {}
const rnd = (a, b) => a + Math.random() * (b - a);
const setup = () => {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.();
  if (bus) return;
  // gentle hall reverb from a generated impulse
  const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
  verb = ctx.createConvolver(); verb.buffer = ir;
  const wet = ctx.createGain(); wet.gain.value = .5; verb.connect(wet).connect(ctx.destination);
  const warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 3200;  // nothing harsh
  bus = ctx.createGain(); bus.connect(warm); warm.connect(ctx.destination); warm.connect(verb);
};
// soft plucked note: two sines, fast attack, long fade
const note = (f, vol, dur, at = 0, out = bus, pan = 0) => {
  const t = ctx.currentTime + at, g = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = pan;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  [[1, 1], [2, .25], [3, .06]].forEach(([m, v]) => { const o = ctx.createOscillator(), og = ctx.createGain();
    o.frequency.value = f * m; og.gain.value = v; o.connect(og).connect(g); o.start(t); o.stop(t + dur + .05); });
  g.connect(p).connect(out); };
const play = kind => { if (muted) return; try { setup();
  if (kind === "click") note(rnd(520, 560), .05, .18);
  else if (kind === "ding") [587, 740, 880, 1175].forEach((f, i) => note(f, .05, 1.4, i * .08));
  else if (kind === "pop") note(392, .05, .4);
} catch(e) {} };

// Calm ambience: slow drifting notes on a pentatonic scale, a warm low pad,
// faint breeze and an occasional distant bird. Starts after the first click or key
// press (browsers block audio before that) and fades in slowly.
let amb, ambTimers = [];
const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880];   // D major pentatonic
const melody = () => { const i = Math.floor(rnd(0, SCALE.length)), pan = rnd(-.5, .5);
  note(SCALE[i], .035, rnd(3, 5), 0, amb, pan);
  if (Math.random() < .35) note(SCALE[Math.max(0, i - 2)], .025, 4, rnd(.3, .7), amb, -pan); };
const bird = () => { const base = rnd(2400, 3400), n = 2 + Math.floor(rnd(0, 3)), p = ctx.createStereoPanner(), out = ctx.createGain();
  p.pan.value = rnd(-.9, .9); out.gain.value = .5; out.connect(p).connect(amb);
  for (let k = 0; k < n; k++) { const t = ctx.currentTime + k * rnd(.12, .2), o = ctx.createOscillator(), g = ctx.createGain(), d = rnd(.06, .12);
    o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * rnd(1.1, 1.35), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.012, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); } };
const every = (fn, min, max) => { const go = () => ambTimers.push(setTimeout(() => { if (!document.hidden) fn(); go(); }, rnd(min, max) * 1000)); go(); };
const startAmbience = () => { if (muted) return; try { setup();
  if (!amb) {
    amb = ctx.createGain(); amb.gain.value = 0; amb.connect(bus);
    // warm pad: root and fifth, slightly detuned, slowly breathing
    const pad = ctx.createGain(); pad.gain.value = .018; pad.connect(amb);
    [146.83, 147.3, 220, 220.6].forEach(f => { const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = f; o.connect(pad); o.start(); });
    const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .06; lg.gain.value = .008; l.connect(lg).connect(pad.gain); l.start();
    // faint breeze: smoothed noise, low-passed hard
    const len = ctx.sampleRate * 4, nb = ctx.createBuffer(1, len, ctx.sampleRate), d = nb.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = ctx.createBufferSource(); src.buffer = nb; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220;
    const breeze = ctx.createGain(); breeze.gain.value = .06; src.connect(lp).connect(breeze).connect(amb); src.start();
    const w = ctx.createOscillator(), wg = ctx.createGain(); w.frequency.value = .04; wg.gain.value = .04; w.connect(wg).connect(breeze.gain); w.start();
  }
  ambTimers.forEach(clearTimeout); ambTimers = [];
  every(melody, 2.5, 6); every(bird, 10, 24);
  amb.gain.cancelScheduledValues(ctx.currentTime); amb.gain.setTargetAtTime(1, ctx.currentTime, 2.5);
} catch(e) {} };
const stopAmbience = () => { ambTimers.forEach(clearTimeout); ambTimers = []; if (amb) amb.gain.setTargetAtTime(0, ctx.currentTime, .4); };
const firstTouch = () => { removeEventListener("pointerdown", firstTouch, true); removeEventListener("keydown", firstTouch, true); startAmbience(); };
addEventListener("pointerdown", firstTouch, true); addEventListener("keydown", firstTouch, true);
document.addEventListener("visibilitychange", () => { if (!ctx) return; document.hidden ? ctx.suspend() : (!muted && ctx.resume()); });

const muteBtn = document.querySelector(".mute");
const drawMute = () => { if (!muteBtn) return; muteBtn.innerHTML = svg(muted ? "mute" : "sound");
  muteBtn.setAttribute("aria-label", muted ? "Turn sounds on" : "Turn sounds off"); };
drawMute();
muteBtn?.addEventListener("click", () => { muted = !muted; try { localStorage.setItem("muted", muted ? "1" : "0"); } catch(e) {} drawMute(); play("click"); muted ? stopAmbience() : startAmbience(); });

// Toast shown for links that are not set yet
const toast = document.createElement("div"); toast.className = "toast"; toast.setAttribute("role", "status"); document.body.append(toast);
let tt; const show = (title, text, icon) => { toast.innerHTML = svg(icon) + `<div><b></b><span></span></div>`;
  toast.querySelector("b").textContent = title; toast.querySelector("span").textContent = text;
  toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2800); };

document.addEventListener("click", e => {
  const a = e.target.closest("a,button,summary"); if (!a || a === muteBtn) return;
  if (a.matches("[data-dl]")) play("ding"); else if (a.matches("summary")) play("pop"); else play("click");
  if (a.matches("[data-dl]")) show("Opening GitHub", "Pick the file for your system under Assets.", "disk");
});
}
