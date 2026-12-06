// Preset sheets: tagline + description for the factory presets, and a phosphor-style
// frequency response scope driven by the pedal position.
// The curve is computed from the preset settings with a theoretical 2nd-order
// state-variable filter model (not a measurement of the pedal).
// Uses FREQ (AD5263 code -> Hz) from app.js.

const PRESET_TEXTS = {
  'Jimi Baby': ['Iconic Jimi wah', 'The 60s voice-like sweep: throaty at the heel, singing at the toe. The sound that made the wah famous.'],
  'Cry Original': ['Where it all started', 'Narrow sweep with a sharp, nasal peak. Raw and old-school, like the very first crying pedals.'],
  'Mav M2': ['Smooth and fat', 'Wide, gentle peak and extra gain: a round, forgiving wah that sits nicely in the mix.'],
  '646R Pos1': ['Bright and wide open', 'Long sweep up to almost 2 kHz with a strong heel. Cuts through any band.'],
  '646R Pos8': ['Dark and deep', 'Same family, lower range and a sharper peak: a deep, growling wah for heavy riffs.'],
  'Mc Clyde': ['Vintage boutique sparkle', "Sweet, airy top end and a sweep up to 2.2 kHz. The collector's wah sound."],
  'Mister super': ['Wah with a built-in boost', 'Wide range plus extra gain to push your amp. Big, loud, in your face.'],
  'Slwahsh': ['Top-hat lead swagger', 'Mid-focused, singing sweep for solos that talk.'],
  'Z Wahydle': ['Metal throat', 'Very sharp, low-tuned peak. Screaming harmonics on high-gain amps.'],
  'Mini R Bass': ['Bass wah with a bite', 'The peak gets sharper toward the toe: deep heel, quacky toe. Made for bass.'],
  'Cry Classic': ['The classic, boosted', 'The reference rock wah: tight heel, open toe, extra level.'],
  'Bonnamaswah': ['Blues-rock heritage', 'Rich, vocal and mid-forward. Built for expressive bluesy bends.'],
  'Wohrello': ['Riff machine', 'Punchy, aggressive sweep made for rhythmic stabs and funk-metal riffs.'],
  'Cry junior': ['Small pedal, big range', 'Softer peak and a long sweep to 2.1 kHz: easy, musical, polite.'],
  'Mor Classic': ['Reverse resonance', 'Huge 170 Hz to 2.5 kHz range with a peak that tightens toward the toe. Optical-wah vibe.'],
  'Rock normal': ['Plug and rock', 'Mid-range sweep, very open toe, loud. Your all-rounder rock wah.'],
  'Rock Classic': ['70s arena wah', 'Warm, vocal and balanced, straight out of 70s arena rock.'],
  'Rock Bass': ['Rock wah for bass', 'Lower range and a firm peak: keeps the bottom end while it quacks.'],
  'Crying Tone': ['Hot, crying lead', 'The Jimi curve with a lot more push. Solos that cry and sustain.'],
  'Smoothie wah': ['Silky low-pass sweep', 'No nasal peak: a soft filtered sweep, like a tone knob under your foot.'],
  'Wahioloning': ['Violin swell meets wah', 'Silence at the heel, the wah fades in as you push. Everything happens in the last part of the travel.'],
  'Volume': ['Volume pedal', 'No filter: mute at the heel, full volume at the toe.'],
  'Ragga': ['Skank filter', 'High-pass sweep that thins the chord out. Made for reggae offbeats.'],
  'Hard wah': ['Aggressive high-pass wah', 'Cuts the lows as you push: a hard, cutting quack.'],
  'Bwah Bwah': ['Ultra frequency response, not feasible with a real wah', 'Starts at 75 Hz, far below any classic wah: a huge sub-bass bwah that opens up to 1.2 kHz.'],
  'Dry to bassdry': ['Add a bass resonance', 'Fixed 100 Hz boom blended in with the pedal: from dry to dry plus boom.'],
  'Resowah': ['Resonant synth filter', 'Sharp low-pass resonance, like an analog synth filter under your foot.'],
  'Tremolo(AW)': ['Notch tremolo, hands free', 'A moving notch carves a pulsing, tremolo-like throb. No foot needed.'],
  'Harmonics': ['Harmonic hunter', 'The peak gets razor sharp at the toe and picks out single overtones that whistle.'],
  'Tremolwah(AW)': ['Wah on autopilot', 'Fast automatic sweep over the full range, mixed with your dry sound.'],
  'Pulling teeth': ['Growling bass-solo wah', 'Low, sharp and boosted, with your dry sound blended in.'],
  'Softly wah(AW)': ['Slow, soft auto-wah', 'A round low-pass sweep that breathes on its own while the dry sound fades in.'],
  'Gently wah(AW)': ['Breathing auto-filter', 'Slow, gentle high-pass movement over your dry sound. Ambient and subtle.'],
  'Phreatic wah(AW)': ['Shimmering treble sweep', 'Slow auto-sweep in the highs only, like light moving on water.'],
  'Tremololo(AW)': ['Deep, fast notch throb', 'A wide notch racing from 150 Hz to 3.3 kHz. Intense, hypnotic.'],
  'Tremoslow(AW)': ['Slow notch pulse', 'The same throb at a lazy pace, with a touch of dry sound.'],
  'Dry opening': ['From boom to full sound', 'Starts as a muffled 100 Hz boom, your full dry sound opens up near the toe.'],
  'Fuzzy things': ['Fuzz-like bite', 'A very resonant, boosted peak in the bass: hairy, fuzzy texture.'],
  'Inverted wah': ['Wah upside down', 'Treble at the heel, bass at the toe. Confuse your foot, surprise your audience.'],
  'Jolie wah': ['Pretty and wide', 'Gentle low-pass sweep over the widest range, from dark to fully open.'],
  'Space wah': ['Phaser in space', 'A notch sweeping 110 Hz to 3.3 kHz, dry sound blended in at the toe. Spacey and liquid.'],
  'Chor wah(AW)': ['Chorus-like shimmer', 'An automatic notch sweep over your full dry sound: moving, chorus-like texture.'],
  'Wooble(AW)': ['Slow, deep wobble', 'A very slow, resonant notch sweep that makes your sound sway.'],
  'Bass tempo': ['Bass notch sculptor', 'Sharp notch deep in the lows that widens toward the toe.'],
  'Resowah2': ['Resonant notch', 'The notch gets sharper as you push: from hollow to almost dry, with a twist.'],
  'Low envelop(AW)': ['Sub-low auto filter', 'Automatic low-pass moving between 75 and 400 Hz. Deep, dub-like movement.'],
};

const presetSheet = (() => {
  const FT = ['Band-pass', 'Low-pass', 'High-pass', 'Notch'];
  const qOf = c => Math.max(0.5, -0.08351 * c + 22.17153);              // KnobControl Q formula
  const gainDb = x => 7.64e-6 * x ** 3 - 2.18e-3 * x ** 2 + 0.278 * x + 0.189;
  const hz = f => f >= 1000 ? (f / 1000).toFixed(2).replace(/\.?0+$/, '') + ' kHz' : Math.round(f) + ' Hz';
  const lerp = (a, b, t) => a + (b - a) * t;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Auto-wah rate, as the firmware timer computes it (same as autoRate in app.js)
  function autoHz(T, steps) {
    if (!steps) return 0;
    const minMs = Math.trunc(steps * 600 / 1000), halfMs = Math.trunc(T * (2000 - minMs) / 131070) + minMs;
    return 1000 / (2 * steps * Math.trunc(halfMs * 1000 / steps) / 1000);
  }
  // Stroke curve (firmware 1.2.3 stroke.c): 1 Short, 2 Long, >= 128 custom start point
  function stroke(x, c) {
    if (c === 2) return x / 2 + x * x / 2;
    const s = c === 1 ? 0.6 : c >= 128 ? Math.min(90, c - 128) / 100 : 0;
    if (!s) return x;
    return x <= s ? 0 : x >= 0.97 ? 1 : (x - s) / (0.97 - s);
  }
  // Filter state at pedal position x (0 heel .. 1 toe), or at sweep phase x in auto mode.
  // curved: x already went through the stroke curve (live pedal value).
  function state(d, x, curved) {
    const t0 = curved ? x : stroke(x, d.CURVE_RESPONSE);
    if (d.MODE === 1) return { level: true, dry: lerp(d.LV1_1, d.LV2_1, t0) };
    let f, t;
    if (d.AUTO) {   // the timer sweeps the AD5263 code linearly, Q and levels follow the code
      const code = Math.round(lerp(d.FC1_1, d.FC2_1, x)); f = FREQ[code];
      t = d.FC1_1 === d.FC2_1 ? 0 : (code - d.FC1_1) / (d.FC2_1 - d.FC1_1);
    } else {        // equal musical steps between FC1 and FC2 (firmware 1.2.3)
      t = t0; f = Math.exp(lerp(Math.log(FREQ[d.FC1_1] || 20), Math.log(FREQ[d.FC2_1] || 20), t));
    }
    return { f, q: qOf(lerp(d.Q1_1, d.Q2_1, t)), wet: lerp(d.LV1_1, d.LV2_1, t), dry: lerp(d.MIX_DRY1, d.MIX_DRY2, t), type: d.FILTER_TYPE, gain: gainDb(d.GAIN) };
  }
  // dB at frequency fr: wet path (filter) + dry path; DS1882 levels in dB, 63 = mute
  function resp(s, fr) {
    const amp = v => v >= 62.5 ? 0 : 10 ** (-v / 20);
    if (s.level) return 20 * Math.log10(Math.max(amp(s.dry), 1e-4));
    const x = fr / s.f, dr = 1 - x * x, di = x / s.q;
    let nr = 0, ni = 0;
    if (s.type === 0) ni = x; else if (s.type === 1) nr = 1; else if (s.type === 2) nr = -x * x; else nr = dr;
    const den = dr * dr + di * di, hr = (nr * dr + ni * di) / den, hi = (ni * dr - nr * di) / den;
    const w = amp(s.wet) * 10 ** (s.gain / 20), y = amp(s.dry), re = w * hr + y, im = w * hi;
    return 10 * Math.log10(Math.max(re * re + im * im, 1e-8));
  }
  // Chips computed from the settings; second item true = beyond what a real wah does
  function chips(d) {
    const c = [];
    if (d.MODE === 1) c.push(['Volume, no filter', 0]);
    else {
      const a = FREQ[d.FC1_1], b = FREQ[d.FC2_1], q1 = qOf(d.Q1_1), q2 = qOf(d.Q2_1);
      c.push([a === b ? 'Fixed ' + hz(a) : hz(a) + ' → ' + hz(b), Math.min(a, b) < 200 || Math.max(a, b) > 2500 || a > b]);
      c.push([FT[d.FILTER_TYPE] || '?', d.FILTER_TYPE !== 0]);
      c.push([Math.abs(q1 - q2) < 0.3 ? 'Q ' + q1.toFixed(1) : `Q ${q1.toFixed(1)} → ${q2.toFixed(1)}`, Math.max(q1, q2) > 18]);
      if (d.AUTO) c.push([`Auto-wah ${autoHz(d.TIME_AUTO_WAH, Math.abs(d.FC2_1 - d.FC1_1)).toFixed(1)} Hz`, 1]);
      if (d.MIX_DRY1 < 63 || d.MIX_DRY2 < 63) c.push(['Dry blend', 1]);
    }
    if (d.CURVE_RESPONSE === 1) c.push(['Short stroke', 0]);
    else if (d.CURVE_RESPONSE === 2) c.push(['Long stroke', 0]);
    else if (d.CURVE_RESPONSE >= 128) c.push(['Custom stroke', 0]);
    return c;
  }
  const texts = (d, factory) => (factory && PRESET_TEXTS[d.NAME]) || null;

  // ───── scope ─────
  const FMIN = 20, FMAX = 8000, DBMIN = -36, DBMAX = 42, PERSIST = 1.6, TRAIL = 2.4, SWEEP = 0.55;
  let stopFn = null;
  function stop() { if (stopFn) stopFn(); stopFn = null; }

  // Builds the sheet in `box`. live() returns the pedal position 0..1 (already curved) or null.
  function open(box, d, factory, live) {
    stop();
    const tx = texts(d, factory);
    box.innerHTML = (tx ? `<p class="ps-tag">${esc(tx[0])}</p><p class="ps-desc">${esc(tx[1])}</p>` : '') +
      `<div class="ps-chips">${chips(d).map(([s, x]) => `<span class="${x ? 'x' : ''}">${esc(s)}</span>`).join('')}</div>
      <div class="ps-scope"><canvas></canvas><canvas></canvas></div>
      <div class="ps-read"><span></span><span></span></div>` +
      (d.AUTO ? '<p class="ps-note">Auto-wah: the sweep runs on its own.</p>'
        : '<div class="ps-ctl"><span>Heel</span><input type="range" min="0" max="1000" value="0" aria-label="Pedal position"><span>Toe</span><button class="btn">ROCK</button></div>') +
      '<p class="ps-legend"><i></i>Response curve <i class="pk"></i>Wah peak</p>';
    const [g, c] = box.querySelectorAll('canvas'), ctx = c.getContext('2d'), gx = g.getContext('2d');
    const [r1, r2] = box.querySelectorAll('.ps-read span'), slider = box.querySelector('input'), rb = box.querySelector('.ps-ctl button');
    let liveRaw = null, W = 0, H = 0, rock = false, rockT = 0, ped = 0, manualAt = -1e9, curved = false, lastLive = null;
    const X = f => Math.log(f / FMIN) / Math.log(FMAX / FMIN) * W;
    const Y = db => (1 - (Math.min(DBMAX, Math.max(DBMIN, db)) - DBMIN) / (DBMAX - DBMIN)) * H;
    const fr = x => FMIN * (FMAX / FMIN) ** (x / W);
    const size = () => {
      const dpr = devicePixelRatio || 1; W = c.clientWidth; H = c.clientHeight;
      for (const k of [g, c]) { k.width = W * dpr; k.height = H * dpr; k.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
      gx.clearRect(0, 0, W, H); gx.lineWidth = 1; gx.font = '600 10px Quicksand, sans-serif'; gx.fillStyle = '#FFB10066';
      for (const f of [50, 100, 200, 500, 1000, 2000, 5000]) {
        gx.strokeStyle = '#FFB10018'; gx.beginPath(); gx.moveTo(X(f) + .5, 0); gx.lineTo(X(f) + .5, H); gx.stroke();
        if (W > 300 || [100, 1000, 5000].includes(f)) gx.fillText(hz(f).replace(' ', ''), X(f) + 3, H - 5);
      }
      for (let db = -30; db <= 40; db += 10) {
        gx.strokeStyle = db === 0 ? '#FFB10040' : '#FFB10018'; gx.beginPath(); gx.moveTo(0, Y(db) + .5); gx.lineTo(W, Y(db) + .5); gx.stroke();
        if (Y(db) > 14) gx.fillText((db > 0 ? '+' : '') + db + ' dB', 4, Y(db) - 3);
      }
    };
    const ro = new ResizeObserver(size); ro.observe(c); size();
    const now0 = performance.now();
    if (slider) slider.oninput = () => { ped = slider.value / 1000; curved = false; manualAt = performance.now(); rock = false; rb.classList.remove('on'); };
    if (rb) rb.onclick = () => { rock = !rock; rb.classList.toggle('on', rock); rockT = Math.acos(1 - 2 * ped); curved = false; };
    const rate = d.AUTO ? Math.min(autoHz(d.TIME_AUTO_WAH, Math.abs(d.FC2_1 - d.FC1_1)), 6) : 0;
    const segs = [], trail = [];
    let bx = 0, last = null, prevPk = null, tp = now0, raf = 0;
    const draw = (t, list, life, passes, col) => {
      for (const [lw, al] of passes) {
        ctx.lineWidth = lw;
        for (const [x1, y1, x2, y2, ts] of list) {
          const a = (1 - (t - ts) / life) ** 2 * al;
          ctx.strokeStyle = col(a); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
    };
    const spot = (p, r, core) => {
      const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
      gr.addColorStop(0, core); gr.addColorStop(0.3, 'rgba(255,177,0,.6)'); gr.addColorStop(1, 'rgba(255,177,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill();
    };
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!W || !box.isConnected) return;
      const dt = Math.min(0.05, (now - tp) / 1000); tp = now; const t = (now - now0) / 1000;
      let x;
      if (d.AUTO) { const ph = (t * rate) % 1; x = ph < 0.5 ? ph * 2 : 2 - ph * 2; }
      else {
        const lv = live();   // the real pedal wins when it moves, unless the user just touched the controls
        if (lv && lv.x != null && lv.n !== lastLive && !rock && now - manualAt > 2000) { ped = lv.x; curved = true; if (slider) slider.value = Math.round(ped * 1000); }
        if (lv) { lastLive = lv.n; liveRaw = lv; }
        if (rock) { rockT += dt * Math.PI * 1.4; ped = 0.5 - 0.5 * Math.cos(rockT); if (slider) slider.value = Math.round(ped * 1000); }
        x = ped;
      }
      const s = state(d, x, curved && !d.AUTO);
      const nx = bx + dt * W / SWEEP;
      for (let px = bx; px < nx; px += 2) {
        const p = [px, Y(resp(s, fr(px)))];
        if (last && px > last[0]) segs.push([last[0], last[1], p[0], p[1], t]);
        last = p;
      }
      bx = nx; if (bx >= W) { bx = 0; last = null; }
      const fc = s.level ? 1000 : s.f, pk = [X(fc), Y(resp(s, fc))];
      if (prevPk && Math.hypot(pk[0] - prevPk[0], pk[1] - prevPk[1]) > 0.3) trail.push([prevPk[0], prevPk[1], pk[0], pk[1], t]);
      prevPk = pk;
      while (segs.length && t - segs[0][4] > PERSIST) segs.shift();
      while (trail.length && t - trail[0][4] > TRAIL) trail.shift();
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      draw(t, segs, PERSIST, [[6, 0.08], [1.6, 0.7]], a => `rgba(255,${Math.round(140 + 60 * a)},30,${a})`);
      draw(t, trail, TRAIL, [[12, 0.10], [3.5, 1]], a => `rgba(255,${Math.round(200 + 50 * a)},${Math.round(120 + 100 * a)},${a})`);
      if (last) spot(last, 8, 'rgba(255,220,150,.9)');
      spot(pk, 16, 'rgba(255,250,230,1)');
      ctx.globalCompositeOperation = 'source-over';
      r1.textContent = s.level ? `Level ${s.dry >= 62.5 ? 'mute' : '-' + s.dry.toFixed(0) + ' dB'}` : `${FT[s.type] || ''} ${hz(s.f)} · Q ${s.q.toFixed(1)}`;
      r2.textContent = d.AUTO ? `Auto ${Math.round(x * 100)} %`
        : liveRaw && liveRaw.x == null ? `Move the pedal heel to toe (${liveRaw.raw})`
        : `Pedal ${Math.round(x * 100)} %` + (curved && liveRaw ? ` (${liveRaw.raw})` : '');
    }
    raf = requestAnimationFrame(frame);
    stopFn = () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }
  return { open, stop, texts };
})();
