// A small phone on vvy studio's home page that runs each app's tiny demo; copied to studio/phone.js by scripts/make_site.ts.
// Phone(el, { start, zoom, face, logo, demos: { key: { view: 'sc' | 'on' | 'ob' | 'pt' | '', name } }, onChange }) → { open(key) }.
// Its first screen is the studio's logo (`logo`, an SVG as text; without it, the studio's name).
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
.ph-logo svg { display: block; width: 124px; height: auto; }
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
.ph-ob { background: #F4F5F7; }
.ob-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px; }
.ob-n { font-size: 12px; font-weight: 700; color: #2457F5; }
.ob-pass { border-radius: 14px; padding: 10px 14px 12px; color: #fff; background: linear-gradient(135deg, #2545AD, #4A6CD9); box-shadow: 0 6px 16px rgba(37,69,173,0.22); }
.ob-k { font-size: 9px; letter-spacing: .12em; font-weight: 600; opacity: .8; }
.ob-route { display: flex; align-items: center; gap: 8px; margin-top: 2px; }
.ob-route b { font-size: 24px; font-weight: 800; letter-spacing: .02em; }
.ob-route i { flex: 1; display: grid; place-items: center; height: 16px; background: linear-gradient(rgba(255,255,255,.45), rgba(255,255,255,.45)) center / 100% 1px no-repeat; }
.ob-route svg { width: 16px; height: 16px; fill: #fff; transform: rotate(90deg); }
.ob-list { margin-top: 10px; background: #fff; border-radius: 14px; overflow: hidden; }
.ob-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 12px; border: 0; border-top: 1px solid #EEF0F3; background: none; font-size: 12.5px; text-align: left; cursor: pointer; }
.ob-row:first-child { border-top: 0; }
.ob-c { position: relative; width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid #C5CAD3; flex: none; transition: background .15s, border-color .15s; }
.ob-row.on .ob-c { background: #0E1116; border-color: #0E1116; }
.ob-row.on .ob-c::after { content: ""; position: absolute; left: 5px; top: 2px; width: 4px; height: 8px; border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg); }
.ob-row.on .ob-t { color: #9AA1AE; }
.ob-row em { font-style: normal; font-size: 10.5px; font-weight: 700; margin-right: 6px; }
.ob-row .dont { color: #C9333A; }
.ob-row .do { color: #2457F5; }
.ph-pt { background: #F5F8FC; }
.pt-tag { position: relative; height: 84px; border-radius: 20px; padding: 11px 16px; color: #59606A; background: linear-gradient(135deg, #F6F7F9, #C6CBD2 24%, #F1F3F5 48%, #B6BCC5 74%, #E5E8EC); box-shadow: inset 2px 2px 3px rgba(255,255,255,.34), inset -2px -3px 4px rgba(0,0,0,.13), 0 8px 18px rgba(30,35,45,.16); }
.pt-tag b { display: block; font-size: 26px; font-weight: 800; line-height: 1.2; letter-spacing: -.02em; text-shadow: 0 1px 0 rgba(255,255,255,.7); }
.pt-tag span { font-size: 11px; font-weight: 600; }
.pt-dog { position: absolute; right: 8px; bottom: -12px; width: 64px; height: auto; }
.pt-sw { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 12px; padding: 9px 14px; border: 0; border-radius: 16px; background: #fff; font: inherit; font-size: 13px; font-weight: 700; color: inherit; text-align: left; cursor: pointer; box-shadow: 0 0 0 .5px rgba(16,24,40,.06), 0 4px 14px rgba(16,24,40,.06); }
.pt-sw i { position: relative; flex: none; width: 40px; height: 24px; border-radius: 12px; background: #E3E6EB; transition: background .2s; }
.pt-sw i::after { content: ""; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,.18); transition: transform .2s; }
.pt-see { margin-top: 8px; padding: 8px 14px 9px; border-radius: 16px; background: #fff; box-shadow: 0 0 0 .5px rgba(16,24,40,.06), 0 4px 14px rgba(16,24,40,.06); transition: background .2s; }
.pt-k { font-size: 10.5px; color: #9AA1AC; }
.pt-h { font-size: 13px; font-weight: 700; margin-top: 2px; }
.pt-p { font-size: 11.5px; color: #5F6672; }
.ph-pt.lost .pt-sw i { background: #F0567A; }
.ph-pt.lost .pt-sw i::after { transform: translateX(16px); }
.ph-pt.lost .pt-see { background: #FFE3EC; }
.ph-pt.lost .pt-h { color: #B02E56; }
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const stops = [[0, [46, 108, 245]], [25, [127, 163, 242]], [50, [223, 208, 195]], [75, [247, 169, 130]], [100, [251, 58, 56]]];
  const col = d => { for (let i = 1; i < stops.length; i++) { const [a, ca] = stops[i - 1], [b, cb] = stops[i]; if (d <= b) { const t = (d - a) / (b - a); return 'rgb(' + ca.map((v, k) => Math.round(v + (cb[k] - v) * t)).join(',') + ')'; } } };
  // 꼬리표's puppy (petnote/src/components/pet-avatar.tsx: DieCutDog), cut out of a sticker sheet with a white edge.
  const ears = '<ellipse cx="27" cy="46" rx="12" ry="21" transform="rotate(18 27 46)"/><ellipse cx="73" cy="46" rx="12" ry="21" transform="rotate(-18 73 46)"/><ellipse cx="50" cy="57" rx="26" ry="25"/>';
  const dog = `<svg class="pt-dog" viewBox="-9 -2 118 108" aria-hidden="true"><g transform="translate(0 5)" stroke-linejoin="round"><g fill="rgba(16,24,40,.05)" stroke="rgba(16,24,40,.05)" stroke-width="19">${ears}</g><g fill="rgba(16,24,40,.06)" stroke="rgba(16,24,40,.06)" stroke-width="15">${ears}</g></g><g fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round">${ears}</g>`
    + '<g fill="#B08159"><ellipse cx="27" cy="46" rx="12" ry="21" transform="rotate(18 27 46)"/><ellipse cx="73" cy="46" rx="12" ry="21" transform="rotate(-18 73 46)"/></g><ellipse cx="50" cy="57" rx="26" ry="25" fill="#E6C49B"/><ellipse cx="50" cy="69" rx="13" ry="9.5" fill="#F7E7D2"/>'
    + '<g fill="#F4A9A0" opacity=".75"><ellipse cx="33" cy="63" rx="5.5" ry="3.4"/><ellipse cx="67" cy="63" rx="5.5" ry="3.4"/></g><g fill="#2A2522"><circle cx="40" cy="54" r="3.2"/><circle cx="60" cy="54" r="3.2"/><ellipse cx="50" cy="64" rx="4.8" ry="3.5"/></g><g fill="#fff"><circle cx="41.2" cy="52.8" r="1"/><circle cx="61.2" cy="52.8" r="1"/></g>'
    + '<path d="M50 67.5v2.5M50 70c-1.5 2.4-4 2.8-6 1.6M50 70c1.5 2.4 4 2.8 6 1.6" stroke="#2A2522" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
  window.Phone = function (el, opts = {}) {
    const demos = opts.demos || {};
    el.classList.add('ph');
    if (opts.zoom) el.style.zoom = opts.zoom;
    el.innerHTML = `<div class="ph-s"><span class="ph-time">9:41</span><div class="ph-island"></div>
<div class="ph-v ph-home" data-v="home"><span class="ph-logo">${opts.logo || 'vvy studio'}</span></div>
<div class="ph-v ph-sc" data-v="sc"><p class="ph-t">Stage 1</p><p class="ph-ask">고양이를 끌어서 세 칸을 채워 보세요.</p>
<div class="ph-board"><span class="ph-clue">3</span><div class="ph-track"><div class="ph-cat"><div class="ph-head"></div></div></div></div><p class="ph-ok"></p></div>
<div class="ph-v ph-on" data-v="on"><p class="ph-date"></p><p class="ph-t">오늘 마음은 몇 도였어?</p>
<p class="ph-deg"></p><div class="ph-mood"><div class="ph-knob"></div></div><div class="ph-week"></div></div>
<div class="ph-v ph-ob" data-v="ob"><div class="ob-top"><p class="ph-t">일본 여행</p><span class="ob-n"></span></div>
<div class="ob-pass"><span class="ob-k">TRAVEL PASS · JPN</span><div class="ob-route"><b>KOR</b><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg></i><b>JPN</b></div></div>
<div class="ob-list"><button class="ob-row"><span class="ob-c"></span><span class="ob-t"><em class="dont">금지</em>슈도에페드린 감기약</span></button><button class="ob-row"><span class="ob-c"></span><span class="ob-t"><em class="dont">금지</em>육포·소시지</span></button><button class="ob-row"><span class="ob-c"></span><span class="ob-t"><em class="do">할 일</em>Visit Japan Web 등록</span></button></div></div>
<div class="ph-v ph-pt" data-v="pt"><div class="pt-tag"><b>보리</b><span>푸들 · 3살 · 4.2kg</span>${dog}</div>
<button class="pt-sw" aria-pressed="false">분실 모드<i></i></button>
<div class="pt-see"><p class="pt-k">이름표를 찍은 사람이 보는 화면</p><p class="pt-h"></p><p class="pt-p"></p></div></div>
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
    // Onboarding: tick off what to check before leaving for Japan.
    const rows = [...el.querySelectorAll('.ob-row')], count = q('.ob-n');
    const tally = () => { const n = rows.filter(r => r.classList.contains('on')).length; count.textContent = n === rows.length ? '다 챙겼어요!' : `${n}/${rows.length}`; };
    rows.forEach(r => r.onclick = () => { r.classList.toggle('on'); tally(); });
    tally();
    // 꼬리표: 분실 모드 changes what someone who taps the name tag sees.
    const pt = q('.ph-pt'), sw = q('.pt-sw');
    const lost = on => {
      pt.classList.toggle('lost', on); sw.setAttribute('aria-pressed', on);
      q('.pt-h').textContent = on ? '보리를 찾고 있어요' : '이름과 사진만 보여요';
      q('.pt-p').textContent = on ? '심장약을 먹고 있어요 · 사례금 10만 원' : '전화번호와 주소는 보이지 않아요';
    };
    sw.onclick = () => lost(!pt.classList.contains('lost'));
    lost(false);
    open(opts.start || 'home');
    return { open };
  };
})();
