// A small phone on vvy studio's home page that runs each app's tiny demo; copied to studio/phone.js by scripts/make_site.ts.
// Phone(el, { start, zoom, face, demos: { key: { view: 'sc' | 'on' | '', name } }, onChange }) → { open(key) }.
// Its first screen is the studio's name (a text stand-in until the studio has a logo).
(function () {
  const css = `
.ph { width: 300px; height: 620px; border-radius: 46px; background: #1C1E23; padding: 6px; box-shadow: 0 0 0 1px rgba(0,0,0,.55), 0 18px 40px rgba(20,24,40,.10), 0 2px 6px rgba(20,24,40,.06); flex: none; user-select: none; -webkit-user-select: none; }
.ph-s { position: relative; height: 100%; border-radius: 40px; background: #fff; overflow: hidden; font-size: 14px; line-height: 1.5; color: #16181C; }
.ph-island { position: absolute; z-index: 5; top: 10px; left: 50%; width: 84px; height: 24px; margin-left: -42px; border-radius: 12px; background: #16181C; }
.ph-time { position: absolute; z-index: 5; top: 13px; left: 28px; font-size: 13px; font-weight: 600; }
.ph-v { position: absolute; inset: 0; padding: 56px 18px 40px; opacity: 0; transform: scale(0.94); pointer-events: none; transition: opacity .22s, transform .22s; }
.ph-v.on { opacity: 1; transform: none; pointer-events: auto; }
.ph-home { display: grid; place-content: center; }
.ph-logo { font-size: 30px; font-weight: 800; letter-spacing: -0.035em; }
.ph-soon { display: grid; align-content: center; justify-items: center; text-align: center; }
.ph-soon .ph-ask { margin: 6px 0 0; }
.ph-bar { position: absolute; z-index: 6; left: 50%; bottom: 8px; width: 110px; height: 22px; margin-left: -55px; border: 0; background: none; cursor: pointer; }
.ph-bar::after { content: ""; display: block; width: 100%; height: 5px; border-radius: 3px; background: #16181C; margin-top: 9px; }
.ph-sc { background: linear-gradient(180deg, #CFE8FB, #EAF5FE 60%); }
.ph-t { font-weight: 800; font-size: 17px; }
.ph-ask { color: #4C5560; font-size: 12.5px; margin: 2px 0 22px; }
.ph-board { display: grid; grid-template-columns: 24px 1fr; align-items: center; background: #fff; border-radius: 16px; padding: 16px 12px 16px 6px; box-shadow: 0 6px 16px rgba(40,90,140,0.10); }
.ph-clue { font-weight: 800; font-size: 17px; text-align: center; color: #3A2A20; }
.ph-track { position: relative; height: 54px; border-radius: 8px; background: repeating-linear-gradient(90deg, #EAF2FA 0 25%, #F4F8FC 25% 50%); touch-action: none; cursor: grab; }
.ph-cat { position: absolute; left: 5px; top: 9px; height: 36px; border-radius: 18px; background: #F6A23C repeating-linear-gradient(90deg, transparent 0 16px, #E9862A 16px 23px); transition: width .12s; }
.ph-head { position: absolute; right: -9px; top: -6px; width: 48px; height: 41px; background: 0 0 / 383px 41px no-repeat; }
.ph-ok { margin-top: 14px; font-size: 13px; font-weight: 700; color: #C2500F; min-height: 20px; text-align: center; }
.ph-on .ph-date { font-size: 12.5px; color: #6A707C; }
.ph-deg { font-size: 46px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.1; margin: 14px 0 10px; }
.ph-mood { position: relative; height: 52px; border-radius: 26px; background: linear-gradient(90deg, #2E6CF5, #7FA3F2 25%, #DFD0C3 50%, #F7A982 75%, #FB3A38); touch-action: none; cursor: pointer; }
.ph-knob { position: absolute; top: 6px; width: 40px; height: 40px; margin-left: -20px; border-radius: 50%; border: 4px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.18); }
.ph-week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; margin-top: 16px; }
.ph-week span { aspect-ratio: 1; border-radius: 8px; font-size: 9.5px; padding: 3px 5px; color: #111; }
.ph-week .t { outline: 2px solid #111; outline-offset: 2px; }
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const stops = [[0, [46, 108, 245]], [25, [127, 163, 242]], [50, [223, 208, 195]], [75, [247, 169, 130]], [100, [251, 58, 56]]];
  const col = d => { for (let i = 1; i < stops.length; i++) { const [a, ca] = stops[i - 1], [b, cb] = stops[i]; if (d <= b) { const t = (d - a) / (b - a); return 'rgb(' + ca.map((v, k) => Math.round(v + (cb[k] - v) * t)).join(',') + ')'; } } };
  window.Phone = function (el, opts = {}) {
    const demos = opts.demos || {};
    el.classList.add('ph');
    if (opts.zoom) el.style.zoom = opts.zoom;
    el.innerHTML = `<div class="ph-s"><span class="ph-time">9:41</span><div class="ph-island"></div>
<div class="ph-v ph-home" data-v="home"><span class="ph-logo">vvy studio</span></div>
<div class="ph-v ph-sc" data-v="sc"><p class="ph-t">Stage 1</p><p class="ph-ask">고양이를 끌어서 세 칸을 채워 보세요.</p>
<div class="ph-board"><span class="ph-clue">3</span><div class="ph-track"><div class="ph-cat"><div class="ph-head"></div></div></div></div><p class="ph-ok"></p></div>
<div class="ph-v ph-on" data-v="on"><p class="ph-date"></p><p class="ph-t">오늘 마음은 몇 도였어?</p>
<p class="ph-deg"></p><div class="ph-mood"><div class="ph-knob"></div></div><div class="ph-week"></div></div>
<div class="ph-v ph-soon" data-v="soon"><p class="ph-t"></p><p class="ph-ask">맛보기를 준비하고 있어요.</p></div>
<button class="ph-bar" aria-label="처음 화면으로"></button></div>`;
    const q = s => el.querySelector(s);
    const open = n => {
      const d = demos[n], v0 = n === 'home' ? 'home' : d && d.view ? d.view : 'soon';
      if (v0 === 'soon') q('.ph-soon .ph-t').textContent = d ? d.name : '';
      el.querySelectorAll('.ph-v').forEach(v => v.classList.toggle('on', v.dataset.v === v0));
      el.dataset.view = n;
      opts.onChange && opts.onChange(n);
    };
    q('.ph-bar').onclick = () => open('home');
    // Stretch Cat: drag the cat to three cells.
    if (opts.face) q('.ph-head').style.backgroundImage = `url(${opts.face})`;
    let cells = 2;
    const track = q('.ph-track'), cat = q('.ph-cat'), ok = q('.ph-ok');
    const drawCat = () => { cat.style.width = `calc(${cells * 25}% - 10px)`; ok.textContent = cells === 3 ? '딱 맞았어요!' : ''; };
    drawCat();
    track.addEventListener('pointerdown', e => {
      track.setPointerCapture(e.pointerId);
      const move = ev => { const r = track.getBoundingClientRect(); cells = Math.max(1, Math.min(4, Math.round((ev.clientX - r.left) / r.width * 4))); drawCat(); };
      move(e); track.onpointermove = move; track.onpointerup = () => track.onpointermove = null;
    });
    // 그날의 온도: the bar colours today's tile; the week is the real last seven days.
    const now = new Date(), day = i => new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    q('.ph-date').textContent = `${now.getMonth() + 1}월 ${now.getDate()}일 ${'일월화수목금토'[now.getDay()]}요일`;
    const mood = q('.ph-mood'), knob = q('.ph-knob'), deg = q('.ph-deg'), week = q('.ph-week');
    week.innerHTML = [38, 55, 61, 47, 80, 66].map((d, i) => `<span style="background:${col(d)}">${day(6 - i).getDate()}</span>`).join('') + `<span class="t">${now.getDate()}</span>`;
    const today = week.lastChild;
    const set = d => { knob.style.left = `calc(26px + (100% - 52px) * ${d / 100})`; knob.style.background = col(d); deg.textContent = d + '°'; today.style.background = col(d); };
    set(72);
    mood.addEventListener('pointerdown', e => {
      mood.setPointerCapture(e.pointerId);
      const move = ev => { const r = mood.getBoundingClientRect(); set(Math.round(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width * 1.16 - 0.08)) * 100)); };
      move(e); mood.onpointermove = move; mood.onpointerup = () => mood.onpointermove = null;
    });
    open(opts.start || 'home');
    return { open };
  };
})();
