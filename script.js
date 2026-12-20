/* =========================================================
   Christmas Love Website — behaviour (vanilla JS)
   ========================================================= */
(() => {
'use strict';

/* ---------- EASY CUSTOMISATION ---------- */
const CONFIG = {
  // Any answer CONTAINING this word (any capitalisation) is correct.
  // "letter" also matches "letters", "love letters", "Christmas Letters"...
  answerWord: 'letter',
  correctMessage: 'YAYYYY! Chakto Kaaaa! HAHAHA ❤️',
  wrongMessage: 'Engkk, maliiii! goraa kaya mo naaa 🤣',
  // Background music. Leave '' to use the built-in music-box tune,
  // or put your own file here, e.g. 'songs/background.mp3'
  backgroundMusicFile: '',
};
const TOTAL = 7;

/* ---------- helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Christmas lights ---------- */
const lightsEl = $('#lights');
for (let i = 0; i < Math.max(12, Math.floor(innerWidth / 28)); i++) {
  const li = document.createElement('li');
  li.className = 'c' + (i % 4);
  li.style.animationDelay = ((i * 0.31) % 2.4) + 's';
  lightsEl.appendChild(li);
}

/* ---------- Progress indicator ---------- */
const progressEl = $('#progress');
for (let i = 0; i < TOTAL; i++) progressEl.appendChild(document.createElement('i'));
function updateProgress(n) {
  $$('i', progressEl).forEach((d, i) => {
    d.className = i + 1 < n ? 'done' : i + 1 === n ? 'cur' : '';
  });
  progressEl.setAttribute('aria-valuenow', n);
  progressEl.setAttribute('aria-label', `Page ${n} of ${TOTAL}`);
}

/* ---------- Canvas: snow + celebration particles ---------- */
const snowC = $('#snow'), sctx = snowC.getContext('2d');
const fxC = $('#fx'), fctx = fxC.getContext('2d');
let W = 0, H = 0, flakes = [], parts = [], fxDirty = false;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  [snowC, fxC].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(100, (W * H) / 8000) * (reduceMotion ? 0.4 : 1));
  flakes = Array.from({ length: n }, () => ({
    x: rand(0, W), y: rand(0, H), r: rand(1, 3.6), v: rand(0.35, 1.3), a: rand(0, 6.28), w: rand(0.004, 0.015)
  }));
}
addEventListener('resize', resize);
resize();

function drawSnow() {
  sctx.clearRect(0, 0, W, H);
  sctx.shadowColor = 'rgba(255,255,255,.8)';
  sctx.shadowBlur = 4;
  for (const f of flakes) {
    f.y += f.v * (0.6 + f.r * 0.25);
    f.a += f.w;
    f.x += Math.sin(f.a) * 0.6;
    if (f.y > H + 6) { f.y = -6; f.x = rand(0, W); }
    if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
    sctx.fillStyle = `rgba(255,255,255,${0.45 + f.r * 0.14})`;
    sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 6.283); sctx.fill();
  }
}

const COLORS = ['#ff5a6a', '#ff9aa6', '#f6dfa0', '#ffd36b', '#ffffff', '#4fe08c'];
function burst(x, y, n = 28) {
  if (reduceMotion) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i++) {
    const ang = rand(0, 6.283), sp = rand(2, 6.5);
    parts.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 2, g: 0.12, life: 1, decay: rand(0.008, 0.017),
      size: rand(12, 26), ch: pick(['♥', '♥', '♥', '★', '✦']), col: pick(COLORS), rot: rand(0, 6.28), vr: rand(-0.12, 0.12) });
  }
  if (parts.length > 450) parts.splice(0, parts.length - 450);
}
function rain(n = 30) {
  if (reduceMotion) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i++) {
    parts.push({ x: rand(0, W), y: rand(-60, -10), vx: rand(-0.6, 0.6), vy: rand(1.5, 3.5), g: 0.01, life: 1, decay: 0.003,
      size: rand(12, 22), ch: pick(['♥', '♥', '★', '✦']), col: pick(COLORS), rot: rand(0, 6.28), vr: rand(-0.06, 0.06) });
  }
}
function drawFx() {
  if (!parts.length) { if (fxDirty) { fctx.clearRect(0, 0, W, H); fxDirty = false; } return; }
  fxDirty = true;
  fctx.clearRect(0, 0, W, H);
  fctx.textAlign = 'center'; fctx.textBaseline = 'middle';
  parts = parts.filter(p => p.life > 0 && p.y < H + 40);
  for (const p of parts) {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
    fctx.save();
    fctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
    fctx.translate(p.x, p.y); fctx.rotate(p.rot);
    fctx.fillStyle = p.col; fctx.shadowColor = p.col; fctx.shadowBlur = 8;
    fctx.font = `${p.size}px serif`;
    fctx.fillText(p.ch, 0, 0);
    fctx.restore();
  }
}
(function tick() { drawSnow(); drawFx(); requestAnimationFrame(tick); })();

/* ---------- Floating hearts ---------- */
const heartsLayer = $('#hearts');
setInterval(() => {
  if (document.hidden || heartsLayer.childElementCount > (reduceMotion ? 4 : 14)) return;
  const h = document.createElement('span');
  h.className = 'fheart';
  h.textContent = pick(['♥', '♥', '❤', '♡']);
  h.style.cssText = `left:${rand(2, 96)}%;font-size:${rand(12, 26)}px;animation-duration:${rand(9, 15)}s;color:${pick(['#ff8f9c', '#ffd1d6', '#f6dfa0', '#ff5a6a'])}`;
  h.addEventListener('animationend', () => h.remove());
  heartsLayer.appendChild(h);
}, 1300);

/* ---------- Page navigation ---------- */
const pages = $$('.page');
const bgLayers = $$('.bgl');
let cur = 1, busy = false;

// stagger index for the reveal animation
pages.forEach(p => $$('.reveal', p).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 14))));
// make every letter paragraph fade in one after another
$$('#letterBody > *').forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--i', Math.min(i + 3, 14)); });

const onEnter = {
  7() { setTimeout(() => { if (cur === 7) startCelebration(); }, 700); }
};
const onLeave = {
  6() { songs.forEach(s => s.audio.pause()); },
  7() { stopCelebration(); }
};

function goTo(n) {
  if (busy || n === cur || n < 1 || n > TOTAL) return;
  busy = true;
  document.body.classList.toggle('back', n < cur);
  const old = pages[cur - 1], next = pages[n - 1];
  (onLeave[cur] || (() => {}))();
  old.classList.remove('active'); old.classList.add('leaving');
  next.scrollTop = 0;
  next.classList.add('active');
  const prev = cur; cur = n;
  bgLayers.forEach((l, i) => l.classList.toggle('on', i === n - 1));
  updateProgress(n);
  (onEnter[n] || (() => {}))();
  setTimeout(() => { old.classList.remove('leaving'); busy = false; }, 700);
  return prev;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (b) goTo(+b.dataset.go);
});
updateProgress(1);

/* ---------- Page 1: open the gift ---------- */
const giftWrap = $('#giftWrap');
$('#openGift').addEventListener('click', () => {
  if (giftWrap.classList.contains('opened')) return;
  giftWrap.classList.add('opened');
  const r = giftWrap.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height * 0.35, 36);
  setTimeout(() => burst(r.left + r.width / 2, r.top + r.height * 0.3, 22), 350);
  setTimeout(() => {
    goTo(2);
    setTimeout(() => giftWrap.classList.remove('opened'), 900); // reset if she replays
  }, 1000);
});

/* ---------- Page 2: guess the gift ---------- */
const guessForm = $('#guessForm'), guessInput = $('#guessInput'),
      guessMsg = $('#guessMsg'), guessWin = $('#guessWin'), giftEmoji = $('#giftEmoji');

function setMsg(text, cls) {
  guessMsg.className = 'msg';
  void guessMsg.offsetWidth;            // restart the animation
  guessMsg.textContent = text;
  guessMsg.className = 'msg ' + cls;
}
guessForm.addEventListener('submit', e => {
  e.preventDefault();
  const answer = guessInput.value.trim().toLowerCase();
  if (!answer) { setMsg('Type your guess first 💭', ''); return; }
  if (answer.includes(CONFIG.answerWord.toLowerCase())) {
    setMsg(CONFIG.correctMessage, 'good');
    guessForm.hidden = true;
    guessWin.hidden = false;
    giftEmoji.classList.add('jump');
    const r = giftEmoji.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + 20, 40);
    setTimeout(() => burst(W * 0.25, H * 0.35, 26), 250);
    setTimeout(() => burst(W * 0.75, H * 0.35, 26), 450);
    guessInput.blur();
  } else {
    setMsg(CONFIG.wrongMessage, 'bad');
    guessInput.classList.remove('shake'); void guessInput.offsetWidth; guessInput.classList.add('shake');
    guessInput.select();
  }
});

/* ---------- Photos: never show a broken image ---------- */
function placeholder(name) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e5aa"/><stop offset="1" stop-color="#e9a3ac"/></linearGradient></defs>
<rect width="400" height="500" fill="url(#g)"/>
<text x="200" y="240" font-size="120" text-anchor="middle" fill="#b3202a">♥</text>
<text x="200" y="320" font-size="26" text-anchor="middle" fill="#6e1220" font-family="Georgia,serif">Add your photo</text>
<text x="200" y="356" font-size="20" text-anchor="middle" fill="#6e1220" font-family="Georgia,serif">images/${name}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
$$('img[data-photo]').forEach(img => {
  const fix = () => { img.onerror = null; img.src = placeholder(img.dataset.photo); };
  img.addEventListener('error', fix, { once: true });
  if (img.complete && img.naturalWidth === 0) fix();
});

/* tap / hover animation on the photo frames */
const frames = $$('.frame');
frames.forEach(f => {
  f.addEventListener('click', e => {
    const was = f.classList.contains('pop');
    frames.forEach(x => x.classList.remove('pop'));
    if (!was) { f.classList.add('pop'); burst(e.clientX, e.clientY, 14); }
  });
  f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
});

/* ---------- Background music (never autoplays) ---------- */
const musicBtn = $('#musicBtn');
const bg = { on: false, started: false, ctx: null, master: null, timer: null, nextStart: 0, audio: null };
// "Jingle Bells" chorus as a music-box lullaby: [midi note, beats]
const BEAT = 0.62;
const MELODY = [
  [76,1],[76,1],[76,2], [76,1],[76,1],[76,2], [76,1],[79,1],[72,1.5],[74,.5], [76,4],
  [77,1],[77,1],[77,1.5],[77,.5], [77,1],[76,1],[76,1],[76,.5],[76,.5], [76,1],[74,1],[74,1],[76,1], [74,2],[79,2]
];
const BASS = [[48,0],[48,8],[48,16],[48,24],[53,32],[48,40],[55,48],[55,56],[43,64]]; // [midi, beat]
const CYCLE_BEATS = 68;

function bgEnsureCtx() {
  if (bg.ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  bg.ctx = new AC();
  bg.master = bg.ctx.createGain(); bg.master.gain.value = 0.32;
  const delay = bg.ctx.createDelay(); delay.delayTime.value = 0.33;
  const fb = bg.ctx.createGain(); fb.gain.value = 0.3;
  delay.connect(fb); fb.connect(delay);
  bg.master.connect(bg.ctx.destination);
  bg.master.connect(delay); delay.connect(bg.ctx.destination);
}
function bgNote(t, midi, dur, vol) {
  const c = bg.ctx, f = 440 * Math.pow(2, (midi - 69) / 12);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.1);
  g.connect(bg.master);
  [[1, 1], [2, 0.28], [4, 0.1]].forEach(([m, a]) => {
    const o = c.createOscillator(), og = c.createGain();
    o.type = 'sine'; o.frequency.value = f * m; og.gain.value = a;
    o.connect(og); og.connect(g);
    o.start(t); o.stop(t + dur + 1.2);
  });
}
function bgSchedule() {
  const t0 = Math.max(bg.ctx.currentTime + 0.05, bg.nextStart);
  let beat = 0;
  MELODY.forEach(([m, b]) => { bgNote(t0 + beat * BEAT, m, b * BEAT, 0.5); beat += b; });
  BASS.forEach(([m, b]) => bgNote(t0 + b * BEAT, m, 2 * BEAT, 0.35));
  bg.nextStart = t0 + CYCLE_BEATS * BEAT;
  bgArm();
}
function bgArm() {
  clearTimeout(bg.timer);
  bg.timer = setTimeout(bgSchedule, Math.max(0, (bg.nextStart - bg.ctx.currentTime - 1.5) * 1000));
}
function bgPaint() {
  musicBtn.textContent = bg.on ? '🔊' : '🔇';
  musicBtn.setAttribute('aria-pressed', bg.on);
  musicBtn.setAttribute('aria-label', bg.on ? 'Mute Christmas music' : 'Turn Christmas music on');
}
async function bgOn() {
  try {
    if (CONFIG.backgroundMusicFile) {
      if (!bg.audio) { bg.audio = new Audio(CONFIG.backgroundMusicFile); bg.audio.loop = true; bg.audio.volume = 0.5; }
      await bg.audio.play();
    } else {
      bgEnsureCtx();
      await bg.ctx.resume();
      if (!bg.started) { bg.started = true; bg.nextStart = bg.ctx.currentTime + 0.1; bgSchedule(); }
      else bgArm();
    }
    bg.on = true;
  } catch (err) { bg.on = false; }
  musicBtn.classList.remove('hint');
  bgPaint();
}
function bgOff() {
  if (CONFIG.backgroundMusicFile) { if (bg.audio) bg.audio.pause(); }
  else if (bg.ctx) { clearTimeout(bg.timer); bg.ctx.suspend(); }
  bg.on = false; bgPaint();
}
musicBtn.addEventListener('click', () => (bg.on ? bgOff() : bgOn()));

/* ---------- Page 6: songs (only one plays at a time) ---------- */
const songs = $$('.song').map(card => ({
  card, audio: $('audio', card), btn: $('.play-btn', card), bar: $('.bar i', card), status: $('.status', card)
}));
songs.forEach(s => {
  const paint = playing => {
    s.card.classList.toggle('playing', playing);
    s.btn.textContent = playing ? '⏸' : '▶';
    s.btn.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + $('h3', s.card).textContent);
  };
  s.btn.addEventListener('click', () => {
    if (s.audio.paused) {
      s.status.textContent = '';
      s.audio.play().catch(() => { s.status.textContent = `Add your song at ${s.audio.getAttribute('src')}`; paint(false); });
    } else s.audio.pause();
  });
  s.audio.addEventListener('play', () => {
    songs.forEach(o => { if (o !== s) o.audio.pause(); });
    if (bg.on) bgOff();                      // let the song take over from background music
    paint(true);
  });
  s.audio.addEventListener('pause', () => paint(false));
  s.audio.addEventListener('ended', () => { paint(false); s.bar.style.width = '0'; });
  s.audio.addEventListener('timeupdate', () => {
    if (s.audio.duration) s.bar.style.width = (s.audio.currentTime / s.audio.duration * 100) + '%';
  });
  s.audio.addEventListener('error', () => { s.status.textContent = `Add your song at ${s.audio.getAttribute('src')}`; paint(false); });
});

/* ---------- Page 7: celebration ---------- */
let celebTimer = null;
function startCelebration() {
  stopCelebration();
  const go = () => burst(rand(0.15, 0.85) * W, rand(0.12, 0.45) * H, 34);
  rain(40); go();
  setTimeout(go, 400);
  celebTimer = setInterval(() => { go(); if (Math.random() < 0.4) rain(14); }, 1200);
}
function stopCelebration() { clearInterval(celebTimer); celebTimer = null; }
$('#page7').addEventListener('pointerdown', e => {
  if (e.target.closest('button')) return;
  burst(e.clientX, e.clientY, 16);
});

})();
