// vvy studio's home page: picking an app grows its tile, shortens the phone and brings its store screenshots in under
// it; every change is the page's own tiles resizing and pushing each other. Copied to studio/app.js by make_site.ts,
// which also writes the tiles and the apps' data (#studio-data) into index.html. ?open=<app folder> opens an app at once.
(() => {
  const DATA = JSON.parse(document.getElementById('studio-data').textContent);
  const byKey = Object.fromEntries(DATA.apps.map(a => [a.k, a]));
  const main = document.querySelector('main'), ph = document.getElementById('p'), sw = document.getElementById('sw'), box = document.getElementById('apps'), hint = document.getElementById('hint');
  const rows = [...box.children].map(r => [...r.querySelectorAll('.app')].map(t => byKey[t.dataset.o]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // A link to another site (an app's Notion pages, the App Store) opens in a new tab.
  const link = (href, text, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  // On a phone the app tiles sit two to a row; an odd last one takes the whole row.
  const tiles = box.querySelectorAll('.app');
  if (tiles.length % 2) tiles[tiles.length - 1].classList.add('wide');
  let state = 'a', sel = null, shown = null, dragged = false, wheelTo = null;
  // Track sizes for one row: w = an app tile's width; the dashed tile covers the columns that are left.
  const cols = (r, w, selW) => r.map(a => (a.k === sel && selW ? selW : w) + 'px').concat(r.length < 4 ? [(4 - r.length) * w + (3 - r.length) * 12 + 'px'] : []).join(' ');
  // Screenshots load ahead, so a first tap does not wait on them: each file is fetched and decoded once (`warm`).
  // Each shot has a small file (`s`, for the screenshot tile) and a large one (`l`, for the enlarged tile).
  const warmed = {};
  const warm = url => warmed[url] || (warmed[url] = Object.assign(new Image(), { src: url }).decode().catch(() => {}));
  const warmApp = (a, size = 's') => Promise.all(a.shots.map(s => warm(s[size])));
  const idle = fn => (window.requestIdleCallback || (f => setTimeout(f, 200)))(fn);
  // The large files take over from the small ones only while nothing moves: in the open tile once they are decoded
  // (there the two look the same), or after the enlarging if that came first. Swapped as the tiles started to grow,
  // seven new pictures at once cost the enlarging its first, fastest frames (the user found it stutter, 2026-12-02).
  let moved = 0;
  const sharpen = a => {
    const wait = moved + 750 - performance.now();
    if (wait > 0) return void setTimeout(() => sharpen(a), wait);
    if (shown !== a.k) return;
    sw.querySelectorAll('.row img').forEach((img, i) => { const l = a.shots[i] && a.shots[i].l; if (l && img.getAttribute('src') !== l) img.src = l; });
  };
  const render = go => {
    moved = performance.now();
    main.dataset.go = go;
    main.classList.remove('s-a', 's-b', 's-c');
    main.classList.add('s-' + state);
    rows.forEach((r, i) => {
      const el = box.children[i], here = r.some(a => a.k === sel);
      el.style.gridTemplateColumns = state === 'c' ? cols(r, 53.5) : state === 'b' && here ? cols(r, 68, 240) : cols(r, 111);
      el.style.height = (state === 'c' ? 60 : state === 'b' && here ? 140 : 104) + 'px';
      r.forEach((a, j) => { const t = el.children[j]; t.classList.toggle('big', state === 'b' && a.k === sel); t.classList.toggle('mini', state === 'c' || (state === 'b' && here && a.k !== sel)); });
      // The dashed tile's words go quiet when it is too narrow for them.
      const next = el.querySelector('.next'), w = state === 'c' ? 53.5 : state === 'b' && here ? 68 : 111;
      if (next) next.classList.toggle('hush', (4 - r.length) * w + (3 - r.length) * 12 < 100);
    });
    const a = byKey[sel];
    if (!a) { shown = null; return; } // the old screenshots stay while their tile folds away
    if (shown !== a.k) {
      shown = a.k; wheelTo = null;
      sw.innerHTML = `<div class="sh"></div><div class="row" style="--d0:${go === 'ab' ? .34 : .1}s">${a.shots.length ? a.shots.map((s, i) => `<span class="sl wait" style="--i:${i}"><img src="${esc(s.s)}" alt="${esc(a.name)} 스크린샷 ${i + 1}" draggable="false" decoding="async"></span>`).join('') : '<p class="none">아직 만드는 중이라 스크린샷이 없어요.</p>'}</div>`;
      // The slots always come in at once, so the tile moves on the tap. A picture that is not ready yet shimmers in its
      // slot and fades in when it is; usually it already is (see `warm`), and no shimmer shows.
      sw.querySelectorAll('.row img').forEach(img => { const ready = () => img.parentNode.classList.remove('wait'); img.decode().then(ready, ready); });
      // Its large files next, while the tile is small, put in place while it stands still (`sharpen`), so the
      // enlarging only has to grow pictures that are already there.
      warmApp(a).then(() => idle(() => warmApp(a, 'l').then(() => sharpen(a))));
    }
    if (state === 'c') warmApp(a, 'l').then(() => sharpen(a));
    sw.querySelector('.sh').innerHTML = `<b>${esc(a.name)}</b><span class="links">${a.store ? link(a.store, 'App Store', 'as') : ''}${a.support ? link(a.support, '고객 지원') : ''}${a.privacy ? link(a.privacy, '개인정보') : ''}</span>${a.shots.length ? `<button class="rb" data-a="size" aria-label="${state === 'c' ? '스크린샷 작게' : '스크린샷 크게'}">${state === 'c' ? '↘' : '↖'}</button>` : ''}<button class="rb" data-a="close" aria-label="닫기">×</button>`;
  };
  const start = byKey[new URLSearchParams(location.search).get('open')] ? new URLSearchParams(location.search).get('open') : 'home';
  const p = Phone(ph, {
    start, zoom: innerWidth < 760 ? 0.9 : 1, face: DATA.face, logo: DATA.logo,
    demos: Object.fromEntries(DATA.apps.map(a => [a.k, { view: a.demo, name: a.name }])),
    onChange: n => {
      document.querySelectorAll('[data-o]').forEach(t => t.classList.toggle('on', t.dataset.o === n));
      const nsel = byKey[n] ? n : null, next = !nsel ? 'a' : state === 'c' && byKey[n].shots.length ? 'c' : 'b'; // an app with no screenshots yet opens small
      const go = state === next ? (nsel !== sel ? 'bb' : next + next) : state + next;
      sel = nsel; state = next;
      render(go);
    },
  });
  // Back to the first page: the open app's own tile again, or the intro tile. Runs before the handler below, so a second tap does not reopen the app.
  document.addEventListener('click', e => {
    if (!sel || e.target.closest('a')) return;
    const a = e.target.closest('[data-o]');
    if ((a && a.dataset.o === sel) || (!a && e.target.closest('.hero'))) { e.stopPropagation(); p.open('home'); }
  }, true);
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-o]');
    if (!a || e.target.closest('a')) return;
    p.open(a.dataset.o);
    // On a phone the app tiles sit above the phone: bring them to the top so the phone and screenshots come into view.
    if (innerWidth < 760 && sel) box.querySelector('.app').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-o]')) { e.preventDefault(); e.target.click(); }
  });
  sw.addEventListener('click', e => {
    if (dragged || e.target.closest('a')) return;
    const b = e.target.closest('[data-a]');
    if (b && b.dataset.a === 'close') return p.open('home');
    if (b || (state === 'b' && e.target.closest('.row .sl'))) { const go = state === 'c' ? 'cb' : 'bc'; state = state === 'c' ? 'b' : 'c'; render(go); }
  });
  // Screenshots scroll sideways with a plain mouse wheel (eased), and can be dragged with the mouse.
  sw.addEventListener('wheel', e => {
    const row = e.target.closest('.row');
    if (!row || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const max = row.scrollWidth - row.clientWidth;
    if (max <= 0) return;
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? row.clientWidth : 1;
    const from = wheelTo ?? row.scrollLeft, to = Math.max(0, Math.min(max, from + e.deltaY * k));
    if (Math.abs(to - from) < 1) return; // at an end the page scrolls as usual
    e.preventDefault();
    const moving = wheelTo !== null;
    wheelTo = to;
    if (moving) return;
    const step = () => {
      if (wheelTo === null) return;
      const d = wheelTo - row.scrollLeft, before = row.scrollLeft;
      if (Math.abs(d) < 1) { row.scrollLeft = wheelTo; wheelTo = null; return; }
      row.scrollLeft += Math.sign(d) * Math.max(1, Math.abs(d) * 0.2);
      if (row.scrollLeft === before) { wheelTo = null; return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { passive: false });
  sw.addEventListener('pointerdown', e => {
    const row = e.target.closest('.row');
    if (!row || e.pointerType !== 'mouse' || e.button !== 0) return;
    e.preventDefault();
    const x0 = e.clientX, s0 = row.scrollLeft, z = parseFloat(main.style.zoom) || 1;
    let moved = false;
    wheelTo = null;
    const move = ev => {
      const dx = ev.clientX - x0;
      if (!moved && Math.abs(dx) > 4) { moved = true; row.classList.add('drag'); }
      if (moved) row.scrollLeft = s0 - dx / z;
    };
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      row.classList.remove('drag');
      if (moved) { dragged = true; setTimeout(() => { dragged = false; }, 0); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  // Drawn at one size and scaled to the window, so the proportions never change. Transitions are off while it is measured.
  const fit = () => {
    const wide = innerWidth > 760;
    document.body.classList.add('pre');
    hint.textContent = wide ? '왼쪽에서 앱을 골라 보세요' : '위에서 앱을 골라 보세요';
    hint.hidden = !DATA.apps.length; // nothing to pick while every app is hidden (make_site.ts)
    ph.style.zoom = wide ? 0.84 : 0.9;
    main.style.zoom = 1;
    const r = main.getBoundingClientRect();
    main.style.zoom = wide ? Math.max(1, Math.min(innerWidth / r.width, innerHeight / r.height, 1.5)) : 1;
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('pre')));
  };
  fit(); addEventListener('resize', fit);
  // First look, like Lego blocks (the user, 2026-12-02): each tile slides in from just outside the window on its own
  // lane and never through another. The intro comes down from the top, the app tiles from the left with the rightmost
  // first (꼬리표), so each stops beside the one before it, the phone from the right, the two bars together from below,
  // and the logo comes last. Each tile gets its start (--fx, --fy, in the page's unzoomed px) and its delay (--in).
  // A group (the two bars) moves as one block: every member starts the same distance away, the farthest member's.
  const lane = (els, dir, delay) => {
    const z = parseFloat(main.style.zoom) || 1, m = 24;
    const away = els.map(el => { const r = el.getBoundingClientRect(); return dir === 'l' ? Math.max(r.right, r.width) : dir === 'r' ? Math.max(innerWidth - r.left, r.width) : dir === 't' ? Math.max(r.bottom, r.height) : Math.max(innerHeight - r.top, r.height); });
    const d = (Math.max(...away) + m) / z * (dir === 'l' || dir === 't' ? -1 : 1);
    els.forEach(el => { el.style.setProperty('--fx', (dir === 'l' || dir === 'r' ? d : 0).toFixed(1) + 'px'); el.style.setProperty('--fy', (dir === 't' || dir === 'b' ? d : 0).toFixed(1) + 'px'); el.style.setProperty('--in', delay + 's'); });
  };
  // The page is hidden until now (html.wait, from the head), so it is never seen whole first and then again flying in.
  // The first look waits for the first view's fonts (at most a second), so no text changes shape on the way in. If the
  // head's 3 s limit has shown the page already, it stays as it is: no first look over a page that is up.
  const root = document.documentElement;
  const begin = () => {
    if (!root.classList.contains('wait')) return;
    fit();
    lane([document.querySelector('.hero')], 't', 0);
    lane([document.querySelector('.phone')], 'r', 0.2);
    [...box.children].forEach(row => [...row.querySelectorAll('.app, .next')].reverse().forEach((el, i) => lane([el], 'l', +(0.1 + i * 0.13).toFixed(2))));
    lane([...document.querySelectorAll('.bar')], 'b', 0.35);
    main.classList.add('intro');
    root.classList.remove('wait');
    setTimeout(() => main.classList.remove('intro'), 2100);
  };
  const fonts = document.fonts ? Promise.all([400, 600, 700].map(w => document.fonts.load(`${w} 16px "Pretendard vvy"`))).catch(() => {}) : Promise.resolve();
  Promise.race([fonts, new Promise(r => setTimeout(r, 1000))]).then(() => requestAnimationFrame(begin));
  // A pointer over a tile (or a finger on it, or keyboard focus) starts its screenshots before the tap lands.
  const ahead = e => { const t = e.target.closest && e.target.closest('[data-o]'); if (t && byKey[t.dataset.o]) warmApp(byKey[t.dataset.o]); };
  ['pointerover', 'touchstart', 'focusin'].forEach(ev => box.addEventListener(ev, ahead, { passive: true }));
  // Every app's small screenshots start loading, in tile order, once the page's own pictures and fonts are in (so they
  // do not hold up the icons or the type on a slow line), while the first look plays, so a first tap finds them ready
  // (not on Data Saver; there the tiles above still give a head start).
  const preload = () => { if (!(navigator.connection && navigator.connection.saveData)) DATA.apps.forEach(a => warmApp(a)); };
  if (document.readyState === 'complete') preload(); else addEventListener('load', preload, { once: true });
  // Tiles on springs (the user picked this from eight candidates, 2026-12-07), so the blocks of the first look stay
  // blocks: a mouse over a tile lifts it a little; a press pushes that tile in and its neighbours away, a press on the
  // floor sends a wave through all of them, nearer ones first, and each settles back with a small bounce. Only each
  // tile's `translate` and shadow move, so the layout and the first look (on `transform`) are left alone. A finger
  // counts only when it lifts without having moved (a scroll is not a press). Presses in the phone's demo and on the
  // screenshot row (which drags) leave the tiles still. Off when the system asks for less motion.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const TILE = '.hero, .app, .next, .bar, .phone, .shots'; // the page's tiles (not the demos' own .t)
    const blocks = [...main.querySelectorAll(TILE)];
    const tileOf = e => (e.target.closest && e.target.closest(TILE)) || null;
    const S = new Map(blocks.map(el => [el, { x: 0, y: 0, vx: 0, vy: 0, lift: 0, tr: '', sh: '' }]));
    const mouse = matchMedia('(hover: hover) and (pointer: fine)');
    let over = null, kicks = [], raf = 0, last = 0, down = null;
    const go = () => { if (!raf) raf = requestAnimationFrame(step); };
    const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    // Kicks are velocities in window px/s, each starting when the wave reaches its tile.
    const push = (x, y, hit) => {
      const now = performance.now(), [fx, fy] = hit ? centre(hit) : [x, y];
      for (const el of blocks) {
        if (!el.offsetWidth) continue;
        if (el === hit) { kicks.push({ el, vx: 0, vy: 70, at: now }); continue; }
        const [cx, cy] = centre(el), dx = cx - fx, dy = cy - fy, d = Math.hypot(dx, dy) || 1;
        const v = (hit ? 150 : 120) * Math.exp(-d / (hit ? 320 : 420));
        kicks.push({ el, vx: dx / d * v, vy: dy / d * v, at: now + d / 1.1 });
      }
      go();
    };
    function step(t) {
      raf = 0;
      const sec = Math.min(48, last ? t - last : 16) / 1000, now = performance.now(), z = parseFloat(main.style.zoom) || 1;
      last = t;
      kicks = kicks.filter(k => { if (k.at > now) return true; const s = S.get(k.el); s.vx += k.vx; s.vy += k.vy; return false; });
      let moving = kicks.length > 0;
      for (const el of blocks) {
        const s = S.get(el), up = el === over ? -2 : 0, lift = el === over ? 1 : 0;
        s.vx += (-260 * s.x - 15 * s.vx) * sec; s.vy += (-260 * (s.y - up) - 15 * s.vy) * sec;
        s.x += s.vx * sec; s.y += s.vy * sec;
        s.lift += (lift - s.lift) * (1 - Math.exp(-sec * 1000 / 110));
        if (Math.abs(s.x) + Math.abs(s.y - up) + Math.abs(s.vx) + Math.abs(s.vy) > .02 || Math.abs(s.lift - lift) > .005) moving = true;
        else { s.x = 0; s.y = up; s.vx = s.vy = 0; s.lift = lift; }
        const tr = Math.abs(s.x) + Math.abs(s.y) > .01 ? `${(s.x / z).toFixed(2)}px ${(s.y / z).toFixed(2)}px` : '';
        const sh = s.lift > .01 ? `0 ${(4 + 8 * s.lift).toFixed(1)}px ${(16 + 18 * s.lift).toFixed(1)}px rgba(17,22,40,${(.1 * s.lift).toFixed(3)})` : '';
        if (s.tr !== tr) el.style.translate = s.tr = tr;
        if (s.sh !== sh) el.style.boxShadow = s.sh = sh;
      }
      if (moving) go(); else last = 0;
    }
    const still = e => e.target.closest && e.target.closest('#p, .sw .row');
    main.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && mouse.matches) { over = tileOf(e); go(); } });
    main.addEventListener('pointerleave', () => { over = null; go(); });
    addEventListener('pointerdown', e => {
      if (e.button || still(e)) return;
      const hit = tileOf(e);
      if (e.pointerType === 'mouse') push(e.clientX, e.clientY, hit);
      else down = { x: e.clientX, y: e.clientY, at: performance.now(), hit };
    }, { passive: true });
    addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10 && performance.now() - down.at < 600) push(down.x, down.y, down.hit); down = null; }, { passive: true });
    addEventListener('pointercancel', () => { down = null; });
  }
})();

// The dawn floor (the user's pick of six colour candidates, 2026-12-08). Where the pointer is does not matter, only that it
// moves: each colour sits on its own slow loop (its own size, direction and pace) and always flows a little; moving
// the mouse, or a finger, winds every loop on at once by how far it moved, which then eases back to the slow flow in
// about three seconds. Off under reduced motion (the colours then stay put). Style in style.css (#dawn).
(() => {
  const dawn = document.createElement('div');
  dawn.id = 'dawn';
  dawn.setAttribute('aria-hidden', 'true');
  dawn.innerHTML = '<i class="d1"><b></b></i><i class="d2"><b></b></i><i class="d3"><b></b></i>';
  document.body.prepend(dawn);
  // [layer, loop width and height (share of the window), pace, start]; a negative pace turns the other way
  const loops = [['.d1', 0.24, 0.18, 1, 0], ['.d2', 0.2, 0.24, -0.8, 2.1], ['.d3', 0.26, 0.15, 0.65, 4.2]].map(([q, ...v]) => [dawn.querySelector(q), ...v]);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const IDLE = 0.00011; // radians a millisecond: the slowest loop turns once in about a minute
  let phase = 0, speed = 0, run = 0, last = 0, px = null, py = null;
  const place = () => {
    const w = innerWidth, h = innerHeight;
    for (const [el, ax, ay, pace, start] of loops) {
      const a = phase * pace + start;
      el.style.transform = `translate3d(${(Math.cos(a) * ax * w).toFixed(1)}px, ${(Math.sin(a * 1.3) * ay * h).toFixed(1)}px, 0) scale(${(1 + Math.sin(a * 0.7) * 0.06).toFixed(3)})`;
    }
  };
  const step = now => {
    const dt = Math.min(48, now - (last || now)); last = now;
    phase += (IDLE + speed) * dt;
    speed *= Math.pow(0.975, dt / 16.7);
    place();
    run = still.matches ? (last = 0) : requestAnimationFrame(step);
  };
  const start = () => { if (!run && !still.matches) run = requestAnimationFrame(step); };
  addEventListener('pointermove', e => {
    if (px !== null) speed = Math.min(0.004, speed + Math.hypot(e.clientX - px, e.clientY - py) * 0.000012);
    px = e.clientX; py = e.clientY;
    start();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { px = py = null; });
  still.addEventListener('change', start);
  place();
  start();
})();
