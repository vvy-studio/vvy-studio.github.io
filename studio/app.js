// vvy studio's home page: picking an app grows its tile, shortens the phone and brings its store screenshots in under
// it; every change is the page's own tiles resizing and pushing each other. Copied to studio/app.js by scripts/make_site.ts,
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
  const render = go => {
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
      sw.innerHTML = `<div class="sh"></div><div class="row" style="--d0:${go === 'ab' ? .34 : .1}s">${a.shots.length ? a.shots.map((s, i) => `<img class="in" style="--i:${i}" src="${esc(s)}" alt="${esc(a.name)} 스크린샷 ${i + 1}" draggable="false">`).join('') : '<p class="none">아직 만드는 중이라 스크린샷이 없어요.</p>'}</div>`;
    }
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
    if (b || (state === 'b' && e.target.closest('.row img'))) { const go = state === 'c' ? 'cb' : 'bc'; state = state === 'c' ? 'b' : 'c'; render(go); }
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
    ph.style.zoom = wide ? 0.84 : 0.9;
    main.style.zoom = 1;
    const r = main.getBoundingClientRect();
    main.style.zoom = wide ? Math.max(1, Math.min(innerWidth / r.width, innerHeight / r.height, 1.5)) : 1;
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('pre')));
  };
  fit(); addEventListener('resize', fit);
  // First look, in order: intro tile, phone tile, app tiles, then the two bars.
  const order = [document.querySelector('.hero'), document.querySelector('.phone'), ...box.querySelectorAll('.t'), ...document.querySelectorAll('.bar')];
  order.forEach((el, i) => el.style.setProperty('--in', (i * 0.06).toFixed(2) + 's'));
  main.classList.add('intro');
  setTimeout(() => main.classList.remove('intro'), 2000);
})();
