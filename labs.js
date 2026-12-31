/* 九个小实验。LABS[章] = { rounds:[每一关的数据], end:过关后的一句话, play(L, 这一关的数据, 第几关) }。
   画布的宽度固定按 360 算，再放大到屏幕宽。L 是下面 LabKit 给的工具。 */
const LabKit = o => {
  const C = {}, cv = document.createElement('canvas'), x = cv.getContext('2d'), tx = o.tx;
  const pal = () => { const s = getComputedStyle(document.documentElement); for (const n of 'wall hole lip on paper soft line ink mute wood wood2 wood3 red red2 yel yel2 ok no steel steel2 blue'.split(' ')) C[n] = s.getPropertyValue('--' + n).trim(); };
  pal();
  let H = 230, dead = false, frame = null, last = 0, n = 0;
  const live = () => !dead && o.alive() && cv.isConnected;
  const fit = () => { const w = o.cv.clientWidth || 360, d = Math.min(devicePixelRatio || 1, 3), k = w / 360; cv.width = Math.round(w * d); cv.height = Math.round(H * k * d); cv.style.height = H * k + 'px'; x.setTransform(k * d, 0, 0, k * d, 0, 0); };
  const tick = t => { if (!live()) return; requestAnimationFrame(tick); const dt = Math.min(.04, (t - last) / 1000 || 0); last = t; if (++n % 50 === 0) pal(); if (Math.abs(cv.width - Math.round((o.cv.clientWidth || 360) * Math.min(devicePixelRatio || 1, 3))) > 1) fit(); x.clearRect(0, 0, 360, H); if (frame) frame(dt, t / 1000); };
  const el = h => { const t = document.createElement('div'); t.innerHTML = h; return t.firstElementChild; };
  const L = {
    C, x, cv, live, snd: o.snd, task: o.task,
    canvas(h, label, f) { H = h; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', label); o.cv.append(cv); fit(); frame = f; requestAnimationFrame(tick); },
    draw(f) { frame = f; },
    // 指针位置换成画布坐标
    at(e) { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * 360 / b.width, (e.clientY - b.top) * 360 / b.width]; },
    slider(q) {
      const d = el(`<div class="sl"><label><span>${tx(q.label)}</span><output></output></label><div><button aria-label="调小">−</button><input type="range" min="${q.min}" max="${q.max}" step="${q.step}" value="${q.val}" aria-label="${q.name || q.label.replace(/\$/g, '')}"><button aria-label="调大">+</button></div></div>`), i = d.querySelector('input'), out = d.querySelector('output'), b = d.querySelectorAll('button');
      const f = () => { out.textContent = (q.fmt ? q.fmt(+i.value) : +(+i.value).toFixed(3)) + (q.unit ? ' ' + q.unit : ''); if (q.on) q.on(+i.value); };
      i.oninput = f; b[0].onclick = () => { i.stepDown(); f(); }; b[1].onclick = () => { i.stepUp(); f(); };
      o.ctl.append(d); f(); return { get v() { return +i.value; }, el: d };
    },
    // push：只当按钮用，点完不留下选中的样子
    seg(label, opts, on, push) {
      const d = el(`<div class="sg ${label ? '' : 'solo'}">${label ? `<span>${tx(label)}</span>` : ''}<div role="group">${opts.map((t, i) => `<button data-i="${i}" aria-pressed="false">${tx(t)}</button>`).join('')}</div></div>`); let v = null;
      d.onclick = e => { const b = e.target.closest('button'); if (!b || o.ctl.inert) return; v = +b.dataset.i; if (!push) d.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k === b)); o.snd('tap'); if (on) on(v); };
      o.ctl.append(d); return { get v() { return v; }, el: d };
    },
    go(text, f, off) { const b = el(`<button class="pri">${text}</button>`); b.disabled = !!off; b.onclick = () => { b.remove(); o.ctl.inert = true; o.snd('tap'); f(); }; o.act.append(b); return b; },
    end(ok, title, html) {
      if (dead) return; o.ctl.inert = true; o.snd(ok ? 'ok' : 'no');
      const d = el(`<div class="stack" style="padding:0"><div class="fb ${ok ? 'y' : 'n'}" aria-live="polite"><b>${title}</b>${tx(html)}</div><button class="${ok ? 'pri' : 'sec'}">${ok ? '下一关' : '再试一次'}</button></div>`);
      d.querySelector('button').onclick = () => { dead = true; o.snd('tap'); ok ? o.next() : o.again(); };
      o.act.replaceChildren(d); d.querySelector('button').scrollIntoView({ block: 'nearest' });
    },
    note(html, ok = false) { o.act.innerHTML = `<div class="fb ${ok ? 'y' : ''}">${tx(html)}</div>`; },
    // ---- 画图 ----
    txt(s, a, b, { z = 15, c = C.ink, al = 'left', f = '700 @px "PingFang SC","Noto Sans CJK SC",system-ui,sans-serif' } = {}) { x.font = f.replace('@', z); x.fillStyle = c; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, a, b); },
    math(s, a, b, q = {}) { L.txt(s, a, b, { z: 18, ...q, f: 'italic @px KaTeX_Main,"Times New Roman",serif' }); },
    line(p, c, w = 3, dash = []) { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.setLineDash(dash); x.stroke(); x.setLineDash([]); },
    rect(a, b, w, h, c, r = 0) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = c; x.fill(); },
    arr(x1, y1, x2, y2, c, w = 5) { const a = Math.atan2(y2 - y1, x2 - x1), d = Math.hypot(x2 - x1, y2 - y1); if (d < 2) return; const k = Math.min(w * 2.8, d); x.strokeStyle = x.fillStyle = c; x.lineWidth = w; x.lineCap = 'butt'; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2 - Math.cos(a) * k * .8, y2 - Math.sin(a) * k * .8); x.stroke(); x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - Math.cos(a - .5) * k * 1.15, y2 - Math.sin(a - .5) * k * 1.15); x.lineTo(x2 - Math.cos(a + .5) * k * 1.15, y2 - Math.sin(a + .5) * k * 1.15); x.fill(); },
    ball(a, b, R, { c = C.steel, m = '', s = '', rot = 0, al = 1 } = {}) {
      x.save(); x.translate(a, b); x.rotate(rot); x.scale(R / 20, R / 20); x.globalAlpha *= al;
      x.beginPath(); x.arc(0, 0, 20, 0, 7); x.fillStyle = c; x.fill();
      x.beginPath(); x.arc(0, 0, 20, -.52, 2.09); x.arc(-6.6, -6.6, 25.2, 1.71, -.14, true); x.fillStyle = '#0b1c3a38'; x.fill();
      x.beginPath(); x.ellipse(-8, -11, 6, 3.6, -.6, 0, 7); x.fillStyle = '#ffffffd9'; x.fill();
      const K = '#0c1a33'; x.strokeStyle = x.fillStyle = K; x.lineWidth = 2.6; x.lineCap = 'round';
      if (s) { x.fillStyle = x.strokeStyle = '#fff'; x.font = '700 21px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 1.5); }
      else if (m === 'x') { for (const e of [-7, 7]) { x.beginPath(); x.moveTo(e - 3, -5); x.lineTo(e + 3, 1); x.moveTo(e + 3, -5); x.lineTo(e - 3, 1); x.stroke(); } x.beginPath(); x.arc(0, 11, 4.5, 3.5, 5.9); x.stroke(); }
      else { if (m === 'w') for (const e of [-7, 7]) { x.beginPath(); x.arc(e, 0, 4, 3.4, 6); x.stroke(); } else for (const e of [-6, 6]) { x.beginPath(); x.ellipse(e, -2, 2.7, 4.3, 0, 0, 7); x.fill(); }
        x.beginPath(); if (m === 'o') { x.ellipse(0, 9, 3.4, 4, 0, 0, 7); x.fill(); } else { x.arc(0, 4.5, 6, .45, 2.7); x.stroke(); } }
      x.restore();
    },
    board(x1, y, x2, h = 11) { L.rect(x1, y, x2 - x1, h, C.wood); L.rect(x1, y + h - 4, x2 - x1, 4, C.wood2); L.rect(x1, y, x2 - x1, 2.5, C.wood3); }
  };
  return L;
};
const num = (v, d = 2) => String(+v.toFixed(d)), mn = (v, d) => num(v, d).replace('-', '−'); // mn 用在画布上，负号用真正的减号
const sup = v => { const e = Math.floor(Math.log10(Math.abs(v))); return e >= 4 || e <= -3 ? `${num(v / 10 ** e)}\\times10^{${e}}` : num(v); };

const LABS = [
// ==================== 第一章 过弯不翻车 ====================
{
  end: '转弯靠法向加速度，它等于速度的平方除以半径。',
  rounds: [
    { by: 'v', R: 50, a: 8, ans: 20, lo: 5, hi: 60, st: 1, v0: 10, t: r`弯道半径 50 m，法向加速度最多 8 m/s²。把速度调到不飞出去的最大值。` },
    { by: 'v', R: 200, a: 8, ans: 40, lo: 5, hi: 100, st: 1, v0: 20, t: r`半径变成 4 倍，200 m，法向加速度的上限还是 8 m/s²。这次最快能开多少？` },
    { by: 'R', v: 30, a: 4.5, ans: 200, lo: 50, hi: 400, st: 10, v0: 100, t: r`速度定在 30 m/s，法向加速度最多 4.5 m/s²。弯道半径至少修多大？修太大浪费地方。` },
    { by: 'v', R: 50, a: 10, at: 6, ans: 20, lo: 5, hi: 60, st: 1, v0: 10, t: r`一边刹车一边过弯。总加速度最多 10 m/s²，刹车的切向加速度占了 6 m/s²，半径 50 m。最快多少？` },
    { by: 'R', v: 60, a: .49, ans: 7347, lo: 1000, hi: 12000, st: 100, v0: 1200, t: r`课件上的高铁题：216 km/h，法向加速度不超过 $0.05g=0.49$ m/s²。半径至少多大？` }
  ],
  play(L, q) {
    const { x, C } = L; let s = 60, on = false, ok, slow, v = q.v, R = q.R, fly = 0, lab = 0;
    const by = q.by === 'v';
    const sl = L.slider({ label: by ? '速度 $v$' : '半径 $R$', name: by ? '速度' : '半径', min: q.lo, max: q.hi, step: q.st, val: q.v0, unit: by ? 'm/s' : 'm', on: k => by ? v = k : R = k });
    const rd = () => by ? (R > 100 ? 82 : 66) : 48 + 34 * (R - q.lo) / (q.hi - q.lo);
    L.task(q.t);
    L.canvas(232, '弹珠沿直道进入一个半圆形弯道', dt => {
      const r0 = rd(), cx = 218, cy = 196 - r0, S1 = cx + 30, tot = S1 + Math.PI * r0;
      const pos = d => d < S1 ? [d - 30, 196, 0] : d < tot ? (h => [cx + r0 * Math.sin(h), cy + r0 * Math.cos(h), -h])((d - S1) / r0) : [cx - (d - tot), cy - r0, -Math.PI];
      const road = (c, w, ds) => { x.beginPath(); x.moveTo(-30, 196); x.lineTo(cx, 196); x.arc(cx, cy, r0, Math.PI / 2, -Math.PI / 2, true); x.lineTo(-30, cy - r0); x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'butt'; x.setLineDash(ds || []); x.stroke(); x.setLineDash([]); };
      road('#2f4263', 44); road('#ffffff', 2.5, [12, 12]);
      L.line([[cx, cy], [cx + r0 * .94, cy]], C.mute, 2.5, [5, 5]); L.rect(cx - 4, cy - 4, 8, 8, C.mute, 4);
      L.txt(`R = ${R} m`, cx - 10, cy, { al: 'right', z: 16 });
      if (on) s += (110 + 150 * Math.min(1.8, by ? v / q.ans : Math.sqrt(q.ans / R))) * dt;
      if (on && !ok && s > S1) { fly += dt; const X = s - 30; L.line([[cx - 10, 196], [Math.min(X, 356), 196]], C.no, 3, [6, 6]); L.ball(X, 196 - fly * 14, 15, { m: 'x', rot: fly * 9 }); if (X > 392 && on !== 2) { on = 2; done(); } return; }
      const [px, py, a] = pos(s), turn = s > S1 && s < tot;
      if (turn) { L.arr(px, py, px + Math.cos(a) * 58, py + Math.sin(a) * 58, C.yel, 6); L.math('v', px + Math.cos(a) * 72, py + Math.sin(a) * 72, { al: 'center', c: C.ink }); const d = 40 / r0; L.arr(px, py, px + (cx - px) * d, py + (cy - py) * d, C.red, 6); }
      L.ball(px, py, 15, { m: turn ? 'o' : on ? 'w' : '' });
      if (on && s > tot + 235 && on !== 2) { on = 2; done(); }
    });
    const done = () => {
      const an = v * v / R, lim = q.at ? Math.sqrt(q.a ** 2 - q.at ** 2) : q.a, eq = r`$a_n=\frac{v^2}R=\frac{${v}^2}{${R}}\approx${num(an)}$ m/s²`;
      if (!ok) return L.end(false, '飞出去了', `${eq}，超过了上限 ${num(lim)} m/s²。看，它是沿切线飞走的。${q.at ? r`提示：$a_t$ 和 $a_n$ 垂直，$a_n$ 最多 $\sqrt{10^2-6^2}=8$。` : ''}`);
      if (slow) return L.end(false, by ? '过去了，但还能更快' : '过去了，但修得太大', `${eq}，离上限 ${num(lim)} m/s² 还远。${by ? r`用 $v=\sqrt{a_nR}$ 算出最大值。` : r`用 $R=\frac{v^2}{a_n}$ 算出最小值。`}`);
      L.end(true, '刚刚好', eq + '，正好在上限以内。' + (q.at ? r`切向 6、法向 8，合起来 $\sqrt{6^2+8^2}=10$。` : R === 200 && by ? '半径变成 4 倍，最大速度只变成 2 倍，因为速度带平方。' : q.ans === 7347 ? r`最小半径约 $7.3\times10^3$ m。课件上的得数 $1.2\times10^3$ 是笔误。` : ''));
    };
    L.go(by ? '放球' : '修好了，放球', () => { const an = v * v / R, lim = q.at ? Math.sqrt(q.a ** 2 - q.at ** 2) : q.a; ok = an <= lim * (1 + 1e-9); slow = by ? v < q.ans * .97 : R > q.ans * 1.06; on = 1; s = 20; });
  }
},
// ==================== 第二章 碰碰球 ====================
{
  end: '不管怎么撞，总动量那一条始终没变。动能可不一定。',
  rounds: [
    { k: 'stick', m1: 2, m2: 3, v2: 0, goal: 2, ans: 5, t: '2 kg 的小质点撞上静止的 3 kg 红球，粘在一起。要让它们一起以 2 m/s 前进，小质点该跑多快？' },
    { k: 'bounce', m1: 2, m2: 2, v2: 0, goal: 4, ans: 4, t: '两个球一样重，做完全弹性碰撞。要让红球以 4 m/s 弹出去，小质点该跑多快？' },
    { k: 'stick', m1: 3, m2: 2, v2: -6, goal: 0, ans: 4, t: '2 kg 的红球以 6 m/s 迎面冲来，小质点重 3 kg。它该跑多快，才能粘住以后两个都停下？' },
    { k: 'split', m1: 1, m2: 4, v1: -8, ans: 2, t: '两个球夹着压紧的弹簧，原来都不动。松开后，1 kg 的小质点以 8 m/s 往左弹。4 kg 的红球往右多快？' },
    { k: 'loss', m1: 2, m2: 3, v1: 5, v2: 0, ans: 15, t: '回放第 1 关：2 kg 的球以 5 m/s 撞上静止的 3 kg 的球，粘住后一起以 2 m/s 前进。动能少了多少？' }
  ],
  play(L, q) {
    const { C } = L, ra = 12 + 5 * Math.cbrt(q.m1), rb = 12 + 5 * Math.cbrt(q.m2), Y = 104, split = q.k === 'split', loss = q.k === 'loss';
    let v1 = split || loss ? q.v1 : 2, v2 = split ? 2 : q.v2, a = split ? 170 : 44, b = split ? a + ra + rb + 16 : q.v2 < 0 ? 316 : 206, on = false, hit = false, after = 0, u1, u2;
    L.task(q.t);
    if (split) L.slider({ label: '红球的速度', min: .5, max: 8, step: .5, val: 5, unit: 'm/s', on: k => v2 = k });
    else if (loss) L.slider({ label: '损失的动能', min: 0, max: 25, step: 1, val: 5, unit: 'J', on: k => q.pick = k });
    else L.slider({ label: '小质点的速度', min: 1, max: 10, step: .5, val: 2, unit: 'm/s', on: k => v1 = k });
    const K = 118 / Math.max(q.m1 * 10, q.m2 * Math.abs(v2 || 0), 12);
    const bars = () => {
      const c1 = hit || split && on ? u1 : split ? 0 : v1, c2 = hit || split && on ? u2 : split ? 0 : v2, p = [q.m1 * c1, q.m2 * c2]; p.push(p[0] + p[1]);
      if (loss) { const e = on && hit ? [25, 10] : [25, null]; ['碰前', '碰后'].forEach((n, i) => { const y = 150 + i * 32; L.txt(n, 12, y, { z: 14, c: C.mute }); L.rect(56, y - 9, 250, 18, C.soft, 9); if (e[i] !== null) { L.rect(56, y - 9, e[i] * 9, 18, i ? C.red : C.yel, 9); L.txt(e[i] + ' J', 64 + e[i] * 9, y, { z: 14 }); } }); L.txt('动能', 12, 212, { z: 13, c: C.mute }); return; }
      ['小质点', '红球', '总动量'].forEach((n, i) => { const y = 142 + i * 27; L.txt(n, 12, y, { z: 14, c: i === 2 ? C.ink : C.mute }); L.line([[200, y - 11], [200, y + 11]], C.line, 2); const w = p[i] * K, c = i ? i === 1 ? C.red : C.blue : C.yel; if (Math.abs(w) > .5) L.rect(w > 0 ? 200 : 200 + w, y - 8, Math.abs(w), 16, c, 5); L.txt(mn(p[i], 1), w >= 0 ? 206 + w : 194 + w, y, { z: 14, al: w >= 0 ? 'left' : 'right' }); });
      L.txt('动量，单位 kg·m/s', 12, 222, { z: 12, c: C.mute });
    };
    L.canvas(236, '两个球在木板上碰撞，下面的横条是它们的动量', dt => {
      L.board(0, Y, 360, 12);
      if (on) {
        if (!hit && !split) { a += v1 * 21 * dt; b += v2 * 21 * dt; if (b - a <= ra + rb) { hit = true; b = a + ra + rb; L.snd('tap'); } }
        else { a += u1 * 21 * dt; b += u2 * 21 * dt; after += dt; }
        if (on !== 2 && after > (Math.abs(u2) * 21 > 60 ? 1.3 : 1.7)) { on = 2; done(); }
      }
      if (split && !hit) { const s0 = a + ra, s1 = b - rb, z = 7; L.line(Array.from({ length: z * 2 + 1 }, (_, i) => [s0 + (s1 - s0) * i / (z * 2), Y - 20 + (i % 2 ? 9 : -9) * (i && i < z * 2 ? 1 : 0)]), C.steel2, 3); if (on && after > .12) hit = true; }
      L.ball(a, Y - ra, ra, { m: hit ? (q.k === 'stick' && Math.abs(u1) < .01 ? '' : 'o') : on ? 'w' : '' }); L.ball(b, Y - rb, rb, { c: C.red, m: hit ? 'o' : '' });
      L.txt(q.m1 + ' kg', a, Y - ra * 2 - 13, { z: 14, al: 'center' }); L.txt(q.m2 + ' kg', b, Y - rb * 2 - 13, { z: 14, al: 'center' });
      bars();
    });
    const done = () => {
      if (split) return Math.abs(v2 - q.ans) < .01 ? L.end(true, '总动量还是零', r`原来总动量是零，松开后也要是零：$4v=1\times8$，$v=2$ m/s。轻的跑得快，重的跑得慢。`) : L.end(false, '总动量变了，不可能', r`这样总动量是 ${mn(4 * v2 - 8, 1)} kg·m/s，可是松开之前是零。弹簧的力是内力，改变不了总动量。`);
      if (loss) return q.pick === q.ans ? L.end(true, '算对了', r`碰前 $\frac12\times2\times5^2=25$ J，碰后 $\frac12\times5\times2^2=10$ J，少了 15 J，变成了热和形变。`) : L.end(false, '再算一次', r`动能是 $\frac12mv^2$。碰前只有小质点在动，碰后是 5 kg 一起以 2 m/s 动。`);
      const got = q.k === 'stick' ? u1 : u2, ok = Math.abs(got - q.goal) < .01;
      if (q.k === 'bounce') return ok ? L.end(true, '交换了速度', '质量相同的两个球做弹性碰撞，正好交换速度。小质点停下，红球带着 4 m/s 走了。') : L.end(false, `红球是 ${mn(got)} m/s`, '两个球一样重，弹性碰撞后会怎么样？看看小质点剩下多少速度。');
      ok ? L.end(true, q.goal ? '正好' : '都停下了', q.goal ? r`动量守恒：$2v=(2+3)\times2$，$v=5$ m/s。` : r`总动量要正好是零：$3v=2\times6$，$v=4$ m/s。`) : L.end(false, `碰后是 ${mn(got)} m/s`, r`碰后的速度等于总动量除以总质量，$v'=\frac{m_1v_1+m_2v_2}{m_1+m_2}$。`);
    };
    L.go(split ? '松开弹簧' : loss ? '回放' : '撞', () => { on = 1; if (split) { u1 = v1; u2 = v2; } else if (q.k === 'bounce') { u1 = (q.m1 - q.m2) / (q.m1 + q.m2) * v1; u2 = 2 * q.m1 / (q.m1 + q.m2) * v1; } else u1 = u2 = (q.m1 * v1 + q.m2 * v2) / (q.m1 + q.m2); });
  }
},
// ==================== 第三章 冰场和水管 ====================
{
  end: '收臂变快靠角动量守恒，管子变细靠连续性方程，血管的半径差一点就差很多。',
  rounds: [
    { k: 'skate', J: 6, w: 2, goal: 6, ans: 2, t: r`张开手臂时 $J=6$ kg·m²，$\omega=2$ rad/s。要转到 6 rad/s，得把转动惯量收到多少？冰面没有摩擦。` },
    { k: 'skate', J: 2, w: 9, goal: 3, ans: 6, t: r`现在 $J=2$ kg·m²，$\omega=9$ rad/s，转得太快了。想降到 3 rad/s，得把手臂张到 $J$ 等于多少？` },
    { k: 'rod', ans: 2, t: r`细棒绕中心转，某个力矩让它的角加速度是 8 rad/s²。把转轴移到一端，力矩不变，角加速度变成多少？` },
    { k: 'pipe', S: 6, v: 1, goal: 3, ans: 2, t: r`粗管截面积 6 cm²，流速 1 m/s。要让细管里的流速达到 3 m/s，细管的截面积修成多少？` },
    { k: 'vein', ans: 16, t: '一段血管的半径缩到了原来的一半。要保住原来的流量，两端的压强差得变成原来的几倍？' }
  ],
  play(L, q) {
    const { x, C } = L; L.task(q.t); let th = 0, on = false, T = 0, val = 0;
    if (q.k === 'skate') {
      const M = q.J * q.w; let J = q.J;
      L.slider({ label: '转动惯量 $J$', min: 1, max: 6.5, step: .5, val: q.J, unit: 'kg·m²', on: k => J = k });
      L.canvas(232, '小质点张着手臂在冰面上旋转', dt => {
        th += M / J * dt; if (on) { T += dt; if (T > 1.5 && on !== 2) { on = 2; J === q.ans ? L.end(true, `正好 ${q.goal} rad/s`, r`$J\omega$ 不变：$${q.J}\times${q.w}=${J}\times${q.goal}$。${q.goal > q.w ? '收臂，转动惯量变小，就转得快。' : '张臂，转动惯量变大，就转得慢。'}`) : L.end(false, `现在是 ${num(M / J)} rad/s`, r`角动量守恒：$J\omega=${q.J}\times${q.w}=${M}$，要除以想要的角速度。`); } }
        x.beginPath(); x.ellipse(180, 190, 150, 28, 0, 0, 7); x.fillStyle = C.soft; x.fill(); x.beginPath(); x.ellipse(180, 192, 46, 8, 0, 0, 7); x.fillStyle = C.line; x.fill();
        const l = 40 + 92 * Math.sqrt((J - 1) / 5.5), c = Math.cos(th), s = Math.sin(th), Y = 134;
        const w = [[c, s, C.red], [-c, -s, C.yel]].sort((a, b) => a[1] - b[1]);
        const arm = k => { L.line([[180, Y], [180 + k[0] * l, Y + k[1] * 13]], C.steel2, 7); L.ball(180 + k[0] * l, Y + k[1] * 13, 13 + k[1] * 3, { c: k[2], s: ' ' }); };
        arm(w[0]); L.line([[180, Y], [180, 188]], C.steel2, 8); L.ball(180, Y - 38, 32, { m: M / J > 5 ? 'x' : 'w' }); L.line([[180, Y - 8], [180, Y + 16]], C.steel2, 12); arm(w[1]);
        L.txt(`J = ${J}`, 14, 22, { z: 16 }); L.txt(on ? `ω = ${num(M / J)} rad/s` : 'ω = ?', 346, 22, { z: 16, al: 'right', c: on ? C.blue : C.mute });
      });
      L.go('就这样转', () => on = 1);
    } else if (q.k === 'rod') {
      let w = 0; L.slider({ label: '新的角加速度', min: 1, max: 32, step: 1, val: 8, unit: 'rad/s²', on: k => val = k });
      L.canvas(232, '一根细棒绕轴转动', dt => {
        if (on) { T += dt; w += (T < 1.6 ? 2 : 0) * dt * 1.6; } else w = Math.min(w + 8 * dt * .5, 5); th += w * dt;
        x.save(); x.translate(180, on ? 118 : 118); x.rotate(th); if (on) x.translate(48, 0); L.rect(-52, -8, 104, 16, C.wood, 6); L.rect(-52, 3, 104, 5, C.wood2, 2); x.restore();
        L.ball(180, 118, 13, { m: on ? '' : 'w' }); L.txt(on ? '轴在一端' : '轴在中心', 14, 22, { z: 16 });
        if (T > 1.9 && on !== 2) { on = 2; val === q.ans ? L.end(true, '变成四分之一', r`转动惯量从 $\frac1{12}ml^2$ 变成 $\frac13ml^2$，大了 4 倍。$\alpha=\frac MJ$，就从 8 变成 2。`) : L.end(false, '再想想', r`轴在中心时 $J=\frac1{12}ml^2$，在一端时 $J=\frac13ml^2$。力矩没变，$\alpha=\frac MJ$。`); }
      });
      L.go('移动转轴', () => { on = 1; w = 0; });
    } else if (q.k === 'pipe') {
      let S = 4; const dots = Array.from({ length: 46 }, () => [Math.random() * 360, Math.random() * 2 - 1]);
      L.slider({ label: '细管截面积', min: 1, max: 6, step: .5, val: 4, unit: 'cm²', on: k => S = k });
      L.canvas(232, '水从粗管流进细管，竖管里的水柱显示压强', dt => {
        const h1 = 34, h2 = 34 * Math.sqrt(S / 6), Y = 158, hh = a => a < 150 ? h1 : a > 200 ? h2 : h1 + (h2 - h1) * (1 - Math.cos((a - 150) / 50 * Math.PI)) / 2;
        const edge = g => Array.from({ length: 37 }, (_, i) => [i * 10, Y + g * hh(i * 10)]); const v2 = 6 / S;
        x.beginPath(); edge(-1).forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); edge(1).reverse().forEach(p => x.lineTo(...p)); x.fillStyle = '#4aa3ff'; x.fill();
        const col = (cx, h) => { L.rect(cx - 8, 26, 16, 100, C.soft, 0); const k = on ? 92 - h : 60; L.rect(cx - 8, Y - 34 - k + (cx > 200 ? 34 - h2 : 0), 16, k + 6, '#4aa3ff'); L.line([[cx - 9, 24], [cx - 9, Y - hh(cx)]], C.steel2, 3); L.line([[cx + 9, 24], [cx + 9, Y - hh(cx)]], C.steel2, 3); };
        col(80, 10); col(280, on ? 10 + Math.min(62, (v2 * v2 - 1) * 5) : 32);
        L.line(edge(-1), C.steel2, 5); L.line(edge(1), C.steel2, 5);
        for (const d of dots) { d[0] += 34 * 34 / hh(d[0]) * (34 / hh(d[0])) * dt * .9; if (d[0] > 364) { d[0] = -4; d[1] = Math.random() * 1.7 - .85; } x.beginPath(); x.arc(d[0], Y + d[1] * hh(d[0]) * .86, 2.6, 0, 7); x.fillStyle = '#ffffffd0'; x.fill(); }
        L.txt('1 m/s', 80, 212, { al: 'center' }); L.txt(on ? num(v2) + ' m/s' : '? m/s', 280, 212, { al: 'center', c: on ? C.blue : C.mute }); L.txt('压强', 100, 40, { z: 13, c: C.mute }); L.txt('压强', 300, 40, { z: 13, c: C.mute });
        if (on) { T += dt; if (T > 1.5 && on !== 2) { on = 2; S === q.ans ? L.end(true, '正好 3 m/s', r`$S_1v_1=S_2v_2$，$6\times1=2\times3$。再看水柱：细管流得快，压强反而小，这就是伯努利方程。`) : L.end(false, `细管里是 ${num(v2)} m/s`, r`每秒流过的体积相同：$S_2=\frac{S_1v_1}{v_2}$。`); } }
      });
      L.go('通水', () => on = 1);
    } else {
      const cells = Array.from({ length: 16 }, () => [Math.random() * 360, Math.random() * 1.5 - .75, Math.random() * 6]);
      L.slider({ label: '压强差的倍数', min: 1, max: 32, step: 1, val: 2, unit: '倍', on: k => val = k });
      L.canvas(232, '一段变窄的血管，红细胞在里面流动', dt => {
        const hh = a => { const u = Math.max(0, 1 - Math.abs(a - 180) / 110); return 44 - 22 * (u * u * (3 - 2 * u)); }, Y = 96, k = (on ? val : 2) / 16;
        const e = g => Array.from({ length: 37 }, (_, i) => [i * 10, Y + g * hh(i * 10)]);
        x.beginPath(); e(-1).forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); e(1).reverse().forEach(p => x.lineTo(...p)); x.fillStyle = '#ff9d92'; x.fill(); L.line(e(-1), C.red2, 9); L.line(e(1), C.red2, 9);
        for (const c of cells) { c[0] += 60 * k * (44 / hh(c[0])) ** 2 * dt; if (c[0] > 372) c[0] = -12; x.save(); x.translate(c[0], Y + c[1] * hh(c[0]) * .8); x.rotate(c[2]); x.beginPath(); x.ellipse(0, 0, 10, 6.5, 0, 0, 7); x.fillStyle = '#d8281a'; x.fill(); x.beginPath(); x.ellipse(0, 0, 5, 2.8, 0, 0, 7); x.fillStyle = '#ff7466'; x.fill(); x.restore(); }
        L.txt('流量', 14, 186, { z: 15 }); L.rect(58, 176, 210, 20, C.soft, 10); L.rect(58, 176, Math.min(210, 105 * k), 20, Math.abs(k - 1) < .01 ? C.ok : C.red, 10); L.line([[163, 170], [163, 202]], C.ink, 3); L.txt('原来的流量', 163, 216, { z: 13, al: 'center', c: C.mute }); L.txt(on ? num(k * 100, 0) + '%' : '?', 280, 186, { z: 17, c: C.blue });
        if (on) { T += dt; if (T > 1.5 && on !== 2) { on = 2; val === q.ans ? L.end(true, '流量回来了', r`$Q\propto r^4\Delta P$。半径减半，$\left(\frac12\right)^4=\frac1{16}$，压强差要 16 倍才补得回来。血管窄一点，后果就很严重。`) : L.end(false, `流量是原来的 ${num(k * 100, 0)}%`, r`泊肃叶方程里，流量跟半径的 4 次方成正比：$\left(\frac12\right)^4$ 是多少？`); } }
      });
      L.go('加压', () => on = 1);
    }
  }
},
// ==================== 第四章 停指针 ====================
{
  end: '先看位置，再看往哪边动，初相就定下来了。',
  rounds: [
    { g: 0, see: 1, t: r`$t=0$ 时小球在最右边 $x_0=A$ 处，速度是零。转动指针，让它处在这个状态。`, y: r`$\cos\varphi=1$，$\varphi=0$，振动方程是 $x=A\cos\omega t$。` },
    { g: 90, see: 1, t: r`$t=0$ 时小球过平衡位置，正往负方向（左）跑。转动指针，注意小球的箭头。`, y: r`$x_0=0$，$v_0<0$，指针在正上方，$\varphi=\frac\pi2$。` },
    { g: 60, t: r`这次看不见小球。$t=0$ 时 $x_0=\frac A2$，正往负方向跑。指针该指哪？`, y: r`$\cos\varphi=\frac12$，$v_0<0$ 选上半圆，$\varphi=\frac\pi3$。` },
    { g: 300, t: r`$t=0$ 时还是 $x_0=\frac A2$，但是正往正方向跑。指针该指哪？`, y: r`位置一样，$v_0>0$ 要选下半圆，$\varphi=-\frac\pi3$，也就是 $\frac{5\pi}3$。` },
    { g: 120, t: r`$t=0$ 时 $x_0=-\frac A2$，正往负方向跑。指针该指哪？`, y: r`$\cos\varphi=-\frac12$，$v_0<0$ 选上半圆，$\varphi=\frac{2\pi}3$。` },
    { k: 'tank', t: r`两个波源同相振动。把 P 点移到第一个减弱的地方，也就是波程差等于 $\frac\lambda2$ 的位置。` }
  ],
  play(L, q) {
    const { x, C } = L; L.task(q.t);
    if (q.k === 'tank') {
      const lam = 26, S = [[180 - 39, 34], [180 + 39, 34]], Yp = 196, im = document.createElement('canvas'); im.width = 120; im.height = 78; const g = im.getContext('2d'), D = g.createImageData(120, 78);
      let px = 180, on = false; const rr = a => S.map(s => Math.hypot(a - s[0], Yp - s[1]) / lam);
      L.slider({ label: 'P 点的位置', min: 0, max: 100, step: 1, val: 0, fmt: v => v === 0 ? '正中间' : v, on: v => px = 180 + v * 1.5 });
      L.canvas(236, '两个波源的干涉图样，下面有一个可以移动的 P 点', (dt, t) => {
        for (let j = 0; j < 78; j++) for (let i = 0; i < 120; i++) { const a = i * 3 + 1.5, b = j * 3 + 1.5, d1 = Math.hypot(a - S[0][0], b - S[0][1]), d2 = Math.hypot(a - S[1][0], b - S[1][1]), h = (Math.cos(2 * Math.PI * d1 / lam - t * 5) + Math.cos(2 * Math.PI * d2 / lam - t * 5)) / 2, k = (j * 120 + i) * 4; D.data[k] = 40 + 90 * Math.max(0, h); D.data[k + 1] = 110 + 100 * h; D.data[k + 2] = 215 + 40 * h; D.data[k + 3] = 255; }
        g.putImageData(D, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(im, 0, 0, 360, 234);
        const [a, b] = rr(px); L.line([S[0], [px, Yp]], '#fff', 2.5, [6, 5]); L.line([S[1], [px, Yp]], '#fff', 2.5, [6, 5]);
        S.forEach((s, i) => { L.rect(s[0] - 8, s[1] - 8, 16, 16, '#ffcd2b', 8); L.txt('S' + '₁₂'[i], s[0] + (i ? 14 : -14), s[1] - 12, { c: '#fff', al: i ? 'left' : 'right' }); });
        const amp = Math.abs(Math.cos(Math.PI * (b - a))), y = Yp + Math.cos(-t * 5 + Math.PI * (a + b)) * amp * 11; L.ball(px, y, 13, { m: amp < .1 ? '' : 'o' }); L.txt('P', px + 18, y - 14, { c: '#fff' });
        L.rect(6, 208, 172, 24, '#06122bcc', 8); L.txt(`r₁ = ${num(a)} λ`, 14, 220, { c: '#fff', z: 14 }); L.txt(`r₂ = ${num(b)} λ`, 98, 220, { c: '#fff', z: 14 });
      });
      const b = () => L.go('就在这里', () => { const [a, c] = rr(px), d = Math.abs(a - c); Math.abs(d - .5) < .035 ? L.end(true, '这里的水几乎不动', r`两边的路程差 $\frac\lambda2$，两列波到这里正好反相，互相抵消。`) : L.end(false, `波程差是 ${num(d)} λ`, d < .1 ? '波程差接近零，两列波同相，这里是加强最厉害的地方。' : r`两个 $r$ 相减，凑出 0.5 就对了。`); }); b();
      return;
    }
    const cx = 180, cy = 92, R = 74, B = 204; let ang = q.g === 0 ? 135 : 0, on = false, T = 0, drag = false; const set = a => ang = ((Math.round(a / 15) * 15) % 360 + 360) % 360;
    const f = e => { const [a, b] = L.at(e); set(Math.atan2(cy - b, a - cx) * 180 / Math.PI); };
    L.canvas(250, '一根指针绕圆心转动，下面是弹簧上的小球，位置是指针尖的投影', dt => {
      if (on) { T += dt; } const a = (ang + (T > .5 && on !== 2 ? (T - .5) * 62 : 0)) * Math.PI / 180, X = cx + R * Math.cos(a), Y = cy - R * Math.sin(a), see = q.see || on;
      x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fillStyle = C.soft; x.fill(); L.line([[cx - R - 24, cy], [cx + R + 30, cy]], C.line, 3); L.math('x', cx + R + 38, cy, { c: C.mute });
      x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 24, 0, -a % (2 * Math.PI) || -.001, true); x.fillStyle = C.yel; x.globalAlpha = .55; x.fill(); x.globalAlpha = 1;
      if (see) L.line([[X, Y], [X, B - 16]], C.mute, 2, [4, 5]);
      L.arr(cx, cy, X, Y, C.red, 6); L.rect(cx - 5, cy - 5, 10, 10, C.ink, 5); if (!on) { x.beginPath(); x.arc(X, Y, 14, 0, 7); x.strokeStyle = C.red; x.lineWidth = 3; x.stroke(); }
      const bx = see ? X : cx; L.rect(20, B - 22, 9, 40, C.wood2, 3); L.board(20, B + 16, 340, 8);
      L.line(Array.from({ length: 21 }, (_, i) => [29 + (bx - 43) * i / 20, B + (i % 2 ? 9 : -9) * (i > 0 && i < 20 ? 1 : 0)]), see ? C.steel2 : C.line, 3);
      [[-R, '−A'], [0, 'O'], [R, 'A']].forEach(k => L.txt(k[1], cx + k[0], B + 31, { z: 12, al: 'center', c: C.mute }));
      if (see) { const v = -Math.sin(a); if (Math.abs(v) > .05) L.arr(X, B - 24, X + v * 46, B - 24, C.blue, 5); L.ball(X, B, 15, { m: on ? 'w' : '' }); } else L.txt('小球藏起来了', 270, B, { z: 14, al: 'center', c: C.mute });
      L.txt(num(ang) + '°', 346, 22, { z: 18, al: 'right', c: C.blue });
      if (T > 2.3 && on !== 2) { on = 2; ang === q.g ? L.end(true, '对了', q.y) : L.end(false, '状态对不上', (() => { const x0 = Math.cos(ang * Math.PI / 180), v0 = -Math.sin(ang * Math.PI / 180), w = Math.cos(q.g * Math.PI / 180); return Math.abs(x0 - w) < .02 ? '位置对了，可是它在往另一边跑。指针在上半圆时，小球往负方向动；在下半圆时，往正方向动。' : r`指针尖往 $x$ 轴上投影，落在哪里，小球就在哪里。先把位置对上。`; })()); }
    });
    L.cv.style.touchAction = 'none'; L.cv.onpointerdown = e => { if (on) return; drag = true; L.cv.setPointerCapture(e.pointerId); f(e); }; L.cv.onpointermove = e => drag && !on && f(e); L.cv.onpointerup = L.cv.onpointercancel = () => drag = false;
    L.seg('拖动指针，或者', ['逆时针 15°', '顺时针 15°'], i => { if (!on) set(ang + (i ? -15 : 15)); }, true);
    L.go('就是这个', () => on = 1);
  }
},
// ==================== 第五章 推活塞 ====================
{
  end: '先看温度定内能，再看体积定做功，最后用第一定律定吸热。',
  rounds: (() => {
    const N = 40, seq = f => Array.from({ length: N + 1 }, (_, i) => f(i / N));
    return [
      { n: '等体升压', w: '体积不变，压强升高', P: seq(u => [1.2, 1 + 1.1 * u]), s: [0, 1, 0], y: r`体积没变，不做功。温度升高，内能增加，吸的热全变成了内能。` },
      { n: '等压膨胀', w: '压强不变，体积变大', P: seq(u => [.9 + 1.1 * u, 1.5]), s: [0, 0, 0], y: r`体积变大，对外做功。$V$ 变大而 $p$ 不变，温度升高，内能也增加。所以要吸更多的热。` },
      { n: '等温压缩', w: '沿等温线被压缩', P: seq(u => { const V = 2.1 - 1.2 * u; return [V, 2.1 / V]; }), s: [1, 2, 2], y: r`温度不变，内能不变。外界压它，做功为负，这些能量全以热的形式放了出去。` },
      { n: '绝热膨胀', w: '跟外界不传热，体积变大', P: seq(u => { const V = .9 + 1.2 * u; return [V, 2.25 * (.9 / V) ** 1.4]; }), s: [2, 0, 1], y: r`不传热，$Q=0$。对外做的功只能花自己的内能，所以内能减少，温度降低。` },
      { n: '顺时针转一圈', w: '一个正循环，回到原来的状态', P: seq(u => { const a = Math.PI - u * 2 * Math.PI; return [1.45 + .6 * Math.cos(a), 1.35 + .7 * Math.sin(a)]; }), s: [1, 0, 0], y: r`回到原状态，内能没变。顺时针的净功是正的，等于围成的面积，净吸热也就等于它。` },
      { k: 'carnot', ans: 300, t: r`卡诺热机的高温热源是 500 K。想让效率达到 40%，低温热源要调到多少？` }
    ];
  })(),
  play(L, q) {
    const { x, C } = L; let on = false, T = 0;
    if (q.k === 'carnot') {
      let T2 = 450; L.task(q.t); L.slider({ label: '低温热源 $T_2$', min: 100, max: 490, step: 10, val: 450, unit: 'K', on: v => T2 = v });
      L.canvas(236, '高温热源的热流进热机，一部分变成功，剩下的流向低温热源', dt => {
        if (on) T += dt; const e = 1 - T2 / 500, k = on ? Math.min(1, T / .8) : 0, W = 64, w = W * (on ? e : .5), z = W - w, s = T * 60 % 24;
        L.rect(30, 14, 240, 40, C.red, 10); L.txt('高温热源 500 K', 150, 35, { al: 'center', c: '#fff' }); L.rect(30, 184, 240, 40, C.blue, 10); L.txt(`低温热源 ${T2} K`, 150, 205, { al: 'center', c: '#fff' });
        x.beginPath(); x.moveTo(150 - W / 2, 54); x.lineTo(150 + W / 2, 54); x.lineTo(150 + W / 2, 100); x.quadraticCurveTo(150 + W / 2, 108, 160 + W / 2, 108); x.lineTo(296, 108); x.lineTo(296, 108 + w); x.lineTo(150 - W / 2 + z, 108 + w); x.lineTo(150 - W / 2 + z, 184); x.lineTo(150 - W / 2, 184); x.closePath(); x.fillStyle = C.yel; x.fill();
        if (!on) { x.save(); x.globalAlpha = .9; L.rect(92, 96, 210, 62, C.soft, 12); x.restore(); L.txt('功和放出的热各占多少？', 197, 127, { al: 'center', z: 14, c: C.mute }); }
        else { x.beginPath(); x.moveTo(318, 108 + w / 2); x.lineTo(294, 108 + w / 2 - w / 2 - 9); x.lineTo(294, 108 + w / 2 + w / 2 + 9); x.fillStyle = C.yel; x.fill(); L.txt('功', 332, 108 + w / 2, { z: 17 }); L.txt(`效率 ${num(e * 100, 1)}%`, 214, 166, { al: 'left', z: 16, c: C.blue }); }
        if (T > 1.3 && on !== 2) { on = 2; T2 === q.ans ? L.end(true, '效率正好 40%', r`$\eta=1-\frac{T_2}{T_1}=1-\frac{300}{500}=0.4$。两个热源温差越大，效率越高。`) : L.end(false, `效率是 ${num(e * 100, 1)}%`, r`$\eta=1-\frac{T_2}{T_1}$，把 0.4 和 500 K 代进去，解出 $T_2$。`); }
      });
      L.go('开动热机', () => on = 1); return;
    }
    L.task(`${q.n}：${q.w}。判断三个量的正负。`);
    const gas = Array.from({ length: 11 }, (_, i) => [Math.random(), Math.random(), Math.cos(i * 2.4), Math.sin(i * 2.4)]), sg = [['内能增量 $\\Delta E$', 0], ['对外做功 $W$', 1], ['吸热 $Q$', 2]].map(k => L.seg(k[0], ['正', '零', '负'], () => bt.disabled = sg.some(s => s.v === null)));
    const X = V => 34 + V * 66, Y = p => 200 - p * 74;
    L.canvas(236, '左边是 p-V 图上的过程曲线，右边是装着气体的汽缸', dt => {
      if (on) T += dt; const u = on ? Math.min(1, Math.max(0, (T - .2) / 2)) : 0, i = Math.round(u * 40), [V, p] = q.P[i], loop = q.n[0] === '顺';
      if (u > 0) { x.beginPath(); if (!loop) x.moveTo(X(q.P[0][0]), 200); q.P.slice(0, i + 1).forEach((k, j) => loop && !j ? x.moveTo(X(k[0]), Y(k[1])) : x.lineTo(X(k[0]), Y(k[1]))); if (!loop) x.lineTo(X(V), 200); x.closePath(); x.fillStyle = C.yel; x.globalAlpha = .5; x.fill(); x.globalAlpha = 1; }
      L.arr(34, 200, 34, 14, C.mute, 3); L.arr(34, 200, 200, 200, C.mute, 3); L.math('p', 16, 22, { c: C.mute }); L.math('V', 198, 217, { c: C.mute });
      L.line(q.P.map(k => [X(k[0]), Y(k[1])]), C.blue, 5); const m = q.P[loop ? 10 : 22], m2 = q.P[loop ? 13 : 26]; L.arr(X(m[0]), Y(m[1]), X(m2[0]) + (X(m2[0]) - X(m[0])) * .3, Y(m2[1]) + (Y(m2[1]) - Y(m[1])) * .3, C.blue, 5);
      L.ball(X(V), Y(p), 10, { m: '' });
      const tp = V * p, top = 206 - V * 72; L.rect(232, 26, 104, 184, C.soft, 6); L.rect(238, top, 92, 206 - top, tp > 2.2 ? '#ffd9b8' : '#cfe4ff'); L.rect(236, top - 13, 96, 14, C.red, 3); L.rect(236, top - 4, 96, 5, C.red2, 2); L.rect(279, 14, 10, top - 26, C.steel2, 2); L.line([[232, 26], [232, 210], [336, 210], [336, 26]], C.steel2, 6);
      for (const g of gas) { const sp = Math.sqrt(tp) * .62; g[0] += g[2] * sp * dt * 92 / 82; g[1] += g[3] * sp * dt * 80 / (206 - top); for (const a of [0, 1]) if (g[a] < 0 || g[a] > 1) { g[a] = Math.min(1, Math.max(0, g[a])); g[a + 2] *= -1; } x.beginPath(); x.arc(245 + g[0] * 78, top + 8 + g[1] * (190 - top), 5.5, 0, 7); x.fillStyle = '#e39a00'; x.fill(); }
      if (T > 2.6 && on !== 2) { on = 2; const bad = sg.map((s, k) => s.v !== q.s[k]); sg.forEach((s, k) => s.el.classList.add(bad[k] ? 'n' : 'y')); bad.some(Boolean) ? L.end(false, `有 ${bad.filter(Boolean).length} 个不对`, bad[1] ? '先看体积：变大就是对外做功，不变就是零，变小就是外界对它做功。' : bad[0] ? r`内能只跟温度有关，而 $T$ 跟 $pV$ 成正比。看看起点和终点的 $pV$ 谁大。` : r`前两个定了，用 $Q=\Delta E+W$ 把它们加起来。`) : L.end(true, '三个都对', q.y); }
    });
    const bt = L.go('点火', () => on = 1, true);
  }
},
// ==================== 第六章 圈电荷 ====================
{
  end: '圈成什么形状都行，只要圈里的电荷加起来对，电通量就对。',
  rounds: [
    { g: 2, min: 1, q: [[1, 90, 84], [1, 150, 170], [-1, 262, 120]], t: r`用手指画一个闭合的圈，让穿出去的电通量等于 $+2q/\varepsilon_0$。` },
    { g: 1, min: 2, q: [[2, 88, 70], [-1, 168, 128], [1, 276, 74], [-2, 266, 196]], t: r`这次要 $+q/\varepsilon_0$，而且圈里至少有两个电荷。` },
    { g: 0, min: 2, q: [[1, 66, 66], [2, 190, 60], [-3, 290, 132], [1, 176, 196], [-1, 70, 180]], t: r`让电通量等于零，圈里至少有两个电荷。` },
    { g: -3, min: 2, q: [[-2, 74, 80], [3, 178, 104], [-1, 290, 82], [1, 110, 206], [-1, 268, 206]], t: r`要 $-3q/\varepsilon_0$。圈可以弯来弯去，绕开不想要的。` },
    { g: 0, min: 3, q: [[2, 80, 68], [-1, 176, 60], [3, 288, 84], [-1, 98, 196], [-2, 216, 190], [1, 306, 206]], t: r`还是零，但是圈里至少要有三个电荷。` }
  ],
  play(L, q) {
    const { x, C } = L; L.task(q.t); let pts = [], down = false, shut = false, done = false;
    const E = (a, b) => q.q.reduce((s, c) => { const dx = a - c[1], dy = b - c[2], d = Math.max(16, Math.hypot(dx, dy)) ** 3; return [s[0] + c[0] * dx / d, s[1] + c[0] * dy / d]; }, [0, 0]);
    const F = []; for (let a = 15; a < 360; a += 30) for (let b = 15; b < 264; b += 30) if (q.q.every(c => Math.hypot(a - c[1], b - c[2]) > 25)) { const [ex, ey] = E(a, b), m = Math.hypot(ex, ey) || 1; F.push([a, b, ex / m, ey / m, Math.min(1, m * 900 + .22)]); }
    const inn = c => { let k = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > c[2] !== yj > c[2] && c[1] < (xj - xi) * (c[2] - yi) / (yj - yi) + xi) k = !k; } return k; };
    const sg = v => v > 0 ? '+' + v : v < 0 ? '−' + -v : '0';
    L.canvas(266, '平面上散着几个正负电荷，可以用手指画圈', () => {
      for (const f of F) { x.globalAlpha = f[4] * .8; L.arr(f[0] - f[2] * 8, f[1] - f[3] * 8, f[0] + f[2] * 9, f[1] + f[3] * 9, C.steel2, 2.4); } x.globalAlpha = 1;
      if (pts.length > 1) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); if (shut) { x.closePath(); x.fillStyle = C.yel; x.globalAlpha = .3; x.fill(); x.globalAlpha = 1; } x.strokeStyle = C.yel2; x.lineWidth = 5; x.lineJoin = x.lineCap = 'round'; x.stroke(); }
      for (const c of q.q) { const R = 14 + 3 * Math.abs(c[0]), i = shut && inn(c); if (i) { x.beginPath(); x.arc(c[1], c[2], R + 5, 0, 7); x.strokeStyle = C.ink; x.lineWidth = 3; x.stroke(); } L.ball(c[1], c[2], R, { c: c[0] > 0 ? C.red : C.blue, s: (c[0] > 0 ? '+' : '−') + Math.abs(c[0]) }); }
      if (!pts.length) L.txt('在这里画圈', 180, 254, { al: 'center', z: 14, c: C.mute });
    });
    L.cv.style.touchAction = 'none';
    L.cv.onpointerdown = e => { if (done) return; down = true; shut = false; pts = [L.at(e)]; L.cv.setPointerCapture(e.pointerId); };
    L.cv.onpointermove = e => { if (!down) return; const p = L.at(e), l = pts[pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 3) pts.push(p); };
    L.cv.onpointerup = L.cv.onpointercancel = () => {
      if (!down) return; down = false; if (pts.length < 8) { pts = []; return; } shut = true;
      const I = q.q.filter(inn), s = I.reduce((a, c) => a + c[0], 0), list = I.length ? `圈里有 ${I.map(c => sg(c[0])).join('、')}，加起来 ${sg(s)}。` : '圈里一个电荷也没有，电通量是零。';
      if (s === q.g && I.length >= q.min) { done = true; L.end(true, '电通量对了', list + (q.g === 0 ? '进去多少电场线，就出来多少。圈上各点的场强可不是零。' : '圈外的电荷不影响结果，它们的电场线从一边进来，又从另一边出去。')); }
      else { L.snd('no'); L.note(s === q.g ? `${list}合计对了，但是圈里至少要有 ${q.min} 个电荷。再画一次。` : `${list}要的是 ${sg(q.g)}，再画一次。`); }
    };
  }
},
// ==================== 第七章 磁场弹珠 ====================
{
  end: '方向用右手，半径用 mv/(qB)。磁通量一变，感应电流就出来捣乱。',
  rounds: [
    { q: 1, m: 1, v: 6, R: 3, up: 1, B: 2, dir: 0, t: r`带正电的小质点向右射入磁场，$q=1$，$m=1$，$v=6$。洞在上面，离入口 6，也就是半径要等于 3。选方向，调 $B$。` },
    { q: -1, m: 1, v: 6, R: 2, up: 1, B: 3, dir: 1, t: r`换成带负电的，$q=-1$，$m=1$，$v=6$。洞还在上面，离入口 4。` },
    { q: 2, m: 4, v: 5, R: 2.5, up: 0, B: 4, dir: 1, t: r`$q=+2$，$m=4$，$v=5$。洞在下面，离入口 5。` },
    { k: 'race', ans: 2, t: '两个一模一样的粒子同时射进同一个磁场，一个快，一个慢。谁先转完半圈回到挡板上？' },
    { k: 'lenz', near: 1, ans: 1, t: '磁铁的 N 极朝着线圈靠近，它的磁场在线圈里向左。线圈里感应电流产生的磁场，朝哪边？' },
    { k: 'lenz', near: 0, ans: 0, t: '现在磁铁往右抽走。线圈里感应电流产生的磁场，朝哪边？' }
  ],
  play(L, q) {
    const { x, C } = L; L.task(q.t); let on = false, T = 0; const U = 18.5, X0 = 52, Y0 = 130;
    const field = d => { for (let a = X0 + 24; a < 356; a += 34) for (let b = 18; b < 250; b += 34) { x.beginPath(); x.arc(a, b, 7.5, 0, 7); x.strokeStyle = C.steel2; x.lineWidth = 2; x.globalAlpha = .75; x.stroke(); if (d) { x.beginPath(); x.arc(a, b, 2.4, 0, 7); x.fillStyle = C.steel2; x.fill(); } else L.line([[a - 4.6, b - 4.6], [a + 4.6, b + 4.6]], C.steel2, 2), L.line([[a + 4.6, b - 4.6], [a - 4.6, b + 4.6]], C.steel2, 2); x.globalAlpha = 1; } };
    const wall = h => { L.rect(X0 - 12, 0, 12, 260, C.wood2); let y = 0; const gap = [[Y0 - 13, Y0 + 13], ...(h === null ? [] : [[h - 13, h + 13]])].sort((a, b) => a[0] - b[0]); for (const g of [...gap, [260, 260]]) { L.rect(X0 - 13, y, 12, g[0] - y, C.wood); y = g[1]; } for (const g of gap) L.rect(X0 - 14, g[0], 14, 26, C.paper); };
    if (q.k === 'race') {
      const s = L.seg('', ['快的先', '慢的先', '同时'], () => b.disabled = false);
      L.canvas(260, '两个粒子在磁场里各转半圈', dt => {
        if (on) T += dt; field(0); wall(null); const h = Math.min(Math.PI, T * 1.5);
        [[2.9, C.steel, '快'], [1.4, C.yel, '慢']].forEach(p => { const R = p[0] * U * 1.0, a = h, px = X0 + R * Math.sin(a), py = Y0 - R + R * Math.cos(a); if (h > 0) { x.beginPath(); x.arc(X0, Y0 - R, R, Math.PI / 2, Math.PI / 2 - h, true); x.strokeStyle = p[1]; x.lineWidth = 5; x.stroke(); } if (!on) L.txt(p[2], X0 - 30, Y0 + (p[0] > 2 ? -14 : 14), { al: 'center' }); L.ball(on ? px : X0 - 30 + (p[0] > 2 ? 0 : 0), on ? py : Y0 + (p[0] > 2 ? -34 : 34), 12, { c: p[1], m: 'w' }); });
        if (T > 2.6 && on !== 2) { on = 2; s.v === q.ans ? L.end(true, '同时到', r`$T=\frac{2\pi m}{qB}$，里面没有速度。快的走大圈，慢的走小圈，时间一样。回旋加速器就靠这一点。`) : L.end(false, '看，它们是同时到的', r`快的路也长。算算转一圈的时间：$T=\frac{2\pi R}v$，再把 $R=\frac{mv}{qB}$ 代进去。`); }
      });
      const b = L.go('发射', () => on = 1, true); return;
    }
    if (q.k === 'lenz') {
      const s = L.seg('', ['向左', '向右'], () => b.disabled = false);
      L.canvas(236, '磁铁和线圈', (dt, t) => {
        if (on) T += dt; const u = Math.min(1, T / 1.6), mx = q.near ? 262 - 62 * u : 200 + 62 * u, Y = 112, ind = q.ans ? 1 : -1;
        x.lineWidth = 7; x.strokeStyle = C.wood2; for (const k of [0, 1, 2]) { x.beginPath(); x.ellipse(86 + k * 15, Y, 19, 62, 0, Math.PI / 2, -Math.PI / 2); x.stroke(); }
        L.arr(182, Y - 16, 34, Y - 16, C.steel2, 5); L.txt('磁铁的磁场', 14, 22, { z: 14, c: C.mute }); L.arr(150, 22, 102, 22, C.steel2, 5);
        if (on && T > .35) { const p = .5 + .5 * Math.sin(t * 7); x.globalAlpha = .6 + .4 * p; L.arr(ind > 0 ? 34 : 172, Y + 18, ind > 0 ? 172 : 34, Y + 18, C.red, 9); x.globalAlpha = 1; L.txt('感应电流的磁场', 14, 214, { z: 14, c: C.red }); }
        x.lineWidth = 7; x.strokeStyle = C.wood; for (const k of [0, 1, 2]) { x.beginPath(); x.ellipse(86 + k * 15, Y, 19, 62, 0, -Math.PI / 2, Math.PI / 2); x.stroke(); }
        if (on && T > .35) for (const k of [0, 2]) { const ex = 86 + k * 15 + 19; ind > 0 ? L.arr(ex, Y - 10, ex, Y + 22, C.ink, 4) : L.arr(ex, Y + 22, ex, Y - 10, C.ink, 4); }
        L.rect(mx, Y - 22, 46, 44, C.red, 6); L.rect(mx + 46, Y - 22, 46, 44, C.blue, 6); L.rect(mx + 38, Y - 22, 16, 44, C.blue); L.rect(mx + 30, Y - 22, 16, 44, C.red); L.txt('N', mx + 21, Y + 1, { al: 'center', c: '#fff', z: 20 }); L.txt('S', mx + 71, Y + 1, { al: 'center', c: '#fff', z: 20 });
        const d = q.near ? -1 : 1; L.arr(mx + 46 - d * 24, Y - 44, mx + 46 + d * 28, Y - 44, C.yel, 7);
        if (T > 2 && on !== 2) { on = 2; s.v === q.ans ? L.end(true, q.near ? '来了就推开' : '走了就拉住', q.near ? '磁铁靠近，向左的磁通量在增加，感应电流的磁场就向右，把它顶回去。线圈正面的电流往下流。' : '磁铁离开，向左的磁通量在减少，感应电流的磁场也向左，把它补上。') : L.end(false, '方向反了', q.near ? '磁通量在增加，感应电流要抵偿它，磁场就跟原来的相反。' : '磁通量在减少，感应电流要把它补回来，磁场就跟原来的相同。'); }
      });
      const b = L.go(q.near ? '推进去' : '抽出来', () => on = 1, true); return;
    }
    let B = 1, dir = null; const hole = Y0 + (q.up ? -1 : 1) * 2 * q.R * U;
    const s = L.seg('磁场方向', ['垂直向里', '垂直向外'], i => { dir = i; b.disabled = false; });
    L.slider({ label: '磁感强度 $B$', min: 1, max: 6, step: .5, val: 1, on: v => B = v });
    L.canvas(260, '粒子从左边挡板的小孔射入磁场，挡板上还有一个洞', dt => {
      if (on) T += dt; if (dir !== null) field(dir); else L.txt('先选磁场的方向', 210, 60, { al: 'center', c: C.mute });
      wall(hole); L.txt('洞', X0 - 32, hole, { al: 'center' });
      const R = q.m * q.v / (Math.abs(q.q) * B) * U, up = q.q > 0 === (dir === 0), S = Math.max(0, T * 150 - 40), h = Math.min(Math.PI, S / R), g = up ? -1 : 1, bx = S > 0 ? X0 + R * Math.sin(h) : X0 - 30 + T * 150 * .75, by = S > 0 ? Y0 + g * (R - R * Math.cos(h)) : Y0;
      if (S > 0) { x.beginPath(); x.arc(X0, Y0 + g * R, R, up ? Math.PI / 2 : -Math.PI / 2, up ? Math.PI / 2 - h : -Math.PI / 2 + h, up); x.strokeStyle = C.yel; x.lineWidth = 5; x.stroke(); }
      const end = h >= Math.PI, hit = end && Math.abs(by - hole) < 3, out = by < -30 || by > 290; L.ball(hit ? bx - Math.min(34, (S - Math.PI * R)) : bx, by, 13, { c: q.q > 0 ? '#ff9c90' : '#9cc6ff', m: end ? hit ? 'w' : 'x' : on ? 'o' : '' });
      if (!on) { L.arr(X0 + 4, Y0, X0 + 46, Y0, C.yel, 6); L.math('v', X0 + 58, Y0); }
      L.txt(q.q > 0 ? '+' : '−', bx, by - 24, { al: 'center', z: 20, c: q.q > 0 ? C.red : C.blue });
      if (on && on !== 2 && (out || S > Math.PI * R + 60)) { on = 2; const r1 = R / U; hit ? L.end(true, '进洞', r`$R=\frac{mv}{qB}=\frac{${q.m}\times${q.v}}{${Math.abs(q.q)}\times${B}}=${num(r1)}$。${q.q > 0 ? '正电荷用右手直接判断。' : '负电荷受力跟右手定出的方向相反，所以磁场要反过来。'}`) : up !== !!q.up ? L.end(false, '拐反了', q.q > 0 ? '右手四指从速度方向弯向磁场方向，拇指就是正电荷受力的方向。' : '它带负电，受力方向跟右手判断的正好相反。') : L.end(false, `半径是 ${num(r1)}`, r`洞要求半径是 ${q.R}。用 $B=\frac{mv}{qR}$ 算一算。`); }
    });
    const b = L.go('发射', () => on = 1, true);
  }
},
// ==================== 第八章 调条纹 ====================
{
  end: '双缝看间距，单缝看半波带。同样是 kλ，一个亮一个暗。',
  rounds: [
    { k: 2, d: 0, D: 1, w: 600, dx: 1.5, ans: .4, t: r`波长 600 nm，屏距 $d'=1.0$ m。调两缝的距离 $d$，让条纹间距变成 1.5 mm。` },
    { k: 2, d: .4, D: 0, w: 400, dx: 2, ans: 2, t: r`换成 400 nm 的紫光，缝距 $d=0.4$ mm。调屏的距离，让条纹间距变成 2.0 mm。` },
    { k: 2, d: .4, D: 1, w: 0, dx: 1.25, ans: 500, t: r`缝距 0.4 mm，屏距 1.0 m。条纹间距是 1.25 mm，这是什么波长的光？` },
    { k: 1, b: 0, f: 1, w: 500, dx: 2, ans: .5, t: r`换成单缝。波长 500 nm，透镜焦距 1.0 m。调缝宽 $b$，让中央明纹的宽度变成 2.0 mm。` },
    { k: 'z', n: 3, a: 0, t: r`单缝在某个方向上 $b\sin\theta=\frac32\lambda$。缝能分成几个半波带？那里亮还是暗？`, y: r`$\frac32\lambda=3\times\frac\lambda2$，3 个半波带。相邻两个抵消，还剩一个，所以是亮的。` },
    { k: 'z', n: 4, a: 1, t: r`换个方向，$b\sin\theta=2\lambda$。这次呢？`, y: r`$2\lambda=4\times\frac\lambda2$，4 个半波带，两两抵消完了，所以是暗的。` }
  ],
  play(L, q) {
    const { x, C } = L; L.task(q.t); let on = false, T = 0;
    const rgb = w => { const p = [[380, 120, 0, 190], [440, 60, 60, 255], [490, 0, 220, 255], [510, 0, 255, 120], [580, 255, 255, 40], [645, 255, 60, 20], [760, 190, 0, 0]]; let i = 1; while (i < p.length - 1 && w > p[i][0]) i++; const a = p[i - 1], b = p[i], u = Math.min(1, Math.max(0, (w - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * u)); };
    if (q.k === 'z') {
      const s1 = L.seg('半波带', ['2 个', '3 个', '4 个', '5 个'], () => ck()), s2 = L.seg('那里是', ['明纹', '暗纹'], () => ck()), ck = () => b.disabled = s1.v === null || s2.v === null;
      L.canvas(232, '单缝分成几个半波带', dt => {
        if (on) T += dt; const A = 24, H = 184, n = q.n, k = on ? Math.min(n, Math.floor(T / .22)) : 0; L.rect(60, 0, 14, A, C.wood2); L.rect(60, A + H, 14, 30, C.wood2);
        for (let i = 0; i < n; i++) { const h = H / n, y = A + i * h; if (i < k) { L.rect(62, y + 1, 10, h - 2, i % 2 ? C.blue : C.yel, 2); L.rect(80, y + 2, 118, h - 4, i % 2 ? C.blue : C.yel, 6); L.txt('第 ' + (i + 1) + ' 个半波带', 139, y + h / 2, { al: 'center', z: 14, c: i % 2 ? '#fff' : '#201700' }); if (T > 1.3 && i + 1 < n - (n % 2) + 0.5 && Math.floor(i / 2) * 2 + 1 < n) L.line([[84, y + h / 2], [194, y + h / 2]], C.red, 4); } }
        if (!k) { L.line([[67, A], [67, A + H]], C.line, 8); L.txt('b', 44, A + H / 2, { al: 'center', z: 20 }); }
        L.txt('屏上', 290, 60, { al: 'center', c: C.mute, z: 14 }); L.rect(240, 76, 100, 84, '#071126', 12); if (T > 1.9 && n % 2) { const g = x.createRadialGradient(290, 118, 4, 290, 118, 44); g.addColorStop(0, '#ffe98a'); g.addColorStop(1, '#ffe98a00'); x.fillStyle = g; x.fillRect(244, 78, 92, 80); } if (!on) L.txt('?', 290, 118, { al: 'center', z: 34, c: '#fff' });
        if (T > 2.4 && on !== 2) { on = 2; const a = s1.v + 2 === n, b = s2.v === q.a; s1.el.classList.add(a ? 'y' : 'n'); s2.el.classList.add(b ? 'y' : 'n'); a && b ? L.end(true, '对了', q.y) : L.end(false, a ? '个数对了，明暗反了' : '再数一次', a ? '半波带两两抵消。能全部配成对就是暗纹，剩下一个就是明纹。' : r`把 $b\sin\theta$ 除以 $\frac\lambda2$，得几就是几个半波带。`); }
      });
      const b = L.go('照光', () => on = 1, true); return;
    }
    const two = q.k === 2; let d = q.d || .2, D = q.D || .8, w = q.w || 700, B = q.b || 1.2, f = q.f;
    if (two && !q.d) L.slider({ label: '缝距 $d$', min: .1, max: .8, step: .05, val: .2, unit: 'mm', on: v => d = v }); else if (two && !q.D) L.slider({ label: "屏距 $d'$", name: '屏距', min: .5, max: 2.5, step: .1, val: .8, unit: 'm', on: v => D = v }); else if (two) L.slider({ label: '波长 $\\lambda$', name: '波长', min: 380, max: 760, step: 10, val: 700, unit: 'nm', on: v => w = v }); else L.slider({ label: '缝宽 $b$', min: .1, max: 1.5, step: .05, val: 1.2, unit: 'mm', on: v => B = v });
    const now = () => two ? D * w * 1e-6 / (d * 1e-3) * 1 : 2 * w * 1e-6 * f / (B * 1e-3), M = 27;
    const row = document.createElement('canvas'); row.width = 720; row.height = 1; const rg = row.getContext('2d'), px = rg.createImageData(720, 1);
    const strip = (y, h, dx, col) => { for (let i = 0; i < 720; i++) { const X = (i / 2 - 180) / M; let I; if (two) I = Math.cos(Math.PI * X / dx) ** 2; else { const u = Math.PI * X / (dx / 2); I = Math.abs(u) < 1e-6 ? 1 : Math.abs(Math.sin(u) / u); } for (let k = 0; k < 3; k++) px.data[i * 4 + k] = [5, 13, 31][k] * (1 - I) + col[k] * I; px.data[i * 4 + 3] = 255; } rg.putImageData(px, 0, 0); x.drawImage(row, 0, y, 360, h); };
    L.canvas(244, '上面是要的条纹，下面是现在的条纹', dt => {
      if (on) T += dt; const col = rgb(w), dx = now(), sx = 70, scr = sx + (two ? D : 1) * 104, gp = two ? 5 + d * 34 : 4 + B * 22;
      L.rect(10, 34, 34, 22, C.steel2, 5); L.txt('激光', 27, 70, { al: 'center', z: 12, c: C.mute }); x.fillStyle = `rgba(${col},.9)`; x.fillRect(44, 41, sx - 44, 8);
      x.fillStyle = `rgba(${col},.22)`; for (const s of two ? [-1, 1] : [0]) { x.beginPath(); x.moveTo(sx + 4, 45 + s * gp / 2); x.lineTo(scr, 8); x.lineTo(scr, 82); x.fill(); }
      if (two) { L.rect(sx, 8, 6, 37 - gp / 2 - 3, C.wood2); L.rect(sx, 45 - gp / 2 + 3, 6, gp - 6, C.wood2); L.rect(sx, 45 + gp / 2 + 3, 6, 37 - gp / 2 - 3, C.wood2); } else { L.rect(sx, 8, 6, 37 - gp / 2, C.wood2); L.rect(sx, 45 + gp / 2, 6, 37 - gp / 2, C.wood2); }
      L.rect(scr, 6, 7, 78, C.steel, 2);
      strip(100, 48, q.dx, q.w ? rgb(q.w) : [255, 255, 255]); strip(156, 48, dx, col); L.rect(6, 104, 40, 20, '#06122bcc', 6); L.txt('目标', 26, 114, { al: 'center', z: 13, c: '#fff' }); L.rect(6, 160, 40, 20, '#06122bcc', 6); L.txt('现在', 26, 170, { al: 'center', z: 13, c: '#fff' });
      for (let i = -6; i <= 6; i++) { L.line([[180 + i * M, 208], [180 + i * M, i % 2 ? 213 : 217]], C.mute, 2); if (i % 2 === 0) L.txt(i === 6 ? '6 mm' : String(Math.abs(i)), i === 6 ? 352 : 180 + i * M, 227, { al: i === 6 ? 'right' : 'center', z: 12, c: C.mute }); }
      if (T > .7 && on !== 2) { on = 2; const ok = Math.abs(dx - q.dx) < q.dx * .015; const eq = two ? r`$\Delta x=\frac{d'}d\lambda=\frac{${num(D)}}{${num(d)}\times10^{-3}}\times${w}\times10^{-9}=${num(dx)}\times10^{-3}$ m` : r`$l_0=\frac{2\lambda f}b=\frac{2\times${w}\times10^{-9}\times1.0}{${num(B)}\times10^{-3}}=${num(dx)}\times10^{-3}$ m`; ok ? L.end(true, '对上了', eq + (q.ans === 500 ? '，是绿光。' : '。') + (two ? '' : '其他明纹的宽度是它的一半。')) : L.end(false, `现在是 ${num(dx)} mm`, eq + `。目标是 ${num(q.dx)} mm，把要求的量单独解出来再算。`); }
    });
    L.go('锁定', () => on = 1);
  }
},
// ==================== 第九章 能级跳台 ====================
{
  end: '往下跳放光，往上跳吸光，光子的能量正好是两级之差。',
  rounds: [
    { k: 'jump', from: 3, to: 2, t: '让电子跳一次，发出 656 nm 的红光。先点起点，再点终点。光子能量 = 1240 ÷ 波长，单位 eV 和 nm。', y: r`$\frac{1240}{656}=1.89$ eV，正好是 $-1.51-(-3.40)$。这是巴耳末系的第一条线。` },
    { k: 'jump', at: 1, from: 1, to: 2, t: '电子在基态，来了一个 10.2 eV 的光子。它会跳到哪一级？点那一级。', y: r`$-13.6+10.2=-3.4$ eV，正好是 $n=2$。能量对不上哪一级，光子就不会被吸收。` },
    { k: 'jump', from: 2, to: 1, t: '发出莱曼系里能量最小的那条谱线。先点起点，再点终点。', y: r`莱曼系都是跳到 $n=1$。最近的一级是 $n=2$，能量差 10.2 eV，波长约 122 nm，在紫外区。` },
    { k: 'all', n: 4, t: '一大群氢原子都处在 n = 4，最后都回到基态。把可能发出的谱线全都跳一遍，一共有几种？' },
    { k: 'ion', ans: 3.4, t: r`电子在 $n=2$。至少给它多少能量，才能让它彻底离开原子？` },
    { k: 'rocket', ans: .8, t: r`最后坐一趟火箭。它静止时长 15 m。飞多快的时候，地面上量出来正好是 9 m？` }
  ],
  play(L, q) {
    const { x, C } = L; L.task(q.t); let on = false, T = 0;
    if (q.k === 'rocket') {
      let b = .3; const st = Array.from({ length: 40 }, () => [Math.random() * 360, Math.random() * 230, Math.random() * 1.6 + .6]);
      L.slider({ label: '速度 $\\beta=v/c$', name: '速度', min: 0, max: .98, step: .02, val: .3, unit: 'c', on: v => b = v });
      L.canvas(232, '火箭飞过，地面上有一把尺子', dt => {
        if (on) T += dt; L.rect(0, 0, 360, 232, '#0a1a3c'); for (const s of st) { s[0] -= (on ? b : .08) * 260 * dt * s[2]; if (s[0] < -20) s[0] = 370; L.rect(s[0], s[1], 2 + (on ? b * 16 * s[2] : 0), s[2] * 1.5, '#ffffffb0'); }
        const K = 17, g = on ? 1 + (Math.sqrt(1 - b * b) - 1) * Math.min(1, T / .9) : 1, w = 15 * K * g, X = 180 - w / 2, Y = 104;
        x.save(); x.translate(X, Y); x.scale(g, 1); x.beginPath(); x.moveTo(0, -26); x.lineTo(170, -26); x.quadraticCurveTo(232, -20, 255, 0); x.quadraticCurveTo(232, 20, 170, 26); x.lineTo(0, 26); x.closePath(); x.fillStyle = C.steel; x.fill(); x.beginPath(); x.moveTo(0, 8); x.lineTo(248, 8); x.quadraticCurveTo(222, 22, 170, 26); x.lineTo(0, 26); x.fillStyle = C.steel2; x.fill(); x.beginPath(); x.moveTo(0, -26); x.lineTo(44, -26); x.lineTo(-8, -52); x.closePath(); x.moveTo(0, 26); x.lineTo(44, 26); x.lineTo(-8, 52); x.fillStyle = C.red; x.fill(); x.beginPath(); x.moveTo(0, -15); x.lineTo(-40 - Math.random() * 14, 0); x.lineTo(0, 15); x.fillStyle = C.yel; x.fill(); x.beginPath(); x.ellipse(176, 0, 21, 21, 0, 0, 7); x.fillStyle = '#9ad1ff'; x.fill(); x.restore(); x.save(); x.translate(X + 176 * g, Y); x.scale(g, 1); L.ball(0, 0, 15, { m: 'w' }); x.restore();
        for (let i = 0; i <= 15; i++) L.line([[180 - 127.5 + i * K, 182], [180 - 127.5 + i * K, i % 3 ? 189 : 195]], '#fff', 2); L.line([[52, 182], [308, 182]], '#fff', 3); for (let i = 0; i <= 15; i += 3) L.txt(String(i), 52.5 + i * K, 206, { al: 'center', z: 12, c: '#fff' }); L.txt('m', 326, 206, { z: 12, c: '#fff' });
        if (on) L.rect(112, 10, 136, 32, '#0a1a3c', 8), L.txt(`量得 ${num(15 * g, 1)} m`, 180, 26, { al: 'center', z: 18, c: '#fff' });
        if (T > 1.6 && on !== 2) { on = 2; const l = 15 * Math.sqrt(1 - b * b); Math.abs(b - .8) < .005 ? L.end(true, '正好 9 m', r`$\sqrt{1-\beta^2}=\frac9{15}=0.6$，$\beta=0.8$。火箭里的小质点一点没觉得自己变短，它量到的还是 15 m。`) : L.end(false, `量得 ${num(l, 1)} m`, r`$l=l_0\sqrt{1-\beta^2}$，先求出 $\sqrt{1-\beta^2}=\frac9{15}$，再解 $\beta$。`); }
      });
      L.go('起飞', () => on = 1); return;
    }
    const En = n => -13.6 / n / n, Y = { 1: 232, 2: 156, 3: 114, 4: 86, 5: 66 }, Yi = 38, seen = new Set(); let at = q.at || (q.k === 'ion' ? 2 : q.k === 'all' ? 4 : null), jump = null, last = null, e = 0, pick = 1;
    const wl = d => 1240 / Math.abs(d), col = l => l > 780 ? '#a5503c' : l > 640 ? '#ff3b30' : l > 560 ? '#ffb000' : l > 480 ? '#00b7e6' : l > 425 ? '#5b52ff' : l > 380 ? '#8a3bff' : '#b06bff'; // 红外、可见光、紫外
    L.canvas(252, '氢原子的能级图，横线是能级，可以点', dt => {
      L.txt('能量 / eV', 348, 16, { al: 'right', z: 12, c: C.mute }); L.line([[56, Yi], [300, Yi]], C.steel2, 2, [6, 5]); L.txt('电离', 48, Yi, { al: 'right', z: 13, c: C.mute }); L.txt('0', 348, Yi, { al: 'right', z: 13, c: C.mute });
      for (const n of [1, 2, 3, 4, 5]) { L.rect(56, Y[n] - 3, 244, 7, n === at ? C.yel : C.steel2, 3); L.txt('n = ' + n, 48, Y[n], { al: 'right', z: 14 }); L.txt(mn(En(n)), 348, Y[n], { al: 'right', z: 13, c: C.mute }); }
      let i = 0; for (const k of seen) { const [a, b] = k.split('>'), X = 84 + i++ * 27; L.arr(X, Y[a] + 3, X, Y[b] - 4, col(wl(En(a) - En(b))), 4); }
      let bx = 268, by = at ? Y[at] - 15 : null;
      if (jump) { jump.t += dt; const u = Math.min(1, jump.t / .45), z = u * u * (3 - 2 * u), y1 = Y[jump.a] - 15, y2 = (jump.b === 9 ? -30 : Y[jump.b] - 15); by = y1 + (y2 - y1) * z - Math.sin(u * Math.PI) * 8;
        const dn = y2 > y1, my = (y1 + y2) / 2 + 15, p = dn ? Math.max(0, jump.t - .25) * 230 : Math.min(1, jump.t / .25) * 60, x0 = dn ? 240 - p : 40 + p * 3.2; if (jump.t < 1.5 && !(jump.t > .3 && !dn)) L.line(Array.from({ length: 34 }, (_, i) => [x0 - 40 + i * 2.4, my + Math.sin(i * .85) * 7]), jump.c, 4);
        if (jump.t > 1 && !jump.done) { jump.done = 1; jump.f && jump.f(); } if (jump.t > .5) at = jump.b === 9 ? null : jump.b; if (jump.t > 1.5) jump = null; }
      if (by !== null) L.ball(bx, by, 13, { m: jump ? 'o' : 'w', c: '#8fc0ff' });
    });
    const go = (a, b, f) => { L.snd('tap'); jump = { a, b, t: 0, c: b === 9 ? C.red : col(wl(En(a) - En(b))), f }; };
    if (q.k === 'ion') {
      L.slider({ label: '给它的能量', min: .2, max: 14, step: .2, val: 1, unit: 'eV', on: v => pick = v });
      L.go('给它', () => { const ok = Math.abs(pick - q.ans) < .01; if (pick < 3.39) L.end(false, '还没跑掉', r`$n=2$ 的能量是 $\frac{-13.6}{2^2}$ eV。要把它抬到零。`); else go(2, 9, () => ok ? L.end(true, '它自由了', r`$E_2=\frac{-13.6}4=-3.4$ eV，补上 3.4 eV 就到零。从基态出发要 13.6 eV。`) : L.end(false, '跑是跑了，给多了', '问的是至少要多少。多出来的变成了它的动能。')); }); return;
    }
    const lv = p => [1, 2, 3, 4, 5].reduce((m, n) => Math.abs(Y[n] - p) < Math.abs(Y[m] - p) ? n : m, 1);
    let first = q.at || null; if (q.k === 'jump' && !q.at) L.note('点一条横线，选电子的起点。'); if (q.k === 'all') L.note('电子现在在 n = 4。点一条更低的线，让它跳下去。');
    L.cv.onclick = ev => {
      if (jump || on) return; const n = lv(L.at(ev)[1]);
      if (q.k === 'all') {
        if (n > 4) return L.note('它们最高只在 n = 4，不会自己往上跳。'); if (n >= at) { at = n; L.snd('tap'); return L.note(`起点换成 n = ${n}，再点一个更低的。`); }
        const k = at + '>' + n, dup = seen.has(k), a = at; go(a, n, () => { seen.add(k); if (seen.size === 6) { on = true; return L.end(true, '6 种，找全了', r`4 个能级里任选 2 个，$\frac{4\times3}2=6$ 种。最高在 $n$ 级，就是 $\frac{n(n-1)}2$ 种。`); } L.note(`${dup ? '这条已经有了。' : `找到 ${a} → ${n}，光子 ${num(En(a) - En(n))} eV。`}现在有 ${seen.size} 种。点高一点的线可以换起点。`); }); return;
      }
      if (!first) { first = at = n; L.snd('tap'); return L.note(`起点是 n = ${n}，再点终点。`); }
      if (n === first) return; on = true; const a = first; go(a, n, () => { const d = Math.abs(En(a) - En(n)); a === q.from && n === q.to ? L.end(true, '跳对了', q.y) : L.end(false, `这次的光子是 ${num(d)} eV`, n > a && !q.at ? '往上跳要吸收光子。要发光，得从高处往低处跳。' : r`${n > a ? '吸收' : '发出'}的光子能量等于两级之差。看着右边的数字减一减。`); });
    };
  }
}
];
