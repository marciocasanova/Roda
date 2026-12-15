/* Roda — ilustrações em traço fino (SVG, sem imagens externas). */
window.ART = (function () {
  const INK = '#1B2140';
  const TINTS = ['#FFD9D4', '#D8F0E6', '#E2DDF7', '#FFE9B8', '#D6E9F8', '#FAD6E4', '#E9E6DF', '#CDEBDD'];
  const tint = (c) => TINTS[c.id % TINTS.length];
  const initials = (c) => { const p = c.name.split(' '); return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase(); };

  function avatar(c, size, me) {
    const fs = size < 34 ? 0.36 : 0.34;
    return `<span class="av" style="width:${size}px;height:${size}px;background:${tint(c)};font-size:${Math.round(size * fs)}px${me ? ';box-shadow:0 0 0 2px #FFFFFF,0 0 0 3.5px #FF5A4E' : ''}" aria-hidden="true">${initials(c)}</span>`;
  }

  // Marca: uma roda desenhada à mão, com 8 pontos (a turma) e uma brasa (você)
  function handRing(cx, cy, r, turns, wob) {
    let d = '';
    const steps = 48 * turns;
    for (let k = 0; k <= steps; k++) {
      const t = k / 48, a = t * Math.PI * 2 - Math.PI / 2 - 0.25;
      const rr = r + Math.sin(t * 7.3) * wob + Math.cos(t * 3.1) * wob * 0.6 + (t > 1 ? (t - 1) * 3.2 : 0);
      d += (k ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d;
  }
  const RING = handRing(50, 50, 34, 1.12, 0.9);
  function logo(size, cls) {
    const n = 8, R = 34, sz = [9.5, 7.4, 7.9, 7.2, 7.8, 7.3, 8, 7.5]; let dots = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, rr = R + (i % 2 ? 0.8 : -0.6);
      const x = 50 + rr * Math.cos(a), y = 50 + rr * Math.sin(a);
      dots += `<circle class="lg-dot" style="--i:${i};transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${sz[i]}" fill="${i === 0 ? '#FF5A4E' : 'currentColor'}"/>`;
    }
    return `<svg class="logo ${cls || ''}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="Roda">
      <path class="lg-ring rough" d="${RING}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" pathLength="1" opacity=".42"/>${dots}</svg>`;
  }

  // figura abstrata: cabeça + ombros
  function fig(x, y, s, fill, cls) {
    return `<g class="${cls || ''}" transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-22" r="11" fill="${fill}" stroke="${INK}" stroke-width="1.6"/><path d="M-19 12c0-15 8.5-22 19-22s19 7 19 22" fill="${fill}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
  }

  function scene(kind) {
    const bg = { grupo: '#E3EAD9', apresentacao: '#EAE2EC', celular: '#DFE9EE', amigos: '#F4E1D3', print: '#F4E8CE' }[kind] || '#EEE';
    const sun = { grupo: '#FFE9B8', apresentacao: '#F4D1C2', celular: '#FFE9B8', amigos: '#FFE9B8', print: '#FFD9D4' }[kind] || '#fff';
    let b = '';
    if (kind === 'grupo') {
      b = `<path d="M40 112h170" stroke="${INK}" stroke-width="1.4"/>
        ${fig(80, 104, 1, '#FFFFFF')}${fig(125, 104, 1, '#FFFFFF')}${fig(170, 104, 1, '#FFFFFF')}
        <g class="sc-float">${fig(268, 104, 1.05, '#FF5A4E')}</g>
        <path class="sc-draw" pathLength="1" d="M196 70c18-14 36-14 50 0" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
    } else if (kind === 'apresentacao') {
      b = `<rect x="170" y="26" width="140" height="80" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
        <path class="sc-draw" pathLength="1" d="M186 50h80M186 66h104M186 82h56" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" fill="none"/>
        ${fig(96, 110, 1.25, '#FF5A4E')}
        <circle class="sc-ring" cx="96" cy="82" r="30" fill="none" stroke="${INK}" stroke-width="1"/>
        <circle class="sc-ring" style="animation-delay:1.2s" cx="96" cy="82" r="30" fill="none" stroke="${INK}" stroke-width="1"/>`;
    } else if (kind === 'celular') {
      b = `<rect x="125" y="14" width="96" height="132" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
        <rect class="sc-pop" style="--d:.1s" x="137" y="32" width="56" height="16" rx="8" fill="#E1EBEF" stroke="${INK}" stroke-width="1.2"/>
        <rect class="sc-pop" style="--d:.4s" x="137" y="56" width="44" height="34" rx="8" fill="#FF5A4E" stroke="${INK}" stroke-width="1.2"/>
        <rect class="sc-pop" style="--d:.7s" x="153" y="98" width="56" height="16" rx="8" fill="#E1EBEF" stroke="${INK}" stroke-width="1.2"/>
        <rect class="sc-pop" style="--d:.9s" x="161" y="120" width="48" height="16" rx="8" fill="#E1EBEF" stroke="${INK}" stroke-width="1.2"/>
        ${fig(62, 118, 1.1, '#FFFFFF')}
        <path class="sc-draw" pathLength="1" d="M88 66l18-10M92 84l20-2" stroke="#FF5A4E" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
    } else if (kind === 'amigos') {
      b = `<path d="M30 112h280" stroke="${INK}" stroke-width="1.4"/>
        ${fig(74, 104, 1, '#FFFFFF')}
        <g class="sc-float">${fig(266, 104, 1, '#FF5A4E')}</g>
        <path class="sc-draw" pathLength="1" d="M104 74c40-26 90-26 132 0" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
    } else if (kind === 'print') {
      b = `<rect x="130" y="14" width="80" height="132" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4"/>
        <rect x="140" y="30" width="60" height="50" rx="4" fill="#F2EBD8" stroke="${INK}" stroke-width="1.2"/>
        ${fig(170, 74, 0.7, '#FF5A4E')}
        <g class="sc-fly" style="--d:0s"><path d="M232 52l28-10-6 13 6 13z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/></g>
        <g class="sc-fly" style="--d:.6s"><path d="M240 88l28-10-6 13 6 13z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/></g>
        <g class="sc-fly" style="--d:1.2s"><path d="M228 122l28-10-6 13 6 13z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/></g>
        ${fig(70, 118, 1.1, '#FFFFFF')}`;
    }
    return `<svg class="scene" viewBox="0 0 340 150" role="img" aria-label="Ilustração da cena"><rect width="340" height="150" fill="${bg}"/><circle cx="300" cy="30" r="44" fill="${sun}" opacity=".55"/><path d="M0 132c60-10 120-8 180-2s110 6 160-2V150H0z" fill="#fff" opacity=".35"/><g class="boil">${b}</g></svg>`;
  }

  // A roda: colegas em círculo + pontes como curvas finas
  function roda(opts) {
    const C = window.RODA_DATA.classmates;
    const cx = 170, cy = 170, R = 138, n = C.length;
    const pos = C.map((c, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; });
    const me0 = window.RODA_DATA.me;
    const shown = opts.mine ? opts.links.filter(([a, b]) => a === me0 || b === me0) : opts.links;
    const links = shown.map(([a, b], k) => {
      const p = pos[a], q = pos[b], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      const kx = cx + (mx - cx) * 0.3, ky = cy + (my - cy) * 0.3;
      const isNew = opts.newLink && opts.newLink[0] === a && opts.newLink[1] === b;
      return `<path class="rl ${isNew ? 'rl-new' : opts.mine ? 'rl-mine' : ''}" style="--k:${k}" d="M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${kx.toFixed(1)} ${ky.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}" pathLength="1"/>`;
    }).join('');
    const nodes = C.map((c, i) => {
      const p = pos[i], me = i === window.RODA_DATA.me;
      return `<g class="rav ${me ? 'rav-me' : ''}" style="--i:${i}"><g class="bob">
        ${me ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="17.5" fill="none" stroke="#FF5A4E" stroke-width="1.6"/>` : ''}
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="13.5" fill="${tint(c)}" stroke="${INK}" stroke-width="1.2"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 3.8).toFixed(1)}" text-anchor="middle" font-family="Figtree, system-ui, sans-serif" font-weight="700" font-size="10.5" fill="${INK}">${initials(c)}</text>
      </g></g>`;
    }).join('');
    return `<svg class="roda" viewBox="0 0 340 340" role="img" aria-label="A roda da turma: ${n} colegas ligados por ${opts.links.length} pontes">
      <path class="rough ${opts.mine ? 'ring-all' : ''}" d="${handRing(cx, cy, R, 1.06, 1.6)}" fill="none" stroke="${opts.mine ? INK : '#E7E9F1'}" stroke-width="${opts.mine ? 1.5 : 1.2}" stroke-linecap="round" ${opts.mine ? 'opacity=".55" pathLength="1"' : ''}/>
      <g class="rlinks rough" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round">${links}</g>
      ${opts.disc === false ? '' : `<path class="rough" d="${handRing(cx, cy, 58, 1.04, 1)}" fill="#FFFFFF" stroke="#E7E9F1" stroke-width="1.2"/>`}
      ${nodes}
    </svg>`;
  }

  const icons = {
    roda: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="4.5" r="1.8" fill="currentColor"/><circle cx="18.5" cy="15.8" r="1.8" fill="currentColor"/><circle cx="5.5" cy="15.8" r="1.8" fill="currentColor"/>',
    trilhas: '<path d="M5 20c0-4 4-4 7-7s7-3 7-8"/><circle cx="5" cy="20" r="1.4" fill="currentColor"/><circle cx="12" cy="13" r="1.4" fill="currentColor"/><circle cx="19" cy="5" r="1.4" fill="currentColor"/>',
    pontes: '<path d="M2 17c4-9 16-9 20 0"/><path d="M6 17v-4M12 17v-6M18 17v-4"/>',
    ajuda: '<path d="M12 20s-7-4.2-9-8.6C1.6 8.2 3.6 5 7 5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 3.4 0 5.4 3.2 4 6.4-2 4.4-9 8.6-9 8.6z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-4 3.4-6 7-6s6.5 2 7 6"/>',
    hug: '<circle cx="8" cy="6.5" r="2.5"/><circle cx="16" cy="6.5" r="2.5"/><path d="M3.5 20c0-5 2-8 4.5-8 1.6 0 3 1 4 2.5 1-1.5 2.4-2.5 4-2.5 2.5 0 4.5 3 4.5 8"/><path d="M8 15.5c2 1.6 6 1.6 8 0"/>',
    hi5: '<path d="M8 13V5.5a1.5 1.5 0 013 0V11M11 10V4a1.5 1.5 0 013 0v7M14 10.5V5.5a1.5 1.5 0 013 0V14c0 4-2.5 7-6 7-2.6 0-4.2-1.4-5.6-3.6L3.6 14.6a1.6 1.6 0 012.5-2l1.9 2"/>',
    menu: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
    shuffle: '<path d="M3 7h3c5 0 7 10 12 10h3M3 17h3c2 0 3.4-1.6 4.6-3.6M13.4 9.6C14.6 7.6 16 7 18 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 5-3.4 8.3-7.5 9.5-4.1-1.2-7.5-4.5-7.5-9.5V6z"/>',
    sparkle: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/>'
  };
  function icon(name, size, sw) {
    return `<svg class="ic" width="${size || 22}" height="${size || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  }

  return { avatar, logo, scene, roda, icon, tint, initials };
})();
