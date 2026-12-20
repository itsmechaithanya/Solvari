/*
  Koi Pond: ASCII-tile koi swimming at random on a grid.
  No dependencies. Works in plain HTML or React.

  Usage (plain HTML):
    <div id="pond" style="position:relative;width:100%;height:100vh"></div>
    <script src="koi-pond.js"></script>
    <script>const pond = createKoiPond(document.getElementById('pond'), { theme: 'auto' });</script>

  Usage (React):
    useEffect(() => { const p = createKoiPond(ref.current, { theme: 'dark' }); return () => p.destroy(); }, []);

  Returns: { setTheme('light' | 'dark' | 'auto'), pause(), play(), destroy() }
*/
(function (global) {
  const DEFAULTS = {
    theme: 'auto',          // 'light' | 'dark' | 'auto' (follows the system setting)
    background: true,       // paint the paper colour behind the fish
    grid: true,             // faint graph-paper grid
    cell: 14,               // tile size in px
    fishPer1000px: 3.2,     // koi per 1000px of container width
    speed: [38, 70],        // swim speed range, px per second
    size: [2, 3],           // body width range, in tiles
    length: [18, 26],       // body length range, in segments
    wander: 2.2,            // how restless the turning is
    trail: 0.84,            // 0 = no trail, 0.9 = long trail
    flickerHz: 7,           // how often characters shuffle
    dashes: 70,             // drifting background dashes (0 to turn off)
    avoidCursor: 170,       // px radius fish swim away from the pointer (0 to turn off)
    getAvoid: null,         // () => [{x,y,w,h}] page areas (viewport px) fish must steer around, e.g. logo, menu, text
    avoidPad: 70,           // px clearance kept around those areas
    ramp: ' .:-ot%sSX8$@',  // characters from light to dense
    font: '"DM Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    tints: ['#7f948f', '#93808c', '#8c8669', '#71819b', '#9a8a7a'],
    themes: {
      light: { paper: '#f6f6f3', grid: 'rgba(0,0,0,.04)', tile: v => 236 - v * 120, deep: '#2b2b29', deepChar: '#f2f1ec',
               fringe: '80,80,78', dash: '#3a3a38', tintK: .75 },
      dark:  { paper: '#0c0c0b', grid: 'rgba(255,255,255,.045)', tile: v => 40 + v * 105, deep: '#e6e5df', deepChar: '#141413',
               fringe: '200,200,194', dash: '#c9c8c2', tintK: .55 }
    }
  };

  function createKoiPond(container, options) {
    const CFG = Object.assign({}, DEFAULTS, options || {});
    CFG.themes = Object.assign({}, DEFAULTS.themes, (options || {}).themes || {});
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sysDark = matchMedia('(prefers-color-scheme: dark)');

    if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
    container.prepend(cv);
    const ctx = cv.getContext('2d');

    let themeMode = CFG.theme, W = 0, H = 0, cols, rows, cur, disp, tint, dispTint;
    let fish = [], dashes = [], pointer = { x: -9999, y: -9999 };
    let playing = !reduce, visible = true, raf = 0, last = performance.now(), time = 0;

    const T = () => CFG.themes[themeMode === 'auto' ? (sysDark.matches ? 'dark' : 'light') : themeMode];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const hash = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
    const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

    function makeFish(id) {
      const n = Math.round(rnd(...CFG.length)), seg = CFG.cell * rnd(.8, 1.05);
      const x = rnd(0, W), y = rnd(0, H), a = rnd(0, Math.PI * 2);
      return { id, n, seg, x, y, a, turn: 0, speed: rnd(...CFG.speed), phase: rnd(0, 6), maxW: rnd(...CFG.size),
               pts: Array.from({ length: n }, (_, i) => ({ x: x - Math.cos(a) * seg * i, y: y - Math.sin(a) * seg * i })) };
    }
    function newDash() {
      return { c: Math.random() * cols | 0, r: Math.random() * rows | 0, len: 1 + (Math.random() * 3 | 0),
               life: rnd(2, 7), age: rnd(0, 4), drift: rnd(-.6, -.15) };
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = container.clientWidth; H = container.clientHeight;
      if (!W || !H) return;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / CFG.cell); rows = Math.ceil(H / CFG.cell);
      cur = new Float32Array(cols * rows); disp = new Float32Array(cols * rows);
      tint = new Int16Array(cols * rows); dispTint = new Int16Array(cols * rows);
      const count = Math.max(2, Math.round(W / 1000 * CFG.fishPer1000px));
      while (fish.length < count) fish.push(makeFish(fish.length));
      fish.length = count;
      dashes = Array.from({ length: CFG.dashes }, newDash);
      if (!playing) still();
    }

    function update(dt) {
      // areas to keep clear (converted from viewport to pond coordinates)
      let zones = null;
      if (CFG.getAvoid) {
        const cr = container.getBoundingClientRect();
        zones = (CFG.getAvoid() || []).map(r => ({ x: r.x - cr.left, y: r.y - cr.top, w: r.w, h: r.h }));
      }
      for (const f of fish) {
        f.turn += (Math.random() - .5) * CFG.wander * dt * 3;
        f.turn *= .985; f.turn = Math.max(-1.1, Math.min(1.1, f.turn));
        f.a += f.turn * dt;
        const m = 90;
        if (f.x < -m || f.x > W + m || f.y < -m || f.y > H + m)
          f.a += angDiff(Math.atan2(H / 2 - f.y, W / 2 - f.x), f.a) * 1.6 * dt;
        let boost = 1;
        if (CFG.avoidCursor) {
          const dx = f.x - pointer.x, dy = f.y - pointer.y, d = Math.hypot(dx, dy);
          if (d < CFG.avoidCursor) { f.a += angDiff(Math.atan2(dy, dx), f.a) * 3 * dt; boost = 1 + (1 - d / CFG.avoidCursor) * 1.5; }
        }
        if (zones) {
          const P = CFG.avoidPad;
          // check the head and a point a little ahead, so fish turn before they reach the area
          for (const [px, py] of [[f.x, f.y], [f.x + Math.cos(f.a) * P, f.y + Math.sin(f.a) * P]]) {
            for (const z of zones) {
              const qx = Math.max(z.x, Math.min(px, z.x + z.w)), qy = Math.max(z.y, Math.min(py, z.y + z.h));
              const dx = px - qx, dy = py - qy, d = Math.hypot(dx, dy);
              if (d < P) {
                const away = d > 0.5 ? Math.atan2(dy, dx) : Math.atan2(py - (z.y + z.h / 2), px - (z.x + z.w / 2));
                f.a += angDiff(away, f.a) * 4.5 * dt;
                boost = Math.max(boost, 1 + (1 - d / P) * 1.2);
              }
            }
          }
        }
        f.x += Math.cos(f.a) * f.speed * boost * dt;
        f.y += Math.sin(f.a) * f.speed * boost * dt;
        f.phase += dt * f.speed * boost * .09;
        f.pts[0].x = f.x; f.pts[0].y = f.y;
        for (let i = 1; i < f.n; i++) {
          const p = f.pts[i], q = f.pts[i - 1], ex = p.x - q.x, ey = p.y - q.y, el = Math.hypot(ex, ey) || 1;
          p.x = q.x + ex / el * f.seg; p.y = q.y + ey / el * f.seg;
        }
      }
      for (const s of dashes) { s.age += dt; s.c += s.drift * dt; if (s.age > s.life) Object.assign(s, newDash(), { age: 0 }); }
    }

    function stamp(cx, cy, r, f, seg) {
      const C = CFG.cell, rr = r + C * .5;
      const c0 = Math.max(0, Math.floor((cx - rr) / C)), c1 = Math.min(cols - 1, Math.floor((cx + rr) / C));
      const r0 = Math.max(0, Math.floor((cy - rr) / C)), r1 = Math.min(rows - 1, Math.floor((cy + rr) / C));
      for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) {
        const d = Math.hypot((x + .5) * C - cx, (y + .5) * C - cy);
        if (d >= rr) continue;
        const v = Math.pow(1 - d / rr, .65), i = y * cols + x;
        if (v > cur[i]) {
          cur[i] = v;
          tint[i] = (hash(f.id, seg >> 1, (d / C) | 0) < .24 && v > .3) ? (f.id % CFG.tints.length) + 1
                  : (hash(f.id, seg, 9) < .12 && v > .75) ? -1 : 0;
        }
      }
    }

    function rasterise() {
      cur.fill(0); tint.fill(0);
      const C = CFG.cell;
      for (const f of fish) {
        for (let i = 0; i < f.n; i++) {
          const t = i / (f.n - 1), p = f.pts[i], q = f.pts[Math.max(0, i - 1)], p2 = f.pts[Math.min(f.n - 1, i + 1)];
          let dx = q.x - p2.x, dy = q.y - p2.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
          const nx = -dy, ny = dx, wave = Math.sin(f.phase - i * .42) * C * .85 * Math.pow(t, 1.3);
          const cx = p.x + nx * wave, cy = p.y + ny * wave;
          const w = t < .8 ? Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15 + .14)), .8) * f.maxW * C : C * .45;
          stamp(cx, cy, w, f, i);
          if (i === Math.round(f.n * .2)) {                       // pectoral fins
            const fl = 1 + .25 * Math.sin(f.phase * 1.7);
            for (const s of [-1, 1]) stamp(cx + nx * s * (w + C * .9) - dx * C * 1.1, cy + ny * s * (w + C * .9) - dy * C * 1.1, C * .9 * fl, f, i);
          }
          if (i === f.n - 1) for (const s of [-1, 1]) {           // tail fin
            stamp(cx + nx * s * C * 1.1 - dx * C * .9, cy + ny * s * C * 1.1 - dy * C * .9, C * .85, f, i);
            stamp(cx + nx * s * C * 1.9 - dx * C * 1.9, cy + ny * s * C * 1.9 - dy * C * 1.9, C * .55, f, i);
          }
        }
      }
      for (let i = 0; i < cur.length; i++) {
        if (cur[i] >= disp[i] * CFG.trail) { disp[i] = cur[i]; dispTint[i] = tint[i]; }
        else disp[i] *= CFG.trail;
      }
    }

    const mix = (hex, g, k) => {
      const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
      return `rgb(${(r * k + g * (1 - k)) | 0},${(gg * k + g * (1 - k)) | 0},${(b * k + g * (1 - k)) | 0})`;
    };

    function paint() {
      if (!W) return;
      const th = T(), C = CFG.cell, R = CFG.ramp, tick = Math.floor(time * CFG.flickerHz);
      ctx.clearRect(0, 0, W, H);
      if (CFG.background) { ctx.fillStyle = th.paper; ctx.fillRect(0, 0, W, H); }
      if (CFG.grid) {
        ctx.fillStyle = th.grid;
        for (let x = 0; x <= cols; x++) ctx.fillRect(x * C, 0, 1, H);
        for (let y = 0; y <= rows; y++) ctx.fillRect(0, y * C, W, 1);
      }
      ctx.font = `500 ${Math.round(C * .78)}px ${CFG.font}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = y * cols + x, v = disp[i];
        if (v < .03) continue;
        const px = x * C, py = y * C;
        if (v < .2) {                                             // fringe dots
          if (hash(x, y, tick) < .55) { ctx.fillStyle = `rgba(${th.fringe},${v * 2})`; const s = C * .28; ctx.fillRect(px + C / 2 - s / 2, py + C / 2 - s / 2, s, s); }
          continue;
        }
        const g = th.tile(v), tt = dispTint[i];
        ctx.fillStyle = tt > 0 ? mix(CFG.tints[tt - 1], g, th.tintK) : tt < 0 ? th.deep : `rgb(${g | 0},${g | 0},${(g - 2) | 0})`;
        ctx.globalAlpha = Math.min(1, .35 + v);
        ctx.fillRect(px + 1, py + 1, C - 2, C - 2);
        let ci = Math.min(R.length - 1, Math.floor(v * (R.length - 1)) + 1);
        if (hash(i, tick, 3) < .12) ci = 1 + (hash(i, tick, 5) * (R.length - 1) | 0);
        ctx.fillStyle = tt < 0 ? th.deepChar : g < 140 ? '#f2f1ec' : '#1f1f1d';
        ctx.fillText(R[ci], px + C / 2, py + C / 2 + 1);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = th.dash;
      for (const s of dashes) {
        const a = Math.min(1, s.age, s.life - s.age); if (a <= 0) continue;
        ctx.globalAlpha = a * .55;
        for (let k = 0; k < s.len; k++) ctx.fillRect((s.c + k) * C + C * .25, s.r * C + C / 2, C * .5, 1);
      }
      ctx.globalAlpha = 1;
    }

    function still() { if (!W) return; for (let k = 0; k < 40; k++) update(.03); rasterise(); paint(); }

    function frame(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (playing && visible && W) { time += dt; update(dt); rasterise(); paint(); }
      raf = requestAnimationFrame(frame);
    }

    const onMove = e => { const r = container.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
    const onLeave = () => { pointer.x = pointer.y = -9999; };
    const onScheme = () => { if (themeMode === 'auto') paint(); };
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    sysDark.addEventListener('change', onScheme);
    const ro = new ResizeObserver(resize); ro.observe(container);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(container);
    resize();
    if (document.fonts) document.fonts.ready.then(paint);
    raf = requestAnimationFrame(frame);

    return {
      setTheme(t) { themeMode = t; paint(); },
      pause() { playing = false; },
      play() { playing = true; last = performance.now(); },
      destroy() {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
        removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave);
        sysDark.removeEventListener('change', onScheme); cv.remove();
      }
    };
  }

  global.createKoiPond = createKoiPond;
  if (typeof module !== 'undefined' && module.exports) module.exports = createKoiPond;
})(typeof window !== 'undefined' ? window : this);

// ES module export for the Vite/React project
export default (typeof window !== "undefined" ? window.createKoiPond : undefined)
