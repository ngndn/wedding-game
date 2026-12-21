/* Wedding Lucky Draw — number grid 1–50.
 * The draw mechanism follows the reference lottery: a highlight scans the grid
 * in order, laps it, then slows down with a cubic ease onto a random number.
 * Instead of the yellow highlight, the scanning cell (and its fading trail)
 * shows the bride's and the groom's faces, alternating at every step. */
(() => {
  // ---------- settings ----------
  const COUNT = 50;          // numbers 1..50
  const COLS = 10;           // 10 × 5 grid
  const LAPS = 2;            // full laps before the final approach
  const DECEL = 45;          // last N steps slow down
  const EXTRA_MS = 8000;     // extra suspense spread over the slow-down (reference uses 8 s)
  const FAST_MS = 20;        // step time at full speed
  const SLOW_MS = 420;       // step time of the very last step
  const TICK_FROM_MS = 55;   // audible tick once steps are this slow
  const BRIDE = Chibi.BRIDE_TOKENS;   // chibi bride heads (chibi.js)
  const GROOM = Chibi.GROOM_TOKENS;   // chibi groom heads

  // ---------- layout (1920 × 1080 canvas) ----------
  const CELL = 130, PITCH = 152, PAD = 50;
  const ROWS = Math.ceil(COUNT / COLS);
  const gridW = (COLS - 1) * PITCH + CELL, gridH = (ROWS - 1) * PITCH + CELL;
  const frame = { w: gridW + 2 * PAD, h: gridH + 2 * PAD, y: 188 };
  frame.x = (1920 - frame.w) / 2;
  const x0 = frame.x + PAD, y0 = frame.y + PAD;

  const canvas = document.getElementById('canvas');
  const gridEl = document.getElementById('grid');
  const frameEl = document.getElementById('frame');
  const startBtn = document.getElementById('start');
  const resultEl = document.getElementById('result');
  Object.assign(frameEl.style, { left: frame.x + 'px', top: frame.y + 'px', width: frame.w + 'px', height: frame.h + 'px' });

  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    canvas.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  window.addEventListener('resize', fit); fit();


  const cells = [];
  for (let n = 1; n <= COUNT; n++) {
    const i = n - 1, c = i % COLS, r = Math.floor(i / COLS);
    const el = document.createElement('div');
    el.className = 'ngr-cell';
    Object.assign(el.style, { left: x0 + c * PITCH + 'px', top: y0 + r * PITCH + 'px', width: CELL + 'px', height: CELL + 'px' });
    el.innerHTML = `<span class="num">${n}</span><span class="tag">${n}</span>`;
    el.addEventListener('click', () => togglePick(n));
    gridEl.appendChild(el);
    cells.push(el);
  }

  // ---------- state ----------
  let phase = 'idle';        // idle | rolling | done
  const picks = new Set();
  let trail = [];            // [{n, face}] index 0 = scanning cell
  let drawn = null;
  let raf = null, stopRoll = null;

  function togglePick(n) {
    if (phase === 'rolling') return;
    picks.has(n) ? picks.delete(n) : picks.add(n);
    render();
  }

  function render() {
    const trailIdx = new Map(trail.map((t, k) => [t.n, k]));
    cells.forEach((el, i) => {
      const n = i + 1, k = trailIdx.has(n) ? trailIdx.get(n) : -1;
      const isDrawn = drawn === n, scan = k === 0, ghost = k > 0, picked = picks.has(n);
      el.className = ['ngr-cell',
        isDrawn ? 'is-drawn' : scan ? 'is-scan' : ghost ? 'is-ghost' : picked ? 'is-picked' : '',
        isDrawn && picked ? 'is-win' : ''].filter(Boolean).join(' ');
      el.style.backgroundImage = k >= 0 && !isDrawn ? trail[k].face : '';
      el.style.opacity = ghost ? Math.max(0.2, 1 - k * 0.2) : '';
    });
    startBtn.hidden = phase === 'rolling';
  }

  // trail length grows when steps are fast (same rule as the reference)
  const trailLen = ms => ms < 30 ? 5 : ms < 60 ? 4 : ms < 120 ? 3 : ms < 220 ? 2 : 1;
  // alternate bride / groom at every step, rotating through the photos
  const faceFor = step => step % 2 === 0
    ? BRIDE[Math.floor(step / 2) % BRIDE.length]
    : GROOM[Math.floor(step / 2) % GROOM.length];

  function draw() {
    cancel();
    const target = 1 + Math.floor(Math.random() * COUNT);
    drawn = null; trail = []; phase = 'rolling';
    resultEl.className = 'hdr-result'; resultEl.innerHTML = '';
    stopRoll = Sound.roll();

    // step schedule: FAST_MS, then a cubic slow-down over the last DECEL steps
    const total = LAPS * COUNT + target;
    const decel = Math.min(DECEL, total);
    const dur = new Array(total);
    let decelSum = 0;
    for (let s = 0; s < total; s++) {
      const p = Math.max(0, (s - (total - decel)) / (decel - 1));
      dur[s] = FAST_MS + (SLOW_MS - FAST_MS) * p * p * p;
      if (p > 0) decelSum += dur[s];
    }
    const stretch = decelSum > 0 ? (decelSum + EXTRA_MS) / decelSum : 1;
    const ends = new Array(total);
    let acc = 0;
    for (let s = 0; s < total; s++) {
      if ((s - (total - decel)) / (decel - 1) > 0) dur[s] *= stretch;
      acc += dur[s]; ends[s] = acc;
    }

    const t0 = performance.now();
    let cur = -1, lastTick = -1;
    const frameFn = now => {
      const t = now - t0;
      let s = cur;
      while (s + 1 < total && ends[s + 1] <= t) s++;
      if (s >= total - 1) return finish(target);
      if (s !== cur) {
        cur = s;
        const len = trailLen(dur[s]);
        trail = [];
        for (let k = 0; k < len && s - k >= 0; k++) trail.push({ n: (s - k) % COUNT + 1, face: faceFor(s - k) });
        render();
        if (dur[s] >= TICK_FROM_MS && s !== lastTick) { Sound.tick(); lastTick = s; }
      }
      raf = requestAnimationFrame(frameFn);
    };
    raf = requestAnimationFrame(frameFn);
    render();
  }

  function finish(n) {
    raf = null;
    if (stopRoll) { stopRoll(); stopRoll = null; }
    trail = []; drawn = n; phase = 'done';
    const win = picks.has(n);
    win ? Sound.win() : Sound.chime();
    resultEl.innerHTML = `<span>${win ? 'Trúng thưởng!' : 'Số may mắn'}</span><b>${n}</b>`;
    resultEl.className = 'hdr-result show' + (win ? ' win' : '');
    render();
    setTimeout(() => celebrate(n, win), 700);
  }

  // ---------- congratulations scene: the bride and groom cheer the winner ----------
  const party = document.getElementById('party');
  let partyTimers = [];
  function celebrate(n, win) {
    document.getElementById('partyNum').textContent = n;
    document.getElementById('partyBride').innerHTML = Chibi.brideBody({ eyes: 'happy', mouth: 'grin' });
    document.getElementById('partyGroom').innerHTML = Chibi.groomBody({ eyes: 'wink', mouth: 'grin' });
    document.getElementById('partySub').textContent = win
      ? `Cô dâu & chú rể chúc mừng người giữ số ${n}!`
      : `Ai đang giữ số ${n}? Cô dâu & chú rể chúc mừng bạn!`;
    party.hidden = false;
    party.classList.remove('closing');
    void party.offsetWidth;           // restart CSS animations
    party.classList.add('open');
    Sound.fanfare();
    petals(70);
    confetti(120);
    partyTimers.push(setInterval(() => hearts(3), 450));
    partyTimers.push(setTimeout(() => confetti(80), 2600));
  }
  function closeParty() {
    if (party.hidden) return;
    partyTimers.forEach(t => { clearInterval(t); clearTimeout(t); }); partyTimers = [];
    party.classList.add('closing');
    setTimeout(() => { party.hidden = true; party.classList.remove('open', 'closing'); }, 350);
  }
  party.addEventListener('click', closeParty);

  function hearts(count) {
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.className = 'float-heart';
      h.textContent = '♥';
      const fromBride = Math.random() < 0.5;
      h.style.left = (fromBride ? 470 + Math.random() * 180 : 1270 + Math.random() * 180) + 'px';
      h.style.top = 520 + Math.random() * 120 + 'px';
      h.style.fontSize = 36 + Math.random() * 40 + 'px';
      h.style.color = ['#e3708b', '#f4a3b5', '#ff5c7a', '#f7c6d0'][i % 4];
      h.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      party.appendChild(h);
      setTimeout(() => h.remove(), 3200);
    }
  }
  function confetti(count) {
    const colors = ['#e3708b', '#d4a64a', '#f4b6c2', '#ffd23f', '#9ec9f0', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.width = 8 + Math.random() * 8 + 'px';
      c.style.height = 12 + Math.random() * 10 + 'px';
      c.style.setProperty('--dx', (Math.random() * 400 - 200) + 'px');
      c.style.setProperty('--rot', (Math.random() * 1440 - 720) + 'deg');
      c.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
      c.style.animationDelay = Math.random() * 0.8 + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 6500);
    }
  }

  function cancel() {
    if (raf != null) cancelAnimationFrame(raf);
    raf = null;
    if (stopRoll) { stopRoll(); stopRoll = null; }
  }

  function petals(count) {
    const colors = ['#f4b6c2', '#f8d3da', '#ffffff', '#e3708b', '#f1dca7'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'petal';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', (Math.random() * 300 - 150) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      p.style.animationDuration = 3 + Math.random() * 3 + 's';
      p.style.animationDelay = Math.random() * 1.2 + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 8000);
    }
  }

  startBtn.addEventListener('click', draw);
  window.addEventListener('keydown', e => {
    if (!party.hidden && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); closeParty(); return; }
    if (e.code === 'Space' && phase !== 'rolling') { e.preventDefault(); draw(); }
  });
  render();

  // ---------- sounds (Web Audio, same recipe as the reference) ----------
  const Sound = (() => {
    let ctx = null;
    const ac = () => {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    };
    const env = (g, t, a, d, peak = 0.3) => {
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(1e-4, t + a + d);
    };
    function tick() {
      const e = ac(); if (!e) return;
      const t = e.currentTime, b = e.createBuffer(1, e.sampleRate * 0.05, e.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = e.createBufferSource(); s.buffer = b;
      const f = e.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500; f.Q.value = 6;
      const g = e.createGain(); env(g, t, 0.001, 0.05, 0.4);
      s.connect(f).connect(g).connect(e.destination); s.start(t);
    }
    function win() {
      const e = ac(); if (!e) return;
      const t = e.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((fr, i) => {
        const o = e.createOscillator(), g = e.createGain();
        o.type = 'triangle'; o.frequency.value = fr; env(g, t + i * 0.12, 0.01, 0.5, 0.2);
        o.connect(g).connect(e.destination); o.start(t + i * 0.12); o.stop(t + i * 0.12 + 0.6);
      });
    }
    function chime() {
      const e = ac(); if (!e) return;
      const t = e.currentTime;
      for (const [fr, dl, pk] of [[1320, 0, 0.22], [1760, 0.04, 0.18], [2640, 0.08, 0.1]]) {
        const o = e.createOscillator(), g = e.createGain();
        o.type = 'sine'; o.frequency.value = fr; env(g, t + dl, 0.005, 1, pk);
        o.connect(g).connect(e.destination); o.start(t + dl); o.stop(t + dl + 1.2);
      }
    }
    function roll() {
      const e = ac(); if (!e) return () => {};
      const t = e.currentTime, out = e.createGain();
      out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.85, t + 0.12); out.connect(e.destination);
      const hum = e.createOscillator(); hum.type = 'triangle'; hum.frequency.setValueAtTime(76, t);
      const hg = e.createGain(); hg.gain.setValueAtTime(0, t); hg.gain.linearRampToValueAtTime(0.1, t + 0.2);
      hum.connect(hg).connect(out); hum.start(t);
      const nb = e.createBuffer(1, Math.floor(e.sampleRate), e.sampleRate), nd = nb.getChannelData(0);
      let v = 0; for (let i = 0; i < nd.length; i++) { v = (v + (Math.random() * 2 - 1) * 0.05) * 0.99; nd[i] = v * 3; }
      const noise = e.createBufferSource(); noise.buffer = nb; noise.loop = true;
      const lp = e.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 620;
      const ng = e.createGain(); ng.gain.value = 0.06; noise.connect(lp).connect(ng).connect(out); noise.start(t);
      const cb = e.createBuffer(1, Math.ceil(e.sampleRate * 0.008), e.sampleRate), cd = cb.getChannelData(0);
      for (let i = 0; i < cd.length; i++) cd[i] = Math.random() * 2 - 1;
      const click = (at, peak) => {
        const s = e.createBufferSource(); s.buffer = cb;
        const f = e.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900 * (0.92 + Math.random() * 0.16); f.Q.value = 1.3;
        const g = e.createGain(); g.gain.setValueAtTime(peak, at); g.gain.exponentialRampToValueAtTime(1e-4, at + 0.02);
        s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + 0.025);
      };
      let stopped = false, timer = 0; const begin = performance.now();
      const loop = () => {
        if (stopped) return;
        const k = Math.min(1, (performance.now() - begin) / 6000), ease = 1 - (1 - k) * (1 - k);
        const rate = 22 + (5 - 22) * ease;
        click(e.currentTime, 0.5); timer = setTimeout(loop, 1000 / rate);
      };
      loop();
      return () => {
        stopped = true; clearTimeout(timer);
        const n = e.currentTime; click(n, 0.7);
        out.gain.cancelScheduledValues(n); out.gain.setValueAtTime(out.gain.value, n);
        out.gain.exponentialRampToValueAtTime(1e-4, n + 0.35);
        hum.frequency.cancelScheduledValues(n); hum.frequency.setValueAtTime(hum.frequency.value, n);
        hum.frequency.exponentialRampToValueAtTime(45, n + 0.35);
        noise.stop(n + 0.4); hum.stop(n + 0.4);
      };
    }
    function fanfare() {
      const e = ac(); if (!e) return;
      const t = e.currentTime;
      const notes = [[523.25, 0], [659.25, .14], [783.99, .28], [1046.5, .42], [783.99, .62], [1046.5, .76]];
      notes.forEach(([fr, dl]) => {
        const o = e.createOscillator(), g = e.createGain();
        o.type = 'triangle'; o.frequency.value = fr; env(g, t + dl, 0.01, 0.35, 0.2);
        o.connect(g).connect(e.destination); o.start(t + dl); o.stop(t + dl + 0.45);
      });
      [523.25, 659.25, 783.99, 1046.5].forEach(fr => {
        const o = e.createOscillator(), g = e.createGain();
        o.type = 'sine'; o.frequency.value = fr; env(g, t + 0.95, 0.03, 1.6, 0.09);
        o.connect(g).connect(e.destination); o.start(t + 0.95); o.stop(t + 2.7);
      });
      for (let i = 0; i < 10; i++) {
        const o = e.createOscillator(), g = e.createGain(), at = t + 1 + i * 0.09;
        o.type = 'sine'; o.frequency.value = 1800 + Math.random() * 1600; env(g, at, 0.002, 0.25, 0.05);
        o.connect(g).connect(e.destination); o.start(at); o.stop(at + 0.3);
      }
    }
    return { tick, win, chime, roll, fanfare };
  })();
})();
