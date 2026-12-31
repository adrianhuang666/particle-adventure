/* 质点历险记：首页、速记卡、拼解答、岔道口、选择题、公式本、错题本、模拟卷。小实验在 labs.js，内容在 content.js。 */
{
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const home = $('#home'), play = $('#play'), pop = $('#pop');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kt = (t, d) => { try { return katex.renderToString(t, { displayMode: !!d, throwOnError: false, strict: false }); } catch (e) { return esc(t); } };
// $公式$ 混在文字里。公式后面的单位和标点跟它绑在一起，免得跑到下一行开头；太长的公式只绑最后一个等号后面那截
const UNIT = /^(?: [A-Za-zμΩ°%][^\s，。、；：）？！（\u4e00-\u9fff]*)?[，。、；：）？！]*/;
const tx = s => {
  const a = String(s).split('$'); let o = '';
  for (let i = 0; i < a.length; i++) {
    if (i % 2 === 0) { o += esc(a[i]).replace(/(\d) (?=[A-Za-zμΩ°])/g, '$1&nbsp;'); continue; }
    let f = a[i]; const m = (a[i + 1] || '').match(UNIT)[0];
    if (!m) { o += kt(f); continue; }
    a[i + 1] = a[i + 1].slice(m.length);
    if (f.length >= 30) { const k = f.lastIndexOf('='), t = f.slice(k); if (k > 0 && t.length < 30 && t.split('{').length === t.split('}').length && !/\\(left|right|begin|end)|[&\\]$/.test(t)) { o += kt(f.slice(0, k)); f = '{}' + t; } }
    o += f.length < 34 ? `<span class="nw">${kt(f)}${esc(m)}</span>` : kt(f) + esc(m);
  }
  return o;
};
// 卡片上的公式：太宽就先缩一点，再不行就分行，不让人左右滑
const fxHTML = (t, cls = '') => `<div class="fx ${cls}" data-t="${esc(t)}">${kt(t, 1)}</div>`;
const fit = e => {
  const t = e.dataset.t, set = x => { e.innerHTML = kt(x, 1); };
  const room = () => { const c = getComputedStyle(e), l = parseFloat(c.paddingLeft); return e.scrollWidth > e.clientWidth + 1 ? (e.clientWidth - l - parseFloat(c.paddingRight)) / (e.scrollWidth - l) : 1; };
  set(t); let k = room();
  if (k < .86 && t.includes('\\quad')) { set('\\begin{gathered}' + t.replace(/,?\\quad ?/g, '\\\\[7pt]') + '\\end{gathered}'); k = room(); }
  if (k < 1) e.firstElementChild.style.fontSize = Math.max(.68, k * .985).toFixed(3) + 'em';
};
const ro = new ResizeObserver(L => L.forEach(({ target: e }) => { if (e.clientWidth && e._w !== e.clientWidth) { e._w = e.clientWidth; fit(e); } }));
const fitIn = root => { ro.disconnect(); $$('.fx[data-t]', root).forEach(e => ro.observe(e)); };
document.fonts?.addEventListener?.('loadingdone', () => $$('.fx[data-t]').forEach(e => { if (e.clientWidth) fit(e); }));
const refT = s => s === '课件缺' ? '补充内容，课件里没有' : (/^\d/.test(s) ? '课件 ' : '课件') + s.replace(' 第', '，第');
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const BACK = '<svg viewBox="0 0 24 24"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ST = [['card', '速记卡', '公式、意思、容易错的地方'], ['lab', '', ''], ['step', '拼解答', '把例题的步骤按顺序拼好，小心混进来的错步骤'], ['fork', '岔道口', '二选一，专治容易混的概念'], ['quiz', '闯关题', '8 道选择题，对 6 道就通关']];

// ---------- 进度 ----------
const KEY = 'zhidian-physics-v1';
let S = { done: {}, wrong: {}, best: 0, snd: 0, hide: 0 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const did = (i, k) => !!S.done[i + k];
const mark = (i, k, v = 1) => { S.done[i + k] = Math.max(+S.done[i + k] || 0, v); save(); };
const cntCh = i => ST.filter(s => did(i, s[0])).length;
const total = () => CH.reduce((a, c, i) => a + cntCh(i), 0);
const nextUp = () => { for (let i = 0; i < CH.length; i++) for (const s of ST) if (!did(i, s[0])) return [i, s[0]]; return null; };
const wrongs = () => Object.keys(S.wrong).filter(k => { const [t, c, n] = k.split('-'); return CH[c] && CH[c][t === 'q' ? 'quiz' : 'fork'][n]; });

// ---------- 声音 ----------
let ac;
const beep = (f, t, d = .12, g = .08) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; v.gain.setValueAtTime(g, ac.currentTime + t); v.gain.exponentialRampToValueAtTime(.0004, ac.currentTime + t + d); o.connect(v).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d); };
const snd = k => { if (!S.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); ({ tap: () => beep(420, 0, .06), ok: () => { beep(660, 0); beep(990, .09, .2); }, no: () => { beep(230, 0, .18); beep(170, .1, .22); }, win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, i * .1, .24)) }[k] || (() => {}))(); } catch (e) {} };

// ---------- 换页 ----------
let page = ''; // 每次换页都变，旧的动画看到变了就停
const show = (html, cls = '') => { page = Symbol(); home.hidden = true; play.hidden = false; play.className = cls; play.innerHTML = html; scrollTo(0, 0); return page; };
const bar = (t, right = '', prog = null) => `<div class="bar"><div class="wrap nar"><button class="back" id="back" aria-label="返回">${BACK}</button><h2 class="t">${t}</h2>${right}</div>${prog === null ? '' : `<div class="prog"><i style="width:${prog * 100}%"></i></div>`}</div>`;
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
const route = () => {
  if (pop.open) pop.close();
  const h = location.hash.slice(1), m = h.match(/^ch([1-9])$/);
  if (m) chap(+m[1] - 1); else if (h === 'formulas') book(); else if (h === 'mistakes') redo(); else if (h === 'mock') mockIntro(); else goHome();
};
addEventListener('hashchange', route);
const onBack = f => { $('#back').onclick = () => { snd('tap'); f(); }; };

// ---------- 首页 ----------
const label = (i, k) => k === 'lab' ? CH[i].lab[0] : ST.find(s => s[0] === k)[1];
const goHome = () => {
  page = Symbol(); play.hidden = true; play.innerHTML = ''; home.hidden = false; scrollTo(0, 0);
  const n = total(), nx = nextUp(), w = wrongs().length;
  $('#cnt').textContent = `${n}/45`; $('#bar0').style.width = n / 45 * 100 + '%'; $('#cntt').textContent = n === 45 ? '全部通关' : '关已通过';
  $('#go').innerHTML = nx ? `${n ? '接着玩' : '从第一章开始'}<small>${CH[nx[0]].no}，${label(...nx)}</small>` : '做一份模拟卷<small>45 关都过了，检验一下</small>';
  $('#go').onclick = () => { snd('tap'); if (!nx) return go('mock'); history.replaceState(null, '', '#ch' + (nx[0] + 1)); start(nx[0], nx[1]); };
  $('#stns').innerHTML = CH.map((c, i) => `<button class="stn" data-i="${i}"><span><small>${c.no}</small><b class="t">${c.name}</b><small>${c.lab[0]}</small><i class="dots" style="font-style:normal" role="img" aria-label="5 关通过了 ${cntCh(i)} 关">${ST.map(s => `<i class="${did(i, s[0]) ? 'on' : ''}"></i>`).join('')}</i></span>${Art.stn(i, nx && nx[0] === i, cntCh(i) === 5)}</button>`).join('');
  $$('.stn').forEach(b => b.onclick = () => { snd('tap'); go('ch' + (+b.dataset.i + 1)); });
  $('#tools').innerHTML = [['formulas', 'book', '公式本', '111 张速记卡，可以遮住公式背', ''], ['mistakes', 'drop', '捡弹珠', '答错的题掉进这个筐，重做对了就捡走', w ? w + ' 颗' : ''], ['mock', 'exam', '模拟卷', '20 道题，九章都有，做完看哪章弱', S.best ? '最好 ' + S.best : '']].map(t => `<button data-h="${t[0]}">${Art.ico[t[1]]}<span><b class="t">${t[2]}</b><small>${t[3]}</small></span><em>${t[4]}</em></button>`).join('');
  $$('#tools button').forEach(b => b.onclick = () => { snd('tap'); go(b.dataset.h); });
};
const sndBtn = $('#snd'), sndT = () => { sndBtn.textContent = S.snd ? '声音开' : '声音关'; sndBtn.setAttribute('aria-pressed', !!S.snd); };
sndBtn.onclick = () => { S.snd = S.snd ? 0 : 1; save(); sndT(); snd('ok'); }; sndT();

// ---------- 章节页 ----------
const chap = i => {
  const c = CH[i];
  show(`${bar(c.no)}<header><div class="wrap nar">${Art.head(i)}<h2>${c.name}</h2><p>${c.lead}</p></div></header>
    <div class="wrap nar"><div class="lv">${ST.map(s => { const lab = s[0] === 'lab', v = S.done[i + s[0]];
      return `<button data-k="${s[0]}" class="${lab ? 'main' : ''}">${lab ? `<svg viewBox="-4 -6 138 124">${Art.dev[i]()}</svg>` : Art.ico[s[0]]}<span><b class="t">${lab ? c.lab[0] : s[1]}</b><small>${lab ? c.lab[1] : s[0] === 'card' ? `${c.cards.length} 张，${s[2]}` : s[2]}</small></span>${v ? `<em>${s[0] === 'quiz' ? v + '/8' : '过了'}</em>` : ''}</button>`; }).join('')}</div>
    ${did(i, 'quiz') ? `<div class="egg"><b>课外小知识</b>${esc(c.egg)}</div>` : ''}
    <div class="two" style="margin-top:14px">${i ? `<button class="sec" id="pv">上一章</button>` : '<span></span>'}${i < 8 ? `<button class="sec" id="nx">下一章：${CH[i + 1].short}</button>` : `<button class="sec" id="nx">去做模拟卷</button>`}</div></div>`, 'ch');
  onBack(() => go(''));
  $$('.lv button').forEach(b => b.onclick = () => { snd('tap'); start(i, b.dataset.k); });
  if (i) $('#pv').onclick = () => go('ch' + i);
  $('#nx').onclick = () => go(i < 8 ? 'ch' + (i + 2) : 'mock');
};
const start = (i, k) => ({ card: cards, lab: labGo, step: steps, fork, quiz })[k](i);
const toCh = i => { if (location.hash === '#ch' + (i + 1)) chap(i); else go('ch' + (i + 1)); };

// 过关页
const fin = (i, k, ok, head, text, extra = '', again) => {
  const j = ST.findIndex(s => s[0] === k), nx = ok ? ST.slice(j + 1).find(s => !did(i, s[0])) || ST.find(s => !did(i, s[0])) : null;
  snd(ok ? 'win' : 'no');
  show(`${bar(CH[i].name)}<div class="wrap nar fin"><svg class="m" viewBox="-30 -30 60 60">${Art.mar(0, 0, 24, ok ? 'w' : 'x')}</svg><h2>${head}</h2><p>${text}</p><div class="stack" style="margin-top:18px">${extra}
    ${nx ? `<button class="pri" id="n1">下一关：${label(i, nx[0])}</button>` : ok && i < 8 ? `<button class="pri" id="n1">去${CH[i + 1].no}：${CH[i + 1].name}</button>` : ok ? '<button class="pri" id="n1">去做模拟卷</button>' : '<button class="pri" id="n1">再来一次</button>'}
    <button class="sec" id="n2">回到这一章</button></div></div>`);
  onBack(() => toCh(i));
  $('#n1').onclick = () => { snd('tap'); if (!ok) again(); else if (nx) start(i, nx[0]); else go(i < 8 ? 'ch' + (i + 2) : 'mock'); };
  $('#n2').onclick = () => toCh(i);
};

// ---------- 速记卡 ----------
const cardHTML = (c, hide) => `<h3>${esc(c[1])}</h3>${c[2] ? fxHTML(c[2], 'big' + (hide ? ' hid' : '')) : ''}<dl class="${hide && !c[2] ? 'fx hid' : ''}"><div><dt>意思</dt><dd>${tx(c[3])}</dd></div><div><dt class="w">小心</dt><dd>${tx(c[4])}</dd></div></dl><p class="ref">${refT(c[5])}</p>`;
const unhide = e => { const h = e.target.closest('.hid'); if (h) { h.classList.remove('hid'); snd('tap'); } };
const cards = (i, n = 0) => {
  const L = CH[i].cards, c = L[n];
  show(`${bar('速记卡', `<button class="tog" id="hd" aria-pressed="${!!S.hide}">${S.hide ? '不遮公式' : '遮住公式'}</button><span>${n + 1}/${L.length}</span>`, (n + 1) / L.length)}
    <div class="wrap nar stack"><section class="panel card" id="cd">${cardHTML(c, S.hide)}</section>
    <div class="two"><button class="sec" id="p" ${n ? '' : 'disabled'}>上一张</button><button class="pri" id="n">${n < L.length - 1 ? '下一张' : '看完了'}</button></div></div>`);
  onBack(() => toCh(i));
  $('#cd').onclick = unhide; fitIn(play);
  $('#hd').onclick = () => { S.hide = S.hide ? 0 : 1; save(); cards(i, n); };
  $('#p').onclick = () => { snd('tap'); cards(i, n - 1); };
  $('#n').onclick = () => { snd('tap'); if (n < L.length - 1) return cards(i, n + 1); mark(i, 'card'); fin(i, 'card', true, '卡片收好了', `${L.length} 张都在公式本里，随时能翻。`); };
};
const peek = id => { const c = CH.flatMap(x => x.cards).find(x => x[0] === id); if (!c) return; pop.innerHTML = `<div class="card">${cardHTML(c)}</div><button class="sec" id="cl">关上</button>`; pop.showModal(); fitIn(pop); $('#cl', pop).onclick = () => pop.close(); pop.scrollTop = 0; };
pop.onclick = e => { if (e.target === pop) pop.close(); };

// ---------- 小实验 ----------
const labGo = i => {
  const D = LABS[i]; let k = 0;
  const id = show(`${bar(CH[i].lab[0], '<span id="rc"></span>', 0)}<div class="wrap nar stack lab"><div class="cv" id="cv"></div><p class="task" id="task" aria-live="polite"></p><div class="ctl" id="ctl"></div><div id="act" class="stack" style="padding:0"></div></div>`);
  onBack(() => toCh(i));
  const alive = () => page === id;
  const round = () => {
    $('#rc').textContent = `${k + 1}/${D.rounds.length}`; $('.prog i').style.width = (k + 1) / D.rounds.length * 100 + '%';
    $('#ctl').innerHTML = $('#act').innerHTML = $('#cv').innerHTML = ''; $('#ctl').inert = false;
    const L = LabKit({ cv: $('#cv'), ctl: $('#ctl'), act: $('#act'), task: s => $('#task').innerHTML = tx(s), tx, alive, snd,
      next: () => { if (++k < D.rounds.length) { round(); scrollTo(0, 0); } else { mark(i, 'lab'); fin(i, 'lab', true, '机关通过', D.end); } }, again: round });
    D.play(L, D.rounds[k], k);
  };
  round();
};

// ---------- 拼解答 ----------
const steps = (i, n = 0) => {
  const L = CH[i].steps, P = L[n], A = P.s.map((s, j) => typeof s === 'string' ? { t: s, need: j ? [j - 1] : [] } : { t: s[0], need: s[1] });
  const pool = mix([...A.map((a, j) => ({ t: a.t, j })), ...P.x.map(x => ({ t: x[0], why: x[1] }))]), put = [];
  show(`${bar('拼解答', `<span>${n + 1}/${L.length}</span>`, (n + 1) / L.length)}<div class="wrap nar stack"><section class="panel"><h3 class="t" style="font-size:22px;margin-bottom:8px">${esc(P.t)}</h3><p class="q">${tx(P.q)}</p><ol class="done1" id="dn"></ol></section><div id="tip" aria-live="polite"></div><div class="pool" id="pl"></div></div>`);
  onBack(() => toCh(i));
  const draw = () => $('#dn').innerHTML = put.map(j => `<li>${tx(A[j].t)}</li>`).join('') + (put.length < A.length ? '<li class="slot">下一步是哪个？</li>' : '');
  draw();
  $('#pl').innerHTML = pool.map((p, k) => `<button data-k="${k}">${tx(p.t)}</button>`).join('');
  $('#pl').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('bad')) return;
    const p = pool[b.dataset.k];
    if (p.why || !A[p.j].need.every(x => put.includes(x))) {
      snd('no'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      if (p.why) b.classList.add('bad');
      $('#tip').innerHTML = `<div class="fb n"><b>${p.why ? '这一步是错的' : '还没轮到这一步'}</b>${p.why ? tx(p.why) : '它要用到的结果，前面还没推出来。'}</div>`;
      return;
    }
    snd('ok'); put.push(p.j); b.remove(); $('#tip').innerHTML = ''; draw();
    if (put.length === A.length) {
      $('#pl').innerHTML = '';
      $('#tip').innerHTML = `<div class="fb y"><b>拼好了</b>${refT(P.ref)}是这道题或同类题。合上手机默写一遍，记得更牢。</div><button class="pri" id="n" style="margin-top:12px">${n < L.length - 1 ? '下一题' : '完成'}</button>`;
      $('#n').onclick = () => { snd('tap'); if (n < L.length - 1) return steps(i, n + 1); mark(i, 'step'); fin(i, 'step', true, '解答拼好了', `${L.length} 道例题的思路都走过一遍了。`); };
      $('#n').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    }
  };
};

// ---------- 岔道口 ----------
const fork = i => {
  const L = mix(CH[i].fork.map((q, j) => ({ q, j }))); let n = 0, ok = 0;
  const ask = () => {
    const { q, j } = L[n], left = Math.random() < .5, id = show(`${bar('岔道口', `<span>${n + 1}/${L.length}</span>`, (n + 1) / L.length)}<div class="wrap nar fk"><p class="q"><span>${tx(q[0])}</span></p>${Art.forkArt()}<div class="lr"><button data-r="${+left}">${tx(q[left ? 1 : 2])}</button><button data-r="${+!left}">${tx(q[left ? 2 : 1])}</button></div><div id="aft" class="stack" aria-live="polite"></div></div>`);
    onBack(() => toCh(i));
    $$('.lr button').forEach((b, s) => b.onclick = () => {
      const good = b.dataset.r === '1'; if (good) ok++; else { S.wrong[`f-${i}-${j}`] = 1; save(); }
      $$('.lr button').forEach(x => { x.disabled = true; x.classList.add(x.dataset.r === '1' ? 'y' : x === b ? 'n' : 'z'); });
      const m = $('#fm'), tx0 = s ? 268 : 92, D = calm.matches ? 1 : 620, t0 = performance.now();
      const f = t => { if (page !== id) return; const u = Math.min(1, (t - t0) / D), y = 34 + u * (good ? 106 : 106), x = 180 + (tx0 - 180) * Math.max(0, (u - .25) / .75) ** 1.4;
        let fall = 0; if (u === 1 && !good) fall = Math.min(1, (t - t0 - D) / 420);
        m.setAttribute('transform', `translate(${x} ${y + fall * fall * 90}) rotate(${(x - 180) * 3 + fall * 200})`);
        if (u < 1 || (!good && fall < 1)) requestAnimationFrame(f); else { m.setAttribute('transform', `translate(${tx0} ${good ? 134 : 230})`); m.innerHTML = Art.mar(0, 0, 17, good ? 'w' : 'x'); } };
      requestAnimationFrame(f);
      setTimeout(() => snd(good ? 'ok' : 'no'), calm.matches ? 0 : 520);
      $('#aft').innerHTML = `<div class="fb ${good ? 'y' : 'n'}" style="margin-top:12px"><b>${good ? '走对了' : '掉下去了'}</b>${tx(q[3])} <button class="lk" id="pk">看速记卡</button></div><button class="pri" id="n">${n < L.length - 1 ? '下一个岔道' : '看结果'}</button>`;
      $('#pk').onclick = () => peek(q[4]);
      $('#n').onclick = () => { snd('tap'); if (++n < L.length) return ask(); const pass = ok >= Math.ceil(L.length * .75); if (pass) mark(i, 'fork'); fin(i, 'fork', pass, pass ? '岔道走通了' : '差一点', `${L.length} 个岔道走对 ${ok} 个${pass ? '。' : `，走对 ${Math.ceil(L.length * .75)} 个就能过。`}${ok < L.length ? '走错的在“捡弹珠”里。' : ''}`, '', () => fork(i)); };
      $('#n').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    });
  };
  ask();
};

// ---------- 选择题：闯关、捡弹珠、模拟卷共用 ----------
// items：[{ k:'q-章-题', q:题目 }]，o：{ title, back, live 是否当场判, done(对的个数, 作答) }
const item = k => { const [t, c, n] = k.split('-'); if (t === 'q') return { k, c: +c, q: CH[c].quiz[n] }; const f = CH[c].fork[n]; return { k, c: +c, q: [f[0], [f[1], f[2]], f[3], f[4], ''] }; };
const run = (items, o) => {
  let n = 0, ok = 0; const log = [];
  const ask = () => {
    const it = items[n], q = it.q, ord = mix(q[1].map((_, j) => j));
    show(`${bar(o.title, `<span>${n + 1}/${items.length}</span>`, (n + 1) / items.length)}<div class="wrap nar stack"><section class="panel"><p class="q">${tx(q[0])}</p><div class="opts">${ord.map((j, p) => `<button class="opt" data-j="${j}"><i>${'ABCD'[p]}</i><span>${tx(q[1][j])}</span></button>`).join('')}</div><div id="aft" aria-live="polite"></div></section><button class="pri" id="n" disabled>${n < items.length - 1 ? '下一题' : '看结果'}</button></div>`);
    onBack(o.back);
    let sel = null;
    $$('.opt').forEach(b => b.onclick = () => {
      if (!o.live) { sel = +b.dataset.j; $$('.opt').forEach(x => x.classList.toggle('sel', x === b)); $('#n').disabled = false; snd('tap'); return; }
      if (sel !== null) return; sel = +b.dataset.j; const good = sel === 0; snd(good ? 'ok' : 'no');
      if (good) { ok++; if (o.pick) delete S.wrong[it.k]; } else S.wrong[it.k] = 1; save();
      $$('.opt').forEach(x => { x.disabled = true; if (x.dataset.j === '0') { x.classList.add('y'); $('i', x).textContent = '✓'; } else if (x === b) { x.classList.add('n'); $('i', x).textContent = '✕'; } });
      $('#aft').innerHTML = `<div class="why ${good ? 'y' : 'n'}"><b>${good ? '对了' : '这题掉进筐里了'}</b>${tx(q[2])}${q[4] ? `<span class="ref">${refT(q[4])}</span>` : ''}<button class="lk" id="pk">看速记卡</button></div>`;
      $('#pk').onclick = () => peek(q[3]);
      $('#n').disabled = false; $('#n').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    });
    $('#n').onclick = () => { if (!o.live) { if (sel === 0) ok++; else S.wrong[it.k] = 1; save(); } log.push({ it, sel }); snd('tap'); if (++n < items.length) ask(); else o.done(ok, log); };
  };
  ask();
};
const quiz = i => run(mix(CH[i].quiz.map((_, n) => item(`q-${i}-${n}`))).slice(0, 8), { title: '闯关题', live: 1, back: () => toCh(i), done: ok => {
  const pass = ok >= 6, first = pass && !did(i, 'quiz'); if (pass) mark(i, 'quiz', ok);
  fin(i, 'quiz', pass, pass ? `${CH[i].no}通关` : '还差一点', `8 道对了 ${ok} 道${pass ? '。' : '，对 6 道就通关。'}${ok < 8 ? '错的在“捡弹珠”里。' : ''}`, pass ? `<div class="egg"><b>课外小知识</b>${esc(CH[i].egg)}</div>` : '', () => quiz(i));
} });

// ---------- 错题本 ----------
const redo = () => {
  const w = wrongs();
  show(`${bar('捡弹珠')}<div class="wrap nar fin"><svg class="m" viewBox="0 0 54 54">${Art.ico.drop.replace(/<\/?svg[^>]*>/g, '')}</svg><h2>${w.length ? `筐里有 ${w.length} 颗` : '筐是空的'}</h2><p>${w.length ? '一次捡 10 颗。重做对了，这颗就从筐里拿走。' : '答错的题会掉进这里，现在一颗也没有。'}</p><div class="stack" style="margin-top:18px">${w.length ? '<button class="pri" id="a">开始捡</button>' : '<button class="pri" id="a">回首页</button>'}</div></div>`);
  onBack(() => go(''));
  $('#a').onclick = () => w.length ? run(mix(w).slice(0, 10).map(item), { title: '捡弹珠', live: 1, pick: 1, back: redo, done: redo }) : go('');
};

// ---------- 模拟卷 ----------
const PLAN = [3, 2, 2, 2, 3, 2, 3, 2, 1];
const mockIntro = () => {
  show(`${bar('模拟卷')}<div class="wrap nar fin"><svg class="m" viewBox="0 0 54 54">${Art.ico.exam.replace(/<\/?svg[^>]*>/g, '')}</svg><h2>20 道选择题</h2><p>九章都有，每题 5 分。中途不告诉你对错，最后一起看。准备好草稿纸和计算器。</p><div class="stack" style="margin-top:18px"><button class="pri" id="a">开始</button>${S.best ? `<p style="color:var(--on)">最好成绩 ${S.best} 分</p>` : ''}</div></div>`);
  onBack(() => go(''));
  $('#a').onclick = () => { const q = CH.flatMap((c, i) => mix(c.quiz.map((_, n) => `q-${i}-${n}`)).slice(0, PLAN[i])).map(item); run(q, { title: '模拟卷', live: 0, back: mockIntro, done: mockEnd }); };
};
const mockEnd = (ok, log) => {
  const sc = ok * 5, by = CH.map((c, i) => { const a = log.filter(l => l.it.c === i); return [c.short, a.filter(l => l.sel === 0).length, a.length, i]; }), bad = log.filter(l => l.sel !== 0);
  const isBest = sc > S.best; if (isBest) { S.best = sc; save(); } snd(sc >= 60 ? 'win' : 'no');
  show(`${bar('模拟卷')}<div class="wrap nar fin"><svg class="m" viewBox="-30 -30 60 60">${Art.mar(0, 0, 24, sc >= 60 ? 'w' : 'x')}</svg><h2>${sc} 分</h2><p>${bad.length ? `错了 ${bad.length} 道，都放进“捡弹珠”了。` : '全对。'}</p><div class="stack" style="margin-top:18px">
    <section class="panel"><h3 class="t" style="font-size:20px">各章对了几道</h3><div class="rows">${by.map(b => `<div><span>${b[0]}</span><i><u style="width:${b[1] / b[2] * 100}%"></u></i><span>${b[1]}/${b[2]}</span></div>`).join('')}</div></section>
    ${bad.map(l => `<section class="panel"><p class="q">${tx(l.it.q[0])}</p><div class="opts"><div class="opt n"><i>✕</i><span>${tx(l.it.q[1][l.sel])}</span></div><div class="opt y"><i>✓</i><span>${tx(l.it.q[1][0])}</span></div></div><div class="why">${tx(l.it.q[2])}<button class="lk" data-c="${l.it.q[3]}">看速记卡</button></div></section>`).join('')}
    <button class="pri" id="a">再来一份</button><button class="sec" id="b">回首页</button></div></div>`);
  onBack(() => go('')); $$('[data-c]').forEach(b => b.onclick = () => peek(b.dataset.c));
  $('#a').onclick = mockIntro; $('#b').onclick = () => go('');
};

// ---------- 公式本 ----------
const book = () => {
  let hide = 0, open = new Set([nextUp() ? nextUp()[0] : 0]);
  show(`${bar('公式本', '<button class="tog" id="hd" aria-pressed="false">遮住公式</button>')}<div class="wrap nar stack"><input class="find" id="fd" type="search" placeholder="搜名称，比如 角动量" aria-label="搜公式" autocomplete="off"><div id="bk" class="stack" style="padding:0"></div></div>`);
  onBack(() => go(''));
  const li = c => `<li><h3>${esc(c[1])}</h3>${c[2] ? fxHTML(c[2], hide ? 'hid' : '') : ''}<p>${tx(c[3])}</p></li>`;
  const draw = () => {
    const w = $('#fd').value.trim();
    $('#bk').innerHTML = CH.map((c, i) => { const L = c.cards.filter(x => !w || (x[1] + x[3] + x[4]).includes(w)); return L.length ? `<details data-i="${i}" ${w || open.has(i) ? 'open' : ''}><summary>${c.no} ${c.short}</summary><ul class="fl">${w || open.has(i) ? L.map(li).join('') : ''}</ul></details>` : ''; }).join('') || '<div class="panel">没有找到，换个词试试。</div>';
    fitIn(play);
  };
  draw();
  $('#fd').oninput = draw;
  $('#bk').onclick = e => { unhide(e); const s = e.target.closest('summary'); if (s && !$('#fd').value.trim()) { e.preventDefault(); const i = +s.parentElement.dataset.i; open.has(i) ? open.delete(i) : open.add(i); draw(); } };
  $('#hd').onclick = () => { hide = 1 - hide; $('#hd').textContent = hide ? '不遮公式' : '遮住公式'; $('#hd').setAttribute('aria-pressed', !!hide); draw(); };
};

Art.hero($('#run1'));
const boot = d => { if (d && d.h && !location.hash) history.replaceState(null, '', '#' + d.h); route(); };
window.claude?.hot?.snapshot?.(() => ({ h: location.hash.slice(1) }));
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
}
