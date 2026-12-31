/* 图画：小弹珠、九个机关、图标、首页的滚珠轨道。颜色都用 index.html 里的 CSS 变量。 */
const Art = (() => {
  // 小弹珠。x、y 是中心，R 是半径，m 是表情：'' 平常，'o' 吃惊，'x' 晕，'w' 开心
  const mar = (x, y, R, m = '', c = 'var(--steel)') => `<g transform="translate(${x} ${y}) scale(${R / 20})"><circle r="20" fill="${c}"/><path d="M17.3-10A20 20 0 0 1-10 17.3A26 26 0 0 0 17.3-10Z" fill="#0b1c3a" opacity=".22"/><ellipse cx="-8" cy="-11" rx="6" ry="3.6" transform="rotate(-35 -8 -11)" fill="#fff" opacity=".9"/>${
    m === 'x' ? '<path d="M-10-5l6 6m0-6l-6 6M4-5l6 6m0-6l-6 6" stroke="#0c1a33" stroke-width="2.6" stroke-linecap="round"/>' : m === 'w' ? '<path d="M-11 0q4-6 8 0M3 0q4-6 8 0" fill="none" stroke="#0c1a33" stroke-width="2.8" stroke-linecap="round"/>' : '<ellipse cx="-6" cy="-2" rx="2.7" ry="4.3" fill="#0c1a33"/><ellipse cx="6" cy="-2" rx="2.7" ry="4.3" fill="#0c1a33"/>'}${
    m === 'o' ? '<ellipse cy="9" rx="3.4" ry="4" fill="#0c1a33"/>' : m === 'x' ? '<path d="M-5 9q2.5-4 5 0t5 0" fill="none" stroke="#0c1a33" stroke-width="2.2" stroke-linecap="round"/>' : '<path d="M-5 6.5q5 5.5 10 0" fill="none" stroke="#0c1a33" stroke-width="2.4" stroke-linecap="round"/>'}</g>`;
  const bolt = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="var(--wood2)"/><circle cx="${x - .8}" cy="${y - .8}" r="1.6" fill="var(--wood3)"/>`;
  // 木板：从 (x1,y1) 到 (x2,y2) 的上表面，厚 h
  const plank = (x1, y1, x2, y2, h = 11) => `<path d="M${x1} ${y1}L${x2} ${y2}v${h}L${x1} ${y1 + h}Z" fill="var(--wood)"/><path d="M${x1} ${y1 + h - 4}L${x2} ${y2 + h - 4}v4L${x1} ${y1 + h}Z" fill="var(--wood2)"/><path d="M${x1} ${y1}L${x2} ${y2}v2.4L${x1} ${y1 + 2.4}Z" fill="var(--wood3)"/>`;
  const arrow = (x1, y1, x2, y2, c, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), k = w * 1.9, p = (d, s) => `${(x2 - Math.cos(a) * d - Math.sin(a) * s).toFixed(1)} ${(y2 - Math.sin(a) * d + Math.cos(a) * s).toFixed(1)}`;
    return `<path d="M${x1} ${y1}L${p(k, 0)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2}L${p(k * 1.5, k * .85)}L${p(k * 1.5, -k * .85)}Z" fill="${c}"/>`; };

  // 九个机关，画在 130×112 的格子里
  const dev = [
    () => `<circle cx="32" cy="36" r="25" fill="var(--yel2)"/><circle cx="32" cy="34" r="25" fill="var(--yel)"/><rect x="28" y="2" width="8" height="8" rx="2" fill="var(--red)"/><circle cx="32" cy="34" r="17" fill="#fff"/><path d="M32 34V22M32 34l8 5" stroke="#0c1a33" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M2 104H62A46 46 0 0 0 108 58V18" fill="none" stroke="var(--wood2)" stroke-width="11"/><path d="M2 101H62A43 43 0 0 0 105 58V18" fill="none" stroke="var(--wood)" stroke-width="8"/>${mar(80, 69, 14)}${arrow(92, 56, 122, 26, 'var(--red)')}`,
    () => `<path d="M14 104V14H112V104" fill="none" stroke="var(--red2)" stroke-width="9" stroke-linejoin="round"/><path d="M12 102V12H110V102" fill="none" stroke="var(--red)" stroke-width="8" stroke-linejoin="round"/>
      ${[32, 50, 68].map(x => `<path d="M${x} 14V72" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="80" r="9.4" fill="var(--steel)"/><path d="M${x + 8} 75.5a9.4 9.4 0 0 1-12.6 13a12 12 0 0 0 12.6-13z" fill="#0b1c3a" opacity=".25"/>`).join('')}<g class="swing"><path d="M86 14L118 66" stroke="#fff" stroke-width="2"/>${mar(123, 74, 12)}</g>`,
    () => `<path d="M14 40q-9 9 0 20M116 40q9 9 0 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="60" y="16" width="9" height="26" fill="var(--steel2)"/><path d="M20 48Q65 26 110 48Q100 88 65 106Q30 88 20 48Z" fill="var(--red)"/><path d="M110 48Q100 88 65 106Q82 82 84 40Q100 42 110 48Z" fill="var(--red2)"/><path d="M23 60Q65 82 107 60L103 71Q65 93 27 71Z" fill="var(--yel)"/>${mar(65, 14, 13, 'x')}`,
    () => `<rect x="22" y="4" width="70" height="10" rx="4" fill="var(--red)"/><path d="M57 14v5l-14 5 28 8-28 8 28 8-28 8 14 5v6" fill="none" stroke="var(--steel)" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/>${mar(57, 82, 17, 'o')}<path d="M88 76q6-26 12 0t12 0 12 0" fill="none" stroke="var(--yel)" stroke-width="5" stroke-linecap="round"/>`,
    () => `<rect x="60" y="2" width="9" height="40" fill="var(--steel2)"/><rect x="46" y="0" width="37" height="8" rx="4" fill="var(--steel)"/><rect x="22" y="22" width="86" height="84" rx="8" fill="#ffffff38" stroke="#fff" stroke-width="5"/><rect x="26" y="40" width="78" height="12" fill="var(--red)"/><rect x="26" y="47" width="78" height="5" fill="var(--red2)"/>${[[38, 92], [90, 66], [60, 68], [92, 94]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6.5" fill="var(--yel)"/>`).join('')}${mar(64, 90, 11, 'o')}`,
    () => `${[0, 45, 90, 135, 180, 225, 270, 315].filter(a => a !== 0).map(a => { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return arrow(+(50 + c * 33).toFixed(1), +(58 + s * 33).toFixed(1), +(50 + c * 52).toFixed(1), +(58 + s * 52).toFixed(1), '#fff', 3.6); }).join('')}<circle cx="50" cy="58" r="27" fill="var(--red)"/><path d="M73.4 44.5A27 27 0 0 1 36.5 81.4A35 35 0 0 0 73.4 44.5Z" fill="var(--red2)"/><path d="M50 45v26M37 58h26" stroke="#fff" stroke-width="7" stroke-linecap="round"/>${mar(112, 58, 14, 'w', '#8fc0ff')}`,
    () => `<path d="M20 104V54A44 44 0 0 1 108 54V104H82V54A18 18 0 0 0 46 54V104Z" fill="var(--red)"/><path d="M64 10A44 44 0 0 1 108 54V104H97V54A33 33 0 0 0 64 21Z" fill="var(--red2)"/><rect x="20" y="84" width="26" height="20" fill="#fff"/><rect x="82" y="84" width="26" height="20" fill="#dfe7f5"/><path d="M48 90h32M48 99h32" stroke="var(--yel)" stroke-width="3" stroke-dasharray="6 5"/>${mar(64, 72, 12)}`,
    () => `<rect x="82" y="4" width="42" height="104" rx="6" fill="#071126"/>${[[10, .35], [25, .6], [40, .85], [55, 1], [70, .85], [85, .6], [100, .35]].map(b => `<rect x="86" y="${b[0] - 4}" width="34" height="8" rx="3" fill="var(--yel)" opacity="${b[1]}"/>`).join('')}<path d="M54 30q14 12 0 24M54 58q14 12 0 24M64 22q22 20 0 40M64 52q22 20 0 40" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/><path d="M36 4h12v32H36zM36 46h12v20H36zM36 76h12v32H36z" fill="var(--red)"/>${mar(14, 56, 13, 'w', '#ffe37a')}`,
    () => `${[[102, 1], [62, 1], [42, .8], [31, .6]].map(b => `<rect x="10" y="${b[0]}" width="80" height="5" rx="2.5" fill="#fff" opacity="${b[1]}"/>`).join('')}${arrow(26, 36, 26, 60, 'var(--yel)', 4.4)}${mar(58, 49, 13, 'o')}<path d="M82 52q5-11 10 0t10 0 10 0 10-3" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/>`
  ];

  // 首页每一章：机关 + 斜木板 + 当前位置的弹珠
  const stn = (i, cur, full) => {
    const L = i % 2 === 0, d = `<g transform="translate(${L ? 6 : 224} 6)">${dev[i]()}</g>`;
    const p = L ? plank(0, 126, 322, 144) + bolt(30, 134) + bolt(296, 149) : plank(360, 126, 38, 144) + bolt(330, 134) + bolt(64, 149);
    const m = cur ? `<g class="here">${L ? mar(306, 128, 14, 'w') : mar(54, 128, 14, 'w')}</g>` : '';
    const f = full ? `<g transform="translate(${L ? 300 : 40} ${L ? 98 : 98})"><path d="M2 0V46" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M4 0L34 9L4 20Z" fill="var(--yel)"/></g>` : '';
    return `<svg viewBox="0 0 360 158" aria-hidden="true">${p}${d}${f}${m}</svg>`;
  };
  const head = i => `<svg viewBox="0 0 360 150" aria-hidden="true">${plank(0, 130, 360, 134, 13)}${bolt(24, 139)}${bolt(336, 142)}<g transform="translate(30 6) scale(1.1)">${dev[i]()}</g><g class="hop">${mar(262, 104, 26, 'w')}</g></svg>`;

  const ico = {
    card: `<svg viewBox="0 0 54 54"><rect x="13" y="6" width="32" height="38" rx="6" fill="var(--steel2)" transform="rotate(8 29 25)"/><rect x="8" y="8" width="33" height="39" rx="6" fill="var(--red)"/><path d="M15 20h19M15 28h19M15 36h11" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
    step: `<svg viewBox="0 0 54 54"><rect x="6" y="36" width="42" height="12" rx="3" fill="var(--wood2)"/><rect x="6" y="34" width="42" height="11" rx="3" fill="var(--wood)"/><rect x="11" y="22" width="32" height="12" rx="3" fill="var(--red2)"/><rect x="11" y="20" width="32" height="11" rx="3" fill="var(--red)"/><rect x="18" y="8" width="22" height="12" rx="3" fill="var(--yel2)" transform="rotate(-9 29 13)"/><rect x="18" y="6" width="22" height="11" rx="3" fill="var(--yel)" transform="rotate(-9 29 13)"/></svg>`,
    fork: `<svg viewBox="0 0 54 54"><path d="M27 4V20M27 20Q27 32 12 48M27 20Q27 32 42 48" fill="none" stroke="var(--wood2)" stroke-width="10" stroke-linecap="round"/><path d="M26 4V20M26 20Q26 32 11 48M26 20Q26 32 41 48" fill="none" stroke="var(--wood)" stroke-width="7" stroke-linecap="round"/>${mar(27, 15, 9)}</svg>`,
    quiz: `<svg viewBox="0 0 54 54"><path d="M12 6V49" stroke="var(--steel2)" stroke-width="5" stroke-linecap="round"/><path d="M14 7H47L39 18L47 29H14Z" fill="var(--yel)"/><path d="M14 24H43L47 29H14Z" fill="var(--yel2)"/></svg>`,
    book: `<svg viewBox="0 0 54 54"><rect x="7" y="7" width="40" height="42" rx="5" fill="var(--red2)"/><rect x="7" y="5" width="38" height="40" rx="5" fill="var(--red)"/><rect x="14" y="12" width="26" height="15" rx="3" fill="#fff"/><path d="M19 19.5h16" stroke="var(--red)" stroke-width="3.6" stroke-linecap="round"/></svg>`,
    drop: `<svg viewBox="0 0 54 54">${mar(19, 13, 10, 'x')}${mar(38, 22, 8, 'x')}<path d="M4 30H50L44 49H10Z" fill="var(--wood)"/><path d="M8 42H46.4L44 49H10Z" fill="var(--wood2)"/></svg>`,
    exam: `<svg viewBox="0 0 54 54"><rect x="9" y="5" width="36" height="44" rx="4" fill="var(--steel2)"/><rect x="8" y="4" width="35" height="42" rx="4" fill="#fff"/><path d="M15 14h13M15 23h9M15 32h9" stroke="#8fa3c4" stroke-width="3.6" stroke-linecap="round"/><path d="M25 32l6 7L45 21" fill="none" stroke="var(--red)" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };

  // 首页滚珠轨道。弹珠走的路线是 P，速度按机械能守恒由高度算出
  const P = 'M416 34L74 91C56 94 45 108 45 131L266 171A31 31 0 1 0 265.9 171L338 184C356 187 366 200 367 221L-30 274';
  const hero = svg => {
    svg.innerHTML = `<path d="M6 78q8 4 0 8t0 8 0 8 0 8" fill="none" stroke="var(--steel)" stroke-width="4" transform="translate(-2 0)"/><rect x="8" y="74" width="9" height="42" rx="4" fill="var(--red)"/>
      <g class="pend"><path d="M196 88V134" stroke="#fff" stroke-width="2.4"/><circle cx="196" cy="141" r="10" fill="var(--yel)"/><path d="M204.6 136a10 10 0 0 1-13.6 13.7a13 13 0 0 0 13.6-13.7z" fill="var(--yel2)"/></g>
      ${plank(392, 51, 78, 104)}${plank(30, 142, 352, 200)}${plank(392, 232, -10, 286, 13)}${bolt(110, 104)}${bolt(330, 68)}${bolt(70, 156)}${bolt(210, 181)}${bolt(330, 246)}${bolt(60, 283)}
      <circle cx="266" cy="140" r="48" fill="none" stroke="var(--red2)" stroke-width="7"/><circle cx="266" cy="139" r="48" fill="none" stroke="var(--red)" stroke-width="6"/>
      <g transform="translate(330 104) rotate(14)"><path d="M0 0V26A21 21 0 0 0 42 26V0H29V26A8 8 0 0 1 13 26V0Z" fill="var(--red)"/><rect width="13" height="11" fill="#fff"/><rect x="29" width="13" height="11" fill="#fff"/></g>
      <g transform="translate(112 218)"><g fill="none" stroke="#fff" stroke-width="3"><ellipse rx="42" ry="15"/><ellipse rx="42" ry="15" transform="rotate(60)"/><ellipse rx="42" ry="15" transform="rotate(120)"/></g><circle r="9" fill="var(--yel)"/><circle id="el" cx="42" r="5" fill="var(--red)"/></g>
      <path id="hp" d="${P}" fill="none"/><g id="hm" transform="translate(150 78.3)">${mar(0, 0, 13, 'w')}</g>`;
    const p = svg.querySelector('#hp'), m = svg.querySelector('#hm'), el = svg.querySelector('#el'), N = p.getTotalLength(), y0 = p.getPointAtLength(0).y;
    let s = 215, last = 0, on = true;
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    const f = t => {
      if (!svg.isConnected) return;
      requestAnimationFrame(f);
      const dt = Math.min(.04, (t - last) / 1000 || 0); last = t;
      if (!on || calm.matches || svg.closest('[hidden]')) return;
      const q = p.getPointAtLength(s), v = Math.sqrt(60 ** 2 + 2 * 170 * Math.max(0, q.y - y0));
      s += v * dt; if (s > N) s = 0;
      m.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(Math.sin(s / 26) * 9).toFixed(1)})`);
      el.setAttribute('transform', `rotate(${Math.floor(t / 2400) % 3 * 60}) translate(${(42 * Math.cos(t / 380) - 42).toFixed(1)} ${(15 * Math.sin(t / 380)).toFixed(1)})`);
    };
    new IntersectionObserver(e => on = e[0].isIntersecting).observe(svg);
    requestAnimationFrame(f);
  };
  // 岔道口
  const forkArt = () => `<svg viewBox="0 0 360 190" aria-hidden="true"><path d="M180 -6V52Q180 96 92 150M180 52Q180 96 268 150" fill="none" stroke="var(--wood2)" stroke-width="40" stroke-linecap="round"/><path d="M180 -6V52Q180 96 92 146M180 52Q180 96 268 146" fill="none" stroke="var(--wood)" stroke-width="34" stroke-linecap="round"/><path d="M180 -6V52Q180 96 92 146M180 52Q180 96 268 146" fill="none" stroke="var(--wood2)" stroke-width="16" stroke-linecap="round" opacity=".55"/><g id="cupL"></g><g id="cupR"></g><g id="fm" transform="translate(180 34)">${mar(0, 0, 17)}</g></svg>`;
  return { mar, dev, stn, head, ico, hero, forkArt, plank, arrow };
})();
