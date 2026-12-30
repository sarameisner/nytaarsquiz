/* =========================================================
   NYTÅRSQUIZ – FUNKTIONALITET
   ========================================================= */
(() => {
  'use strict';

  const Q = window.QUIZ;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s ?? '').trim().toLowerCase();
  const PASTEL = ['#ffd3ea', '#c9b3ff', '#a8e6ff', '#e6ffb3', '#ffe0b8', '#ffc2cf'];
  const stage = $('#stage'), screen = $('#screen'), overlay = $('#overlay'), bar = $('#bar'), wipe = $('#wipe');
  const KEY = 'nytaarsquiz-v5';
  // Unik nøgle pr. spørgsmål (to spørgsmål kan have samme tekst)
  const qkey = q => q.id || ('q' + Q.questions.indexOf(q) + ':' + q.question);
  const heart = (cls = '', style = '') => `<svg class="heart ${cls}" style="${style}" viewBox="0 0 100 92" aria-hidden="true"><use href="#heart"/></svg>`;
  /* ---- visuelt løft: highlighter, pile, stickers ---- */
  const hl = (t, i = 0) => esc(t).replace(/([^\s]+?)([?!.]*)$/, (m, w, p) => `<mark class="hl c${i % 3}">${w}</mark>${p}`);
  const letters = t => esc(t).split(' ').map((w, wi, arr) => `<span class="w">${[...w].map((c, ci) => `<i style="--k:${wi * 4 + ci}">${c}</i>`).join('')}</span>`).join(' ');
  const lookOf = q => q.look || (/instagram/i.test(q.question) ? 'insta' : /facebook/i.test(q.question) ? 'fb' : q.rich ? 'rich' : q.round === 'cosmic' ? 'cosmic' : '');
  const ARROWS = [
    'M10 60 C 60 10, 140 10, 190 50 M190 50 l-28 -4 M190 50 l-10 -26',
    'M12 70 C 70 100, 150 86, 190 24 M190 24 l-26 8 M190 24 l0 27',
    'M20 12 C 30 70, 100 100, 180 88 M180 88 l-24 -14 M180 88 l-26 12'
  ];
  const arrow = (cls, n) => `<svg class="dz arrow ${cls}" viewBox="0 0 200 110" aria-hidden="true"><path d="${ARROWS[n % 3]}" pathLength="1"/></svg>`;
  const PIN = {
    insta: '<i class="pin pin-insta"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.7 2.7 5 6.3 5c2.2 0 3.4 1.3 4.1 2.4h3.2C14.3 6.3 15.5 5 17.7 5c3.6 0 5.4 3.7 3.9 6.9C19.5 16.4 12 21 12 21z" fill="#fff"/></svg></i>',
    fb: '<i class="pin pin-fb"><svg viewBox="0 0 24 24"><path d="M7 21H4V10h3zm2 0V10l4.6-7c1.5 0 2.4 1.1 2 2.6L14.8 9H20a2 2 0 0 1 2 2.3l-1.3 7.6A2.5 2.5 0 0 1 18.3 21z" fill="#fff"/></svg></i>',
    snap: '<i class="pin pin-snap"><svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" fill="#1a1a1a"/></svg></i>',
    rich: '<i class="pin pin-rich">$</i>',
    holo: '<i class="pin pin-holo"><svg viewBox="0 0 100 100"><use href="#star" fill="url(#gLav)"/></svg></i>'
  };
  // skiftevis spejlvendt komposition for spørgsmål med ét billede
  const FLIP = new Map(); { let n = 0; Q.questions.forEach(q => { if ((q.images || []).length === 1 && !q.video && !q.mystery && !q.double && q.type !== 'vote') FLIP.set(q, n++ % 2 === 1); }); }
  const star = (cls = '', style = '', fill = 'gStar') => `<svg class="star ${cls}" style="${style}" viewBox="0 0 100 100" aria-hidden="true"><use href="#star" fill="url(#${fill})"/></svg>`;

  /* =========================================================
     SLIDES
     ========================================================= */
  const rounds = Object.fromEntries((Q.rounds || []).map(r => [r.id, r]));
  const slides = [{ kind: 'start' }];
  let lastRound = null, roundNo = 0;
  (Q.questions || []).forEach(q => {
    if (!Q.flat && q.round && q.round !== lastRound && rounds[q.round]) {
      lastRound = q.round; roundNo++;
      slides.push({ kind: 'round', r: rounds[q.round], no: roundNo });
    }
    slides.push({ kind: q.type === 'vote' ? 'vote' : q.type === 'interlude' ? 'inter' : 'q', q });
  });
  slides.push({ kind: 'final' });
  slides.forEach(s => {
    if (!s.q) return;
    const grp = x => x.type === 'vote' ? 'v' : x.round === 'bonus' ? 'm' : 'q';
    const same = Q.flat ? Q.questions.filter(x => x.type !== 'interlude' && grp(x) === grp(s.q)) : Q.questions.filter(x => x.round === s.q.round && x.type !== 'interlude');
    s.n = same.indexOf(s.q) + 1; s.of = same.length;
  });

  /* =========================================================
     TILSTAND (gemmes i browseren)
     ========================================================= */
  let state;
  const fresh = () => ({
    slide: 0,
    teams: (Q.teams || []).map((t, i) => ({ id: 't' + i, name: t.name })),
    teamOf: Object.fromEntries((Q.teams || []).flatMap((t, i) => (t.members || []).map(m => [m, 't' + i]))),
    awards: {}, ml: {}, adjust: {}, rev: {}, mys: {}
  });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const cur = () => slides[state.slide];

  /* hold og point */
  const teamExists = id => state.teams.some(t => t.id === id);
  const entityOf = p => teamExists(state.teamOf[p]) ? state.teamOf[p] : 'p:' + p;
  function entities() {
    const list = state.teams.map(t => ({ id: t.id, name: t.name || 'Hold', members: Q.players.filter(p => state.teamOf[p] === t.id) })).filter(e => e.members.length);
    Q.players.filter(p => !teamExists(state.teamOf[p])).forEach(p => list.push({ id: 'p:' + p, name: p, members: [p], solo: true }));
    return list;
  }
  function scores() {
    const s = {};
    entities().forEach(e => { s[e.id] = state.adjust[e.id] || 0; });
    (Q.questions || []).forEach(q => {
      const k = qkey(q);
      (state.awards[k] || []).forEach(id => { if (id in s) s[id] += q.double ? 2 : 1; });
      const v = state.ml[k];
      if (v && v.length) new Set(v.flatMap(t => t.split(' & ')).map(entityOf)).forEach(id => { if (id in s) s[id] += q.penalty ?? -1; });
    });
    return s;
  }
  const ranking = () => { const sc = scores(); return entities().map(e => ({ ...e, score: sc[e.id] })).sort((a, b) => b.score - a.score); };

  /* =========================================================
     SKALERING, LYD, KONFETTI
     ========================================================= */
  const fit = () => { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(-50%,-50%) scale(${s})`; };
  addEventListener('resize', fit);

  let ac, sound = true;
  function tone(f, d = .12, type = 'square', vol = .06, when = 0, to) {
    if (!sound) return;
    try {
      ac = ac || new AudioContext();
      const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .05);
    } catch (e) {}
  }
  const sfx = {
    blip: () => tone(880, .06, 'triangle', .04),
    start: () => tone(440, .25, 'triangle', .08, 0, 990),
    tick: () => tone(1250, .05, 'square', .05),
    buzz: () => { tone(150, .9, 'sawtooth', .12); tone(157, .9, 'sawtooth', .1); },
    reveal: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .28, 'triangle', .09, i * .08)),
    whoosh: () => tone(300, .35, 'sine', .05, 0, 1400),
    horn: () => [523, 659, 784].forEach(f => { tone(f, .4, 'square', .05); tone(f, .45, 'square', .05, .45); }),
    drum: n => { for (let i = 0; i < n; i++) tone(90 + Math.random() * 30, .07, 'triangle', .14, i * .055); },
    wah: () => { [392, 370, 349].forEach((f, i) => tone(f, .35, 'sawtooth', .08, i * .4)); tone(330, 1.1, 'sawtooth', .09, 1.2, 220); },
    fanfare: () => [[523, 0], [523, .15], [523, .3], [698, .45], [880, .75], [784, 1], [1047, 1.25]].forEach(([f, w]) => { tone(f, .35, 'square', .05, w); tone(f / 2, .35, 'triangle', .07, w); })
  };

  const confetti = (() => {
    const cx = $('#fx').getContext('2d'), P = [], cols = ['#ff6fb5', '#ff1f4b', '#c6ff3d', '#a8e6ff', '#c9b3ff', '#ffffff', '#dfe2ef'];
    let raf = 0, rain = 0;
    const add = (x, y, vx, vy) => P.push({ x, y, vx, vy, r: Math.random() * 6, vr: (Math.random() - .5) * .3, w: 10 + Math.random() * 12, h: 6 + Math.random() * 8, c: cols[Math.random() * cols.length | 0], t: 0, st: Math.random() < .18 });
    function starPath(r) { cx.beginPath(); cx.moveTo(0, -r); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 - Math.PI / 2, b = a + Math.PI / 2; cx.quadraticCurveTo(Math.cos(a + Math.PI / 4) * r * .14, Math.sin(a + Math.PI / 4) * r * .14, Math.cos(b) * r, Math.sin(b) * r); } cx.closePath(); cx.fill(); }
    function loop() {
      cx.clearRect(0, 0, 1920, 1080);
      if (rain > 0) { rain--; add(Math.random() * 1920, -20, (Math.random() - .5) * 2, 2 + Math.random() * 3); add(Math.random() * 1920, -20, 0, 3); }
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.vy += .18; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.t++;
        if (p.y > 1100 || p.t > 520) { P.splice(i, 1); continue; }
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
        if (p.st) starPath(p.w * .9); else { cx.scale(1, Math.cos(p.t * .1)); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
        cx.restore();
      }
      raf = P.length || rain ? requestAnimationFrame(loop) : 0;
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(loop); };
    return {
      burst(n, x, y, f = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = (4 + Math.random() * 11) * f; add(x, y, Math.cos(a) * s, Math.sin(a) * s - 6); } go(); },
      at(el, n = 70) { if (!el) return; const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = 1920 / sr.width; this.burst(n, (r.left + r.width / 2 - sr.left) * k, (r.top + r.height / 2 - sr.top) * k); },
      party() { [[0, 1], [1920, -1]].forEach(([x, d]) => { for (let i = 0; i < 130; i++) add(x, 1080, d * (6 + Math.random() * 13), -(18 + Math.random() * 15)); }); rain = 700; go(); },
      stop() { P.length = 0; rain = 0; cx.clearRect(0, 0, 1920, 1080); }
    };
  })();

  /* =========================================================
     BYGGEKLODSER
     ========================================================= */
  const photo = i => (Q.photos || [])[i % Math.max(1, (Q.photos || []).length)];
  const finFrames = start => { const f = Q.finalePhotos || []; return f.length ? f.slice(start, start + 4).map((src, j) => `<div class="frame f${j + 1} popin" style="--i:${j + 2}"><img src="${esc(src)}" alt="" decoding="async"></div>`).join('') : frames(start ? [3, 5, 8, 11] : [1, 6, 2, 9]); };
  const frames = idx => (Q.photos || []).length ? idx.map((i, j) => `<div class="frame f${j + 1} popin" style="--i:${j + 2}"><img src="${esc(photo(i))}" alt="" decoding="async"></div>`).join('') : '';
  const timerHtml = `<div class="timer" id="timer"><svg viewBox="0 0 164 164"><circle class="bg" cx="82" cy="82" r="66"/><circle class="fg" id="ring" cx="82" cy="82" r="66" pathLength="1"/></svg><div class="num" id="num"></div></div>`;
  const answers = q => [].concat(q.answer ?? []).map(norm).filter(Boolean);
  const shot = (src, i, n, orig) => { const r = `--r:${n > 1 ? [-2, 1.5, -1, 2][i % 4] : -1}deg`; return `<figure class="shot popin" style="--i:${i + 2}"><img src="${esc(src)}" alt="Billede ${i + 1}" data-zoom="${esc(src)}" style="${r}">${orig ? `<img class="orig" src="${esc(orig)}" alt="Original ${i + 1}" data-zoom="${esc(orig)}" style="${r}">` : ''}<i class="tape"></i></figure>`; };
  function head(s) {
    const r = s.q.round && rounds[s.q.round];
    return `<header class="folio in"><span class="mast">Nytårsquiz <i>${esc((Q.kicker || '').replace(/\D+/g, '') || '')}</i></span>${r && !Q.flat ? `<span class="sec">${esc(r.name)}</span>` : ''}<span class="pg">${s.q.round === 'bonus' ? '<em>Bonusrunde</em>' : `${s.n} <em>/ ${s.of}</em>`}</span></header>${s.q.double ? '<span class="dbl">2× point</span>' : ''}`;
  }
  const kick = (s, txt) => `<div class="kick in">${esc(txt || (s.q && s.q.round === 'bonus' ? 'Bonusrunde · Ekstra point' : 'Spørgsmål ' + s.n))}</div>`;
  const ital = t => esc(t).replace(/\begentlig\b/i, m => `<em>${m}</em>`);
  const isRev = q => !!state.rev[qkey(q)];

  /* =========================================================
     SKÆRME
     ========================================================= */
  const views = {
    start: () => `<section class="start">
        <div class="left">
          <h1 class="masthead popin">Nytårs<em>quiz</em></h1>
          <p class="coverline in" style="--i:2">${ital(Q.title)}</p>
          <p class="with in" style="--i:3"><b>Med</b> ${entities().map(e => esc(e.name)).join(' <i>·</i> ')}</p>
          <button class="j cherry lg go in" style="--i:4" data-act="next">Start quizzen <span aria-hidden="true">→</span></button>
        </div>
        ${(Q.coverPhotos || []).length ? `<div class="collage">${Q.coverPhotos.map((src, j) => `<div class="frame c${j + 1} popin" style="--i:${j + 2}"><img src="${esc(src)}" alt="" decoding="async"></div>`).join('')}</div>` : frames([0, 5, 9])}
        ${heart('popin', 'left:1790px;top:770px;--s:100px;--r:-14deg;--i:10')}
        ${star('popin', 'left:1850px;top:40px;--s:60px;--r:12deg;--i:11', 'gStarChrome')}
      </section>`,

    round: s => {
      const r = s.r, st = r.style || '';
      const words = esc(r.name).split(' ');
      const title = words.length > 1 ? `${words.slice(0, -1).join(' ')} <em>${words.at(-1)}</em>` : `<em>${words[0]}</em>`;
      return `<section class="round ${st}">
        <div class="num popin">${String(s.no).padStart(2, '0')}</div>
        <div class="txt">
          <div class="kick in">Runde ${s.no}</div>
          <h2 class="in" style="--i:1">${title}</h2>
          ${r.tagline ? `<p class="tag in" style="--i:2">${esc(r.tagline)}</p>` : ''}
          ${(r.rules || []).length ? `<ol class="rules">${r.rules.map((x, i) => `<li class="in" style="--i:${i + 4}">${esc(x)}</li>`).join('')}</ol>` : ''}
        </div>
        ${st === 'dom' ? '<div class="excl popin" style="--i:5">Eksklusivt</div>' : st === 'cosmic' ? '<div class="moon popin" style="--i:5">☾</div>' : st === 'rich' ? '<div class="coin popin" style="--i:5"><b>$</b><small>Old money · Big money</small></div><div class="seal popin" style="--i:7">Members<br><em>only</em></div>' : frames([s.no * 2 + 1])}
        ${st === 'cosmic' ? star('popin', 'left:1500px;top:180px;--s:90px;--r:10deg;--i:6', 'gStarChrome') : st === 'dom' ? '' : st === 'rich' ? star('popin', 'left:1720px;top:200px;--s:80px;--r:10deg;--i:6', 'gStarChrome') : heart('popin', 'left:1690px;top:700px;--s:110px;--r:12deg;--i:6')}
      </section>`;
    },

    q: s => {
      const q = s.q, k = qkey(q);
      if (q.mystery && !state.mys[k]) return `<section class="mystery">
          <div class="big popin">${star('', '', 'gStarChrome')}<b>?</b></div>
          <div class="kick in" style="--i:1">Bonusrunde · Ekstra point</div>
          <h2 class="in" style="--i:2">Mystery <em>question</em></h2>
          ${q.double ? '<span class="dbl">2× point</span>' : ''}
        </section>`;
      const imgs = q.images || [];
      const rev = isRev(q) ? 'rev' : '';
      if (q.type === 'lie') return `${head(s)}${timerHtml}
        <section class="q lie-wrap ${rev}" id="qv">
          <div class="top">${kick(s, 'To sandheder og én løgn')}<h2 class="qt in">${esc(q.question)}</h2></div>
          <div class="lie"><div class="cards">${(q.statements || []).map((t, i) => `<div class="card ${i === q.lie ? 'liar' : 'truth'} in" style="--i:${i + 2};--c:${PASTEL[i]}"><span class="n">${i + 1}</span><p>${esc(t)}</p><span class="verdict">${i === q.lie ? 'LØGN' : 'SANDT'}</span></div>`).join('')}</div></div>
        </section>`;
      const opts = q.type === 'choice' ? (q.options || []) : [];
      const ans = answers(q);
      const optHtml = `<div class="opts">${opts.map((o, i) => `<div class="opt ${ans.includes(norm(o)) ? 'yes' : 'no'} in" style="--i:${i + 3};--c:${PASTEL[i % PASTEL.length]}"><span class="let">${'ABCDEFGH'[i]}</span><span>${esc(o)}</span><span class="ok">Rigtigt!</span>${ans.includes(norm(o)) ? '<svg class="circ" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><path d="M150 6 C 260 4, 296 30, 292 52 C 288 80, 220 96, 140 94 C 60 92, 6 78, 8 50 C 10 24, 70 8, 168 10" pathLength="1"/></svg>' : ''}</div>`).join('')}</div>`;
      const slot = `<div class="slot" id="slot"></div>`;
      const after = q.type === 'choice' ? optHtml + slot : slot;
      let media = '';
      if (q.video) media = `<figure class="shot popin"><video class="vid" src="${esc(q.video)}" controls playsinline preload="metadata"></video></figure>`;
      else if (q.audio) media = `<div class="audio popin" id="aud"><div class="wave">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><button class="j lav xl" data-act="play">Afspil lyd</button><audio src="${esc(q.audio)}" preload="auto"></audio></div>`;
      else media = imgs.map((src, i) => shot(src, i, imgs.length, (q.revealImages || [])[i])).join('');
      const layout = (imgs.length === 1 && !q.video) ? 'a' : (imgs.length > 1 || q.video) ? 'b' : 'c';
      const look = lookOf(q), flip = FLIP.get(q) ? 'flip' : '', lk = look ? 'look-' + look : '';
      const dz = layout === 'a' && s.n % 3 === 1 && !q.double ? arrow(flip ? 'r' : 'l', s.n) : layout === 'c' ? `${star('holo h1', '', 'gLav')}${star('holo h2', '', 'gLav')}` : '';
      if (layout === 'a') return `${head(s)}${timerHtml}
        <section class="q lay-a r-${q.round || ''} ${q.rich ? 'r-rich' : ''} ${lk} ${flip} ${rev}" id="qv"><div class="media">${media}</div><div class="side">${kick(s)}<h2 class="qt in">${hl(q.question, s.n)}</h2>${after}</div>${dz}</section>`;
      if (layout === 'b') return `${head(s)}${timerHtml}
        <section class="q lay-b r-${q.round || ''} ${q.rich ? 'r-rich' : ''} ${q.comic ? 'comic' : ''} ${q.gallery ? 'gallery' : ''} ${lk} ${q.type === 'choice' ? 'choice' : ''} ${rev}" id="qv"><div class="top">${kick(s)}<h2 class="qt in">${hl(q.question, s.n)}</h2></div><div class="media">${media}</div>${q.type === 'choice' ? `<div class="side">${optHtml}</div>` : ''}${slot}</section>`;
      return `${head(s)}${timerHtml}
        <section class="q lay-c r-${q.round || ''} ${lk} ${q.type === 'choice' ? 'choice' : 'write'} ${rev}" id="qv">${dz}<div class="top">${kick(s, q.round === 'cosmic' ? 'Spørgsmål ' + s.n + ' · Horoskop – svaret står i stjernetegnene' : '')}<h2 class="qt in ${q.question.length > 85 ? 'long' : ''}">${hl(q.question, s.n)}</h2>${q.round === 'cosmic' ? '<div class="zodiac in" style="--i:3" aria-hidden="true">♈︎ ♉︎ ♊︎ ♋︎ ♌︎ ♍︎ ♎︎ ♏︎ ♐︎ ♑︎ ♒︎ ♓︎</div>' : ''}</div><div class="side">${q.audio ? media : ''}${after}</div></section>`;
    },

    inter: s => {
      const q = s.q, imgs = q.images || [];
      return `<section class="inter">
        ${q.question ? `<h2 class="popin">${esc(q.question)}</h2>` : ''}
        <div class="media">${q.video ? `<figure class="shot popin"><video class="vid" src="${esc(q.video)}" controls playsinline autoplay></video></figure>` : imgs.map((src, i) => shot(src, i, imgs.length)).join('')}</div>
        ${q.revealText ? `<div class="cap in" style="--i:4">${esc(q.revealText)}</div>` : ''}
      </section>`;
    },

    vote: s => {
      const q = s.q, done = state.ml[qkey(q)] || [];
      const targets = q.target === 'pair' ? (Q.pairs || []).map(p => p.join(' & ')) : Q.players;
      return `<section class="vote">
        <div class="spot"></div>
        <header class="folio in"><span class="mast">Folkets <i>dom</i></span><span class="sec">Bonusrunde</span><span class="pg">${s.n} <em>/ ${s.of}</em></span></header>
        <div class="kick in">Most likely to · Flest stemmer = −1 point til holdet</div>
        <h2 class="in" style="--i:1">${esc(q.question)}</h2>
        <div class="mid" id="mid">${done.length ? '<div class="peg">Peg nu!</div>' : timerHtml}</div>
        <div class="targets ${q.target === 'pair' ? 'pairs' : ''}">${targets.map((t, i) => {
          const hit = done.includes(t);
          return `<button class="j ghost in ${hit ? 'hit' : ''}" style="--i:${i + 3}" data-vote="${esc(t)}" aria-pressed="${hit}">${esc(t)}${hit ? `<span class="minus">${q.penalty ?? -1}</span>` : ''}</button>`;
        }).join('')}</div>
      </section>`;
    },

    final: () => `<section class="fin" id="fin">
        ${finFrames(0)}
        <div class="beams" aria-hidden="true"><i></i><i></i></div>
        <div class="kick in">Nytårsquizzens awards · Pointene er talt op</div>
        <h2 class="in" style="--i:1">Og vinderen <em>er …</em></h2>
        <button class="j cherry lg in" style="--i:3" data-act="winner">Afslør vinderen</button>
      </section>`
  };

  /* =========================================================
     KNAPPER NEDERST
     ========================================================= */
  const B = (act, label, cls = '', o = {}) => `<button class="j ${cls}" data-act="${act}" ${o.dis ? 'disabled' : ''} ${o.title ? `title="${esc(o.title)}" aria-label="${esc(o.title)}"` : ''} style="position:relative">${label}${o.badge ? `<span class="badge">${o.badge}</span>` : ''}</button>`;
  function drawBar() {
    const s = cur(), first = state.slide === 0, last = state.slide === slides.length - 1;
    const back = B('prev', '←', 'ghost icon', { dis: first, title: 'Forrige' });
    const next = B('next', 'Næste →', 'ink', { dis: last });
    const board = B('board', 'Hitliste', 'ghost');
    let mid = '';
    if (s.kind === 'start') mid = B('teams', 'Hold', 'ghost');
    else if (s.kind === 'q') {
      const q = s.q, k = qkey(q);
      if (q.mystery && !state.mys[k]) mid = B('mystery', 'Vis spørgsmål', 'cherry') + '<span class="sep"></span>' + next;
      else {
        const rev = isRev(q), n = (state.awards[k] || []).length;
        mid = `${B('timer', timerLabel(), 'pink', { dis: rev })}${B('minus', '−5', 'ghost icon', { dis: rev, title: '5 sekunder mindre' })}${B('plus', '+5', 'ghost icon', { dis: rev, title: '5 sekunder mere' })}<span class="sep"></span>${B('reveal', rev ? 'Skjul svar' : 'Afslør svar', 'cherry')}${B('award', 'Giv point', 'lime', { badge: n || '' })}<span class="sep"></span>${next}`;
      }
    } else if (s.kind === 'vote') {
      const done = (state.ml[qkey(s.q)] || []).length, pen = s.q.penalty ?? -1;
      mid = done ? B('undo', 'Fortryd dom', 'ghost') + next
        : `${B('timer', timerLabel(), 'pink')}<span class="sep"></span>${B('doom', voteSel.size ? `Giv ${pen} point (${voteSel.size})` : 'Tryk på navnet med flest stemmer', 'cherry', { dis: !voteSel.size })}<span class="sep"></span>${next}`;
    } else if (s.kind === 'final') mid = B('winner', winnerShown ? 'Afslør igen' : 'Afslør vinderen', 'cherry');
    else mid = next;
    const home = first ? '' : B('home', '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg>', 'ghost icon', { title: 'Til forsiden (Home)' }) + '<span class="sep"></span>';
    bar.innerHTML = `<div class="tray">${home}${back}${mid}<span class="sep"></span>${board}</div>`;
  }

  /* =========================================================
     NAVIGATION
     ========================================================= */
  let busy = false;
  function render() {
    const s = cur();
    stopTimer(); confetti.stop(); winnerShown = false; voteSel = new Set();
    stage.classList.toggle('dom', s.kind === 'vote' || (s.kind === 'round' && s.r.style === 'dom'));
    const rid = s.r?.id || s.q?.round;
    stage.classList.toggle('rich', s.kind === 'q' && !!s.q.rich);
    stage.classList.toggle('award', s.kind === 'final');
    stage.classList.toggle('cosmic', (s.kind === 'round' && s.r.style === 'cosmic') || (s.kind === 'q' && (Q.rounds || []).some(r => r.id === rid && r.style === 'cosmic')));
    screen.innerHTML = views[s.kind](s);
    if (s.kind === 'q' && !(s.q.mystery && !state.mys[qkey(s.q)])) { setTimer(s.q.time ?? Q.defaultTime ?? 30); fillSlot(false); }
    if (s.kind === 'vote') { voteSel = new Set(state.ml[qkey(s.q)] || []); setTimer(s.q.time ?? 5); }
    placeTape(); drawBar(); save();
  }
  // Billeder: hent alle på forhånd, og prøv igen hvis en fil ikke kunne læses i første forsøg
  const allImgs = [...new Set([...(Q.photos || []), ...(Q.finalePhotos || []), ...Q.questions.flatMap(q => [].concat(q.images || q.image || []))])];
  allImgs.forEach(src => { const im = new Image(); im.decoding = 'async'; im.src = src; });
  document.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const n = +(img.dataset.retry || 0);
    if (n >= 6) return;
    img.dataset.retry = n + 1;
    const base = img.getAttribute('src').split('?')[0];
    setTimeout(() => { img.src = base + '?r=' + Date.now(); }, 400 * (n + 1));
  }, true);
  function placeTape() {
    const s = cur();
    if (s.kind === 'q' && s.q.type !== 'vote') {
      const look = lookOf(s.q), fig = $('#qv .shot');
      const key = PIN[look] ? look : (s.q.images || []).length === 1 && s.n % 3 === 2 ? 'holo' : '';
      if (fig && key && !s.q.comic && !s.q.gallery && !fig.querySelector('.pin')) fig.insertAdjacentHTML('beforeend', PIN[key]);
    }
    $$('.shot img:not(.orig)').forEach(img => { const t = img.parentElement.querySelector('.tape'), o = img.parentElement.querySelector('.orig'), pin = img.parentElement.querySelector('.pin'); if (!t) return; const f = () => { if (pin) { pin.style.left = (img.closest('.flip') ? img.offsetLeft - 40 : img.offsetLeft + img.offsetWidth - 52) + 'px'; pin.style.top = (img.offsetTop - 44) + 'px'; pin.classList.add('on'); } t.style.top = (img.offsetTop - 14) + 'px'; t.style.left = (img.offsetLeft + img.offsetWidth / 2) + 'px'; t.style.opacity = 1; if (o) Object.assign(o.style, { top: img.offsetTop + 'px', left: img.offsetLeft + 'px', width: img.offsetWidth + 'px', height: img.offsetHeight + 'px' }); }; img.complete && img.naturalWidth ? f() : img.addEventListener('load', f, { once: true }); });
  }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === state.slide || busy) return;
    busy = true; overlay.innerHTML = ''; stage.querySelector('.doom')?.remove();
    stopTimer(); sfx.whoosh();
    wipe.classList.remove('run'); void wipe.offsetWidth; wipe.classList.add('run');
    setTimeout(() => { state.slide = i; const ns = slides[i]; if (ns.q) { delete state.rev[qkey(ns.q)]; delete state.mys[qkey(ns.q)]; } render(); if (Q.flat && slides[i].kind === 'vote' && i > (state.lastBreak ?? -1)) breaking(i); }, 280);
    setTimeout(() => { busy = false; }, 560);
  }
  // En lille, uventet afbrydelse før hver bonus med Folkets dom
  function breaking(i) {
    state.lastBreak = i; save();
    const b = document.createElement('div');
    b.className = 'breaking';
    const first = i === slides.findIndex(x => x.kind === 'vote');
    b.innerHTML = '<div class="tape">Breaking · Breaking · Breaking · Breaking · Breaking · Breaking · Breaking · Breaking</div><div class="kick">Vi afbryder quizzen</div><div class="hd">Folkets <em>dom!</em></div>'
      + (first ? '<ol class="how"><li><b>1</b><span>Spørgsmålet læses op</span></li><li><b>2</b><span>Nedtællingen starter</span></li><li><b>3</b><span>Ved <em>Peg nu!</em> peger alle på én person</span></li><li><b>4</b><span>Den med flest stemmer giver <em>−1 point</em> til hele sit hold</span></li></ol><div class="sub">Klik for at fortsætte</div>' : '<div class="sub">Bonusrunde · Most likely to</div>');
    if (first) b.classList.add('intro');
    stage.appendChild(b);
    sfx.drum?.(8); setTimeout(() => sfx.horn?.(), 500);
    const off = () => { if (!b.isConnected) return; document.removeEventListener('keydown', key, true); b.classList.add('out'); setTimeout(() => b.remove(), 400); };
    const key = e => { e.preventDefault(); e.stopPropagation(); off(); };
    b.addEventListener('click', off);
    if (first) document.addEventListener('keydown', key, true); else setTimeout(off, 2300);
  }

  /* =========================================================
     NEDTÆLLING
     ========================================================= */
  let tTotal = 30, tLeft = 30, tRun = false, tLast = 0, tRaf = 0, tSec = 0;
  const timerLabel = () => tRun ? 'Pause' : tLeft <= 0 ? 'Start igen' : tLeft < tTotal ? 'Fortsæt' : 'Start tid';
  function setTimer(sec) { stopTimer(); tTotal = tLeft = Math.max(1, sec); drawTimer(); }
  function stopTimer() { tRun = false; cancelAnimationFrame(tRaf); }
  function startTimer() {
    if (tLeft <= 0) tLeft = tTotal;
    tRun = true; tLast = performance.now(); tSec = Math.ceil(tLeft); sfx.start();
    const step = now => {
      if (!tRun) return;
      tLeft = Math.max(0, tLeft - (now - tLast) / 1000); tLast = now;
      const sec = Math.ceil(tLeft);
      if (sec !== tSec) {
        tSec = sec;
        if (sec > 0 && sec <= 5) { sfx.tick(); const n = $('#num'); if (n) { n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); } }
      }
      drawTimer();
      if (tLeft <= 0) { tRun = false; timeUp(); drawBar(); return; }
      tRaf = requestAnimationFrame(step);
    };
    tRaf = requestAnimationFrame(step);
  }
  function toggleTimer() {
    const s = cur();
    if (s.kind === 'q' && (isRev(s.q) || (s.q.mystery && !state.mys[qkey(s.q)]))) return;
    if (s.kind === 'vote') { if ((state.ml[qkey(s.q)] || []).length) return; if (!$('#timer')) { $('#mid').innerHTML = timerHtml; tLeft = 0; } }
    if (s.kind !== 'q' && s.kind !== 'vote') return;
    tRun ? stopTimer() : startTimer(); drawTimer(); drawBar();
  }
  function addTime(d) { if (cur().kind !== 'q' || isRev(cur().q)) return; tLeft = Math.max(0, tLeft + d); tTotal = Math.max(tTotal, tLeft); drawTimer(); drawBar(); }
  function drawTimer() {
    const el = $('#timer'); if (!el) return;
    const sec = Math.ceil(tLeft);
    $('#num').textContent = tLeft <= 0 ? 'TID!' : sec;
    $('#ring').style.strokeDashoffset = 1 - tLeft / tTotal;
    el.classList.toggle('run', tRun);
    el.classList.toggle('warn', tRun && sec <= 5 && sec > 0);
    el.classList.toggle('done', tLeft <= 0);
  }
  function timeUp() {
    drawTimer();
    if (cur().kind === 'vote') {
      sfx.horn();
      const b = document.createElement('div'); b.className = 'pegbig'; b.innerHTML = '<span>Peg nu!</span>';
      stage.appendChild(b);
      setTimeout(() => { b.remove(); const m = $('#mid'); if (m && !(state.ml[qkey(cur().q)] || []).length) m.innerHTML = '<div class="peg">Peg nu!</div>'; $('.targets')?.classList.add('pick'); }, 1900);
      return;
    }
    sfx.buzz();
    const b = document.createElement('div'); b.className = 'timesup'; b.innerHTML = 'Tiden er <em>gået!</em>';
    stage.appendChild(b); setTimeout(() => b.remove(), 2200);
  }

  /* =========================================================
     AFSLØRING
     ========================================================= */
  function fillSlot(fx) {
    const s = cur(), q = s.q, slot = $('#slot'); if (!slot) return;
    const rev = isRev(q), ans = answers(q);
    $('#qv')?.classList.toggle('rev', rev);
    const scandal = rev && q.headline && ans.length ? `<div class="plate scandal"><span class="stamp">${esc(q.headline)}</span><span class="label">Stjernerne afslører</span><span class="ans">${letters([].concat(q.answer).join(' / '))}</span>${q.revealText ? `<span class="extra">${esc(q.revealText)}</span>` : ''}</div>` : '';
    if (scandal) { slot.innerHTML = scandal; if (fx) { sfx.drum(10); setTimeout(sfx.horn, 600); setTimeout(() => { confetti.at(slot.querySelector('.plate'), 120); $('#qv')?.classList.add('shake'); }, 250); } return; }
    if (q.type === 'choice') {
      slot.innerHTML = rev && !ans.length ? `<div class="plate unknown"><span class="label">Facit</span><span class="extra">Quizmasteren afgør svaret</span></div>` : rev && q.revealText ? `<div class="plate"><span class="extra">${esc(q.revealText)}</span></div>` : '';
      return;
    }
    if (!rev) { slot.innerHTML = q.type === 'text' ? `<span class="chip hint in" style="--i:4">${esc(q.hint || 'Skriv jeres svar ned')}</span>` : ''; return; }
    slot.innerHTML = ans.length
      ? q.rich ? `<div class="plate rich"><span class="stamp">$$$</span><span class="label">Det er selvfølgelig</span><span class="ans">${letters([].concat(q.answer).join(' / '))}</span>${q.revealText ? `<span class="extra">${esc(q.revealText)}</span>` : ''}</div>` : `<div class="plate">${heart('ph')}<span class="label">Svaret er</span><span class="ans">${letters([].concat(q.answer).join(' / '))}</span>${q.revealText ? `<span class="extra">${esc(q.revealText)}</span>` : ''}</div>`
      : `<div class="plate unknown"><span class="label">Facit</span><span class="extra">Quizmasteren afgør svaret</span></div>`;
    if (fx && ans.length) setTimeout(() => confetti.at(slot.querySelector('.plate'), 80), 250);
  }
  function reveal() {
    const s = cur();
    if (s.kind === 'vote') return doom();
    if (s.kind !== 'q') return;
    const q = s.q, k = qkey(q);
    if (q.mystery && !state.mys[k]) return openMystery();
    stopTimer();
    if (state.rev[k]) delete state.rev[k]; else state.rev[k] = true;
    const on = !!state.rev[k];
    if (q.type === 'lie') $('#qv')?.classList.toggle('rev', on);
    else fillSlot(on);
    if (on) {
      flash(); sfx.reveal();
      if (q.type === 'choice' && answers(q).length) setTimeout(() => confetti.at($('.opt.yes'), 70), 300);
      if (q.type === 'lie') setTimeout(() => confetti.at($('.card.liar'), 70), 400);
    }
    drawTimer(); drawBar(); save();
  }
  function flash() {
    const f = document.createElement('div'); f.className = 'flash'; stage.appendChild(f);
    tone(2400, .03, 'square', .05); tone(900, .06, 'triangle', .05, .03);
    setTimeout(() => f.remove(), 900);
  }
  function openMystery() {
    const q = cur().q; state.mys[qkey(q)] = true; save();
    flash(); sfx.reveal(); render();
  }

  /* =========================================================
     FOLKETS DOM
     ========================================================= */
  let voteSel = new Set();
  function pick(t) {
    const q = cur().q; if (cur().kind !== 'vote') return;
    if ((state.ml[qkey(q)] || []).length) { toast('Tryk "Fortryd dom" for at ændre'); return; }
    voteSel.has(t) ? voteSel.delete(t) : voteSel.add(t);
    $$('[data-vote]').forEach(b => { const on = voteSel.has(b.dataset.vote); b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
    tone(voteSel.has(t) ? 700 : 350, .08, 'triangle', .07);
    drawBar();
  }
  function doom() {
    const s = cur(), q = s.q, k = qkey(q);
    if (s.kind !== 'vote' || (state.ml[k] || []).length) return;
    const names = [...voteSel]; if (!names.length) { toast('Vælg først hvem der fik flest stemmer'); return; }
    const pen = q.penalty ?? -1;
    state.ml[k] = names; stopTimer(); save();
    stage.querySelector('.pegbig')?.remove();
    $('#mid').innerHTML = '<div class="peg">Peg nu!</div>';
    $$('[data-vote]').forEach(b => { if (names.includes(b.dataset.vote)) { b.classList.add('hit'); b.classList.remove('sel'); b.insertAdjacentHTML('beforeend', `<span class="minus">${pen}</span>`); } });
    const ents = [...new Set(names.flatMap(t => t.split(' & ')).map(entityOf))].map(id => entities().find(e => e.id === id)).filter(Boolean);
    const teamsNote = ents.some(e => !e.solo) ? `<div class="sub">${ents.map(e => esc(e.name)).join(' · ')}</div>` : '<div class="sub">Kan ikke ankes</div>';
    const d = document.createElement('div'); d.className = 'doom'; d.dataset.act = 'closedoom';
    d.innerHTML = `<div class="kick">Folkets dom · Afsløret</div>
      <div class="who">${names.map(esc).join('<br>')}</div>
      <div class="minus1">${pen} point</div>${teamsNote}`;
    stage.appendChild(d);
    sfx.drum(12); setTimeout(sfx.wah, 700);
    const shake = () => { screen.classList.remove('shake'); void screen.offsetWidth; screen.classList.add('shake'); };
    setTimeout(shake, 250); setTimeout(shake, 850);
    clearTimeout(doom.t); doom.t = setTimeout(() => d.remove(), 5200);
    drawBar();
  }
  function undo() {
    const q = cur().q, k = qkey(q), names = state.ml[k] || [];
    delete state.ml[k]; save();
    render(); voteSel = new Set(names);
    $$('[data-vote]').forEach(b => b.classList.toggle('sel', voteSel.has(b.dataset.vote)));
    $('#mid').innerHTML = '<div class="peg">Peg nu!</div>';
    drawBar(); toast('Dommen er fortrudt – pointene er givet tilbage');
  }

  /* =========================================================
     VINDER
     ========================================================= */
  let winnerShown = false;
  function revealWinner() {
    const fin = $('#fin'); if (!fin) return;
    confetti.stop(); winnerShown = true; drawBar();
    const rk = ranking();
    let n = 3;
    (function tick() {
      if (!$('#fin')) return;
      if (n > 0) { fin.innerHTML = `<div class="beams" aria-hidden="true"><i></i><i></i></div><div class="count">${n}</div>`; sfx.drum(12); n--; setTimeout(tick, 850); return; }
      const top = rk[0]?.score ?? 0, win = rk.filter(e => e.score === top);
      const names = win.map(e => e.name).join(' & ') || '–';
      const members = win.filter(e => !e.solo).map(e => e.members.join(', ')).join(' · ');
      const max = Math.max(1, top);
      fin.innerHTML = `<div class="beams" aria-hidden="true"><i></i><i></i></div>${finFrames(4)}
        ${star('crown', '', 'gGoldFlat')}
        <div class="kick">${win.length > 1 ? 'Årets vindere' : 'Årets vinder'}</div>
        <h2 class="winner" style="--fs:${Math.round(Math.min(140, 2200 / Math.max(1, names.length)))}px">${esc(names)}</h2>
        ${members ? `<div class="members">${esc(members)}</div>` : ''}
        <span class="pts">${top} point</span>
        <div class="podium">${[1, 0, 2].filter(i => rk[i]).map(i => `<div class="in" style="--i:${6 + i}">${esc(rk[i].name)}<i style="--c:${['#ffd3ea', '#e4dcff', '#d9f2ff'][i]};--h:${110 + 110 * Math.max(0, rk[i].score) / max}px;--d:${1 + (2 - i) * .2}s">${i + 1}</i></div>`).join('')}</div>`;
      sfx.fanfare(); confetti.party();
    })();
  }

  /* =========================================================
     VINDUER: POINT, STILLING, HOLD
     ========================================================= */
  function awardPanel() {
    const q = cur().q, k = qkey(q), got = state.awards[k] || [], pts = q.double ? 2 : 1;
    overlay.innerHTML = `<div class="ov" data-ov="award"><div class="panel">
      <div class="pk">Point</div><h2><span>Hvem svarede <em>rigtigt?</em></span>${q.double ? '<span class="dbl">2× point</span>' : ''}${B('close', 'Færdig', 'ink')}</h2>
      <div class="grid-teams">${entities().map(e => `<button class="j ${got.includes(e.id) ? 'sel' : 'ghost'}" data-award="${esc(e.id)}" aria-pressed="${got.includes(e.id)}"><span>${esc(e.name)}</span><small>${got.includes(e.id) ? '+' + pts + ' ✓' : '+' + pts}</small></button>`).join('')}</div>
    </div></div>`;
  }
  function toggleAward(id) {
    const k = qkey(cur().q), got = new Set(state.awards[k] || []);
    got.has(id) ? got.delete(id) : got.add(id);
    state.awards[k] = [...got]; save();
    tone(got.has(id) ? 990 : 330, .12, 'triangle', .08);
    awardPanel(); drawBar();
    if (got.has(id)) confetti.at(overlay.querySelector(`[data-award="${CSS.escape(id)}"]`), 30);
  }

  let prevPos = {}, prevScore = {}, editBoard = false, resetArm = false;
  function board(animate = true) {
    const rk = ranking(), max = Math.max(1, ...rk.map(e => e.score));
    let place = 0, last = null;
    overlay.innerHTML = `<div class="ov" data-ov="board"><div class="panel">
      <div class="pk">Nytårsquiz 2026 · Aftenens hitliste</div><h2><span>Hit<em>listen</em></span>${B('editboard', editBoard ? 'Færdig med at rette' : 'Ret point', 'ghost')}${B('close', 'Luk', 'ink')}</h2>
      <div class="lb">${rk.map((e, i) => { if (e.score !== last) { place = i + 1; last = e.score; }
        return `<div class="r ${place === 1 && e.score > 0 ? 'top1' : ''}" data-id="${esc(e.id)}"><span class="medal">${place}</span><span class="nm">${esc(e.name)}${e.solo ? '' : `<small>${esc(e.members.join(', '))}</small>`}</span><span class="bar"><i style="width:${Math.max(0, (prevScore[e.id] ?? e.score)) / max * 100}%" data-w="${Math.max(0, e.score) / max * 100}"></i></span><span class="sc">${e.score}</span><span class="adj" ${editBoard ? '' : 'hidden'}><button class="j ghost" data-adj="${esc(e.id)}" data-d="-1" aria-label="${esc(e.name)} minus 1">−</button><button class="j" data-adj="${esc(e.id)}" data-d="1" aria-label="${esc(e.name)} plus 1">+</button></span></div>`; }).join('')}</div>
      ${editBoard ? `<div class="row">${B('reset', resetArm ? 'Sikker? Klik igen for at nulstille ALT' : 'Nulstil alle point', resetArm ? 'cherry' : 'ghost')}</div>` : ''}
    </div></div>`;
    const rows = $$('.lb .r');
    if (animate) rows.forEach((r, i) => { const old = prevPos[r.dataset.id]; if (old != null && old !== i) { r.style.transform = `translateY(${(old - i) * 74}px)`; } });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      rows.forEach(r => { r.style.transition = 'transform .9s cubic-bezier(.2,.9,.3,1.1)'; r.style.transform = ''; });
      $$('.lb .bar i').forEach(b => { b.style.width = b.dataset.w + '%'; });
    }));
    prevPos = Object.fromEntries(rk.map((e, i) => [e.id, i])); prevScore = Object.fromEntries(rk.map(e => [e.id, e.score]));
  }

  function teamsPanel() {
    overlay.innerHTML = `<div class="ov" data-ov="teams"><div class="panel">
      <div class="pk">Opsætning</div><h2><span>Hold</span>${B('close', 'Færdig', 'ink')}</h2>
      <div class="teams-ed">
        <div><h3>Hold</h3><div class="tl">${state.teams.map(t => `<div><input value="${esc(t.name)}" data-tname="${t.id}" aria-label="Holdnavn" autocomplete="off"><button class="j ghost icon" data-tdel="${t.id}" aria-label="Slet ${esc(t.name)}">×</button></div>`).join('') || '<p class="note" style="margin:0">Ingen hold – alle spiller hver for sig.</p>'}</div>
          <div class="row">${B('addteam', '+ Nyt hold', 'pink')}</div>
          <div class="row">${B('resetall', resetArm ? 'Sikker? Klik igen' : 'Start forfra', resetArm ? 'cherry' : 'ghost')}</div>
          <p class="note" style="margin:10px 0 0">Start forfra nulstiller hold, holdnavne og alle point.</p>
          <p class="note">Point gives til holdene. Lav holdene, før quizzen går i gang.</p></div>
        <div><h3>Deltagere</h3><div class="pl">${Q.players.map(p => `<div><b>${esc(p)}</b><span class="opts2">${[{ id: '', name: 'Alene' }, ...state.teams].map(t => `<button class="j ${(state.teamOf[p] || '') === t.id || (!t.id && !teamExists(state.teamOf[p])) ? 'sel' : 'ghost'}" data-assign="${esc(p)}" data-team="${t.id}">${esc(t.name || 'Hold')}</button>`).join('')}</span></div>`).join('')}</div></div>
      </div>
    </div></div>`;
  }
  function closeOv() { overlay.innerHTML = ''; resetArm = false; if (cur().kind === 'start') render(); else drawBar(); }

  /* =========================================================
     DIVERSE
     ========================================================= */
  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); }
  function full() { if (document.fullscreenElement) return document.exitFullscreen?.(); document.documentElement.requestFullscreen?.().catch(() => toast('Tryk F11 for fuld skærm')); }
  function play() {
    const a = $('#aud audio'), w = $('#aud'); if (!a) return;
    if (a.paused) { a.play().catch(() => toast('Lyden kunne ikke afspilles')); w.classList.add('playing'); a.onended = () => w.classList.remove('playing'); }
    else { a.pause(); w.classList.remove('playing'); }
  }

  const acts = {
    next: () => go(state.slide + 1), prev: () => go(state.slide - 1), home: () => go(0),
    timer: toggleTimer, plus: () => addTime(5), minus: () => addTime(-5),
    reveal, mystery: openMystery, doom, undo, winner: revealWinner, play,
    closedoom: () => stage.querySelector('.doom')?.remove(),
    award: () => { if (cur().kind === 'q') overlay.querySelector('[data-ov=award]') ? closeOv() : awardPanel(); },
    board: () => overlay.querySelector('[data-ov=board]') ? closeOv() : board(),
    editboard: () => { editBoard = !editBoard; resetArm = false; board(false); },
    teams: teamsPanel, close: closeOv, full,
    addteam: () => { const id = 't' + Date.now().toString(36); let n = 1; while (state.teams.some(t => t.name === 'Hold ' + n)) n++; state.teams.push({ id, name: 'Hold ' + n }); save(); teamsPanel(); $$('.tl input').pop()?.select(); },
    resetall: () => {
      if (!resetArm) { resetArm = true; return teamsPanel(); }
      const f = fresh(); Object.assign(state, { teams: f.teams, teamOf: f.teamOf, awards: {}, ml: {}, adjust: {}, rev: {}, mys: {}, lastBreak: -1 });
      resetArm = false; save(); teamsPanel(); toast('Hold og point er nulstillet'); go(0);
    },
    reset: () => { if (!resetArm) { resetArm = true; return board(false); } state.awards = {}; state.ml = {}; state.adjust = {}; state.rev = {}; state.mys = {}; resetArm = false; save(); board(false); toast('Alle point er nulstillet'); }
  };

  document.addEventListener('click', e => {
    const t = e.target;
    const j = t.closest('.j'); if (j && !j.disabled) { j.classList.remove('squish'); void j.offsetWidth; j.classList.add('squish'); }
    const z = t.closest('[data-zoom]'); if (z) { overlay.innerHTML = `<div class="ov zoom" data-act="close"><img src="${esc(z.dataset.zoom)}" alt=""></div>`; return; }
    const v = t.closest('[data-vote]'); if (v) return pick(v.dataset.vote);
    const aw = t.closest('[data-award]'); if (aw) return toggleAward(aw.dataset.award);
    const ad = t.closest('[data-adj]'); if (ad) { state.adjust[ad.dataset.adj] = (state.adjust[ad.dataset.adj] || 0) + +ad.dataset.d; save(); sfx.blip(); return board(); }
    const as = t.closest('[data-assign]'); if (as) { if (as.dataset.team) state.teamOf[as.dataset.assign] = as.dataset.team; else delete state.teamOf[as.dataset.assign]; save(); sfx.blip(); return teamsPanel(); }
    const td = t.closest('[data-tdel]'); if (td) { state.teams = state.teams.filter(x => x.id !== td.dataset.tdel); Object.keys(state.teamOf).forEach(p => { if (state.teamOf[p] === td.dataset.tdel) delete state.teamOf[p]; }); save(); return teamsPanel(); }
    const a = t.closest('[data-act]'); if (a && acts[a.dataset.act]) acts[a.dataset.act]();
  });
  document.addEventListener('input', e => { const id = e.target.dataset?.tname; if (id) { const tm = state.teams.find(x => x.id === id); if (tm) { tm.name = e.target.value; save(); } } });
  document.addEventListener('keydown', e => {
    if (e.target.matches('input')) { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { stage.querySelector('.doom')?.remove(); return closeOv(); }
    if (e.key === 'h' || e.key === 'H') return bar.classList.toggle('off');
    const map = { ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'prev', PageUp: 'prev', Home: 'home', ' ': 'timer', r: 'reveal', R: 'reveal', g: 'award', G: 'award', s: 'board', S: 'board', f: 'full', F: 'full', '+': 'plus', '-': 'minus' };
    if (e.key === 'm' || e.key === 'M') { sound = !sound; return toast(sound ? 'Lyd til' : 'Lyd fra'); }
    const act = map[e.key]; if (!act) return;
    e.preventDefault();
    if (overlay.innerHTML && act !== 'award' && act !== 'board') overlay.innerHTML = '';
    acts[act]();
  });

  /* =========================================================
     START
     ========================================================= */
  const saved = load();
  state = Object.assign(fresh(), saved && typeof saved === 'object' ? saved : {});
  if (!(state.slide >= 0 && state.slide < slides.length)) state.slide = 0;
  state.rev = {}; state.mys = {}; // svar og mystery-spørgsmål er altid skjult, når siden åbnes
  if (!Array.isArray(state.teams) || !state.teams.length) { const f = fresh(); state.teams = f.teams; state.teamOf = Object.assign(f.teamOf, state.teamOf || {}); }
  fit();
  (document.fonts?.ready || Promise.resolve()).then(() => render());
})();
