/* Roda — app de demonstração (sem servidor; tudo fica no aparelho). */
(function () {
  const D = window.RODA_DATA, A = window.ART;
  const C = D.classmates, ME = C[D.me];
  const KEY = 'roda-demo-v2';
  const TABS = ['home', 'trilhas', 'pontes', 'colega', 'ajuda'];
  const fresh = () => ({ role: null, intro: false, extra: [], done: [], bridgeToday: null, colega: null, missoes: [], ideia: null, reactions: {}, helpAsked: false });
  let S = load();
  function load() { try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return fresh(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  const app = document.getElementById('app');
  const tabbar = document.getElementById('tabbar');
  const blob = tabbar.querySelector('.tabblob');
  let cur = null, curName = null, curParams = {}, stack = [], timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
  const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms || 8); } catch (e) {} };
  const scrollTo = (node, off) => { if (!cur || !node) return; const r = node.getBoundingClientRect(), c = cur.getBoundingClientRect(); cur.scrollTo({ top: cur.scrollTop + r.top - c.top - (off == null ? 90 : off), behavior: 'smooth' }); };
  const links = () => D.seedLinks.concat(S.extra.map((x) => [D.me, x.to]));
  const count = () => D.seedLinks.length + S.extra.length;
  const pct = () => Math.min(100, Math.round((count() / D.missionGoal) * 100));
  /* Calendário da turma: todo mundo na mesma página. Hoje (na demo) é terça da semana 3; a roda é quinta. */
  const lid = (id) => D.lessons.find((l) => l.id === id);
  const WEEKS = [
    { n: 2, st: 'past', tema: 'Nervoso e respiração', roda: 'Roda feita quinta, 10/12', items: [{ id: 'l-eu-1', d: 'Seg', k: 'anchor' }, { id: 'l-controle-1', d: 'Qua', k: 'deep' }] },
    { n: 3, st: 'now', tema: 'Quem fica de fora', roda: 'Roda quinta, 10h10 · espelho fecha quarta, 22h', items: [{ id: 'l-outro-1', d: 'Seg', k: 'anchor', open: true }, { id: 'l-escolhas-1', d: 'Qua', k: 'deep', opens: 'Abre amanhã' }] },
    { n: 4, st: 'next', tema: 'Conflito e reparação', roda: 'Roda quinta, 24/12', items: [{ id: 'l-lacos-1', d: 'Seg', k: 'anchor', opens: 'Abre segunda' }, { t: 'Desculpa que não é desculpa', d: 'Qua', k: 'deep', opens: 'Abre quarta' }] }
  ];
  const LATER = ['Telas e pausa', 'Quando o grupo vira contra alguém', 'Quem eu sou no grupo', 'Fechar o ciclo'];
  const NOW = WEEKS[1], ANCHOR = NOW.items[0].id;
  const nextLesson = () => { const it = NOW.items.find((x) => x.open && !S.done.includes(x.id)); return it ? lid(it.id) : null; };
  const trailOf = (id) => D.trails.find((t) => t.id === id);
  const nm = (c) => (['Maria', 'Ana', 'Pedro', 'João'].includes(c.name.split(' ')[0]) ? c.name : c.name.split(' ')[0]);
  const I = A.icon;
  // colega da semana: o app revela, a semana leva para o presencial, a roda fecha com o bilhete em mãos
  const MISSOES = [
    { d: 'Terça', t: 'Cumprimente {n} pelo nome', s: 'Um “oi, {n}” na entrada da aula. Só isso.', c: 'BNCC 9 · CASEL: consciência social' },
    { d: 'Quarta', t: 'Descubra uma coisa de que {n} gosta', s: 'Um jogo, uma música, um time. Numa conversa normal, sem interrogatório.', c: 'BNCC 9 · CASEL: habilidades de relacionamento' },
    { d: 'Extra, se der', t: 'Chame {n} para fazer algo junto', s: 'Sentar perto no intervalo ou fazer dupla numa atividade.', c: 'BNCC 9 e 10 · CASEL: habilidades de relacionamento' },
    { d: 'Quinta, na roda', t: 'Escreva e entregue o bilhete', s: 'Em papel, assinado, entregue em mãos. Use o que você descobriu na semana.', c: 'BNCC 9 · EF69LP15 na roda' }
  ];
  const MISS_TURMA = 38;
  const LESSON_GOAL = Math.ceil(C.length * 0.8);
  const lessonCount = () => 19 + (S.done.includes(ANCHOR) ? 1 : 0);
  const fill = (t, c) => t.split('{n}').join(nm(c));


  /* ---------- navegação ---------- */
  function go(name, params, how) {
    params = params || {}; how = how || 'fwd';
    timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers = [];
    const scr = Screens[name];
    const el = document.createElement('section');
    el.className = 'screen' + (TABS.includes(name) ? ' has-tabs' : '');
    el.setAttribute('data-screen', name);
    el.innerHTML = scr.html(params);
    const outCls = { fwd: 'out-fwd', back: 'out-back', fade: 'out-fade', up: 'out-fade', down: 'out-down' }[how];
    const inCls = { fwd: 'in-fwd', back: 'in-back', fade: 'in-fade', up: 'in-up', down: 'in-fade' }[how];
    if (cur) { const old = cur; old.classList.add(outCls); setTimeout(() => old.remove(), 440); }
    el.classList.add(inCls);
    app.insertBefore(el, tabbar);
    cur = el; curName = name; curParams = params;
    setTabs(name);
    if (scr.mount) scr.mount(el, params);
  }
  function nav(name, params, how) {
    stack.push({ name: curName, params: curParams });
    try { history.pushState({ d: stack.length }, ''); } catch (e) {}
    go(name, params, how || 'fwd');
  }
  function tab(name) {
    stack = [];
    const dir = TABS.indexOf(name) >= TABS.indexOf(curName) ? 'fwd' : 'back';
    go(name, {}, TABS.includes(curName) ? dir : 'fade');
  }
  function back() {
    const prev = stack.pop();
    if (!prev || !prev.name) { go(homeOf(), {}, 'back'); return; }
    go(prev.name, prev.params, 'back');
  }
  window.addEventListener('popstate', () => { if (stack.length) back(); });
  function homeOf() { return S.role === 'orientador' ? 'orientador' : S.role === 'pais' ? 'pais' : 'home'; }

  function setTabs(name) {
    const show = TABS.includes(name);
    tabbar.classList.toggle('hidden', !show);
    if (!show) return;
    tabbar.querySelectorAll('.tab').forEach((t) => {
      const on = t.dataset.tab === name;
      t.classList.toggle('on', on);
      if (on) { t.setAttribute('aria-current', 'page'); requestAnimationFrame(() => { blob.style.left = t.offsetLeft + 'px'; blob.style.width = t.offsetWidth + 'px'; }); }
      else t.removeAttribute('aria-current');
    });
  }
  window.addEventListener('resize', () => setTabs(curName));
  tabbar.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t && t.dataset.tab !== curName) { buzz(); tab(t.dataset.tab); } });

  app.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go],[data-act],[data-back]');
    if (!t || !app.contains(t)) return;
    if (t.hasAttribute('data-back')) { buzz(); back(); return; }
    if (t.dataset.go) { buzz(); nav(t.dataset.go, t.dataset.p ? JSON.parse(t.dataset.p) : {}, t.dataset.how); return; }
    const act = t.dataset.act;
    if (Acts[act]) { Acts[act](t, e); return; }
    const scr = Screens[curName];
    if (scr && scr.act && scr.act[act]) scr.act[act](t, e);
  });

  /* ---------- efeitos ---------- */
  function toast(msg, ms) {
    const el = document.createElement('div');
    el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    app.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 500); }, ms || 2800);
  }
  // partículas suaves que se espalham a partir de um ponto
  function burst(n, top) {
    const box = document.createElement('div'); box.className = 'burst';
    const cols = ['#D9482B', '#1F1E1C', '#C9D8C2', '#CEC7E6', '#EBD9AC', '#BFD6E0'];
    for (let i = 0; i < (n || 36); i++) {
      const it = document.createElement('i');
      const a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 170;
      it.style.setProperty('--x', Math.cos(a) * r + 'px');
      it.style.setProperty('--y', Math.sin(a) * r + 'px');
      it.style.setProperty('--s', (4 + Math.random() * 8) + 'px');
      it.style.setProperty('--c', cols[i % cols.length]);
      it.style.setProperty('--t', (1.2 + Math.random() * 1) + 's');
      it.style.setProperty('--dl', (Math.random() * 0.25) + 's');
      if (top) it.style.setProperty('--top', top);
      box.appendChild(it);
    }
    app.appendChild(box);
    setTimeout(() => box.remove(), 2800);
  }
  function sheet(html, onAct) {
    const bg = document.createElement('div'); bg.className = 'sheet-bg';
    const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    sh.innerHTML = '<div class="grab"></div>' + html;
    app.appendChild(bg); app.appendChild(sh);
    requestAnimationFrame(() => requestAnimationFrame(() => { bg.classList.add('on'); sh.classList.add('on'); }));
    const close = () => { bg.classList.remove('on'); sh.classList.remove('on'); setTimeout(() => { bg.remove(); sh.remove(); }, 520); };
    bg.addEventListener('click', close);
    sh.addEventListener('click', (e) => { const b = e.target.closest('[data-sheet]'); if (!b) return; buzz(); close(); if (onAct) setTimeout(() => onAct(b.dataset.sheet), 220); });
  }
  function countUp(node, to, dur, delay) {
    if (!node) return;
    later(() => {
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        node.textContent = Math.round(to * e);
        if (k < 1 && document.body.contains(node)) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay || 0);
  }

  const Acts = {
    menu() {
      const opt = (k, ic, t, s) => `<button class="card tap row" style="padding:14px 16px;${S.role === k ? 'border-color:#1F1E1C' : ''}" data-sheet="${k}"><span class="chev">${I(ic, 18)}</span><span class="grow"><span class="h3">${t}</span><br><span class="small">${s}</span></span>${S.role === k ? I('check', 18) : ''}</button>`;
      sheet(`<span class="eyebrow">Demonstração</span><h2 class="h2" style="margin:6px 0 16px">Ver o Roda como…</h2>
        <div class="col" style="gap:8px">
          ${opt('aluno', 'person', 'Aluno(a)', 'Luana, 8º B')}
          ${opt('orientador', 'eye', 'Orientação da escola', 'Painel da turma')}
          ${opt('pais', 'hug', 'Responsável', 'Relatório mensal')}
        </div>
        <div class="col" style="gap:8px;margin-top:18px">
          <button class="btn light" data-sheet="sexta">${I('sparkle', 18)} Simular o fim da semana: a turma fecha a roda</button>
          <button class="btn ghost" data-sheet="reset">Recomeçar a demonstração</button>
        </div>
        <p class="small center" style="margin-top:14px">Dados fictícios. Nada sai do seu celular.</p>`, (k) => {
        if (k === 'aluno' || k === 'orientador' || k === 'pais') { S.role = k; save(); stack = []; go(homeOf(), {}, 'fade'); }
        if (k === 'sexta') { S.role = 'aluno'; save(); stack = []; go('celebrate', {}, 'up'); }
        if (k === 'reset') { localStorage.removeItem(KEY); S = load(); stack = []; go('splash', {}, 'fade'); }
      });
    }
  };
  const menuBtn = `<button class="iconbtn" data-act="menu" aria-label="Menu da demonstração">${I('menu')}</button>`;

  /* ---------- telas ---------- */
  const Screens = {};

  Screens.splash = {
    html: () => `<div class="splash" data-act="skip">
        ${A.logo(96)}
        <div class="wordmark" aria-label="roda">${'roda'.split('').map((l, i) => `<span style="animation-delay:${0.9 + i * 0.09}s">${l}</span>`).join('')}</div>
        <p class="eyebrow rise" style="--d:22">a turma toda junta</p>
      </div>`,
    mount: () => { later(goFromSplash, 2900); },
    act: { skip: () => goFromSplash() }
  };
  let leaving = false;
  function goFromSplash() {
    if (curName !== 'splash' || leaving) return; leaving = true;
    setTimeout(() => { leaving = false; }, 900);
    if (!S.role) go('roles', {}, 'fade');
    else if (S.role === 'aluno' && !S.intro) go('intro', {}, 'fade');
    else go(homeOf(), {}, 'fade');
  }

  Screens.roles = {
    html: () => {
      const card = (k, d, lead, t, s) => `<button class="card tap row rise" style="--d:${d};padding:16px" data-act="pick" data-role="${k}">${lead}<span class="grow"><span class="h3">${t}</span><br><span class="small">${s}</span></span><span class="chev">${I('arrow', 16)}</span></button>`;
      return `<div class="col" style="min-height:100%;justify-content:center;gap:0">
        <div class="rise" style="--d:0">${A.logo(44, 'still')}</div>
        <span class="eyebrow rise" style="--d:1;margin-top:22px">Demonstração</span>
        <h1 class="title-l rise" style="--d:2;margin-top:8px">Como você quer conhecer o <em>Roda</em>?</h1>
        <p class="lead rise" style="--d:3;margin:14px 0 24px">Um app que conecta a turma fora da aula com pequenos gestos do bem. Cada pessoa vê uma parte.</p>
        <div class="col" style="gap:10px">
          ${card('aluno', 4, A.avatar(ME, 44, true), 'Sou aluno(a)', 'Luana, 8º B · a experiência principal')}
          ${card('orientador', 5, `<span class="av" style="width:44px;height:44px;background:#C9D8C2">${I('eye', 20)}</span>`, 'Sou da escola', 'Painel da orientação')}
          ${card('pais', 6, `<span class="av" style="width:44px;height:44px;background:#E5CAD3">${I('hug', 20)}</span>`, 'Sou responsável', 'Relatório da família')}
        </div>
        <p class="small center rise" style="--d:8;margin-top:22px">Alunos, escola e números são fictícios.</p>
      </div>`;
    },
    act: { pick: (t) => { buzz(); S.role = t.dataset.role; save(); if (S.role === 'aluno' && !S.intro) go('intro', {}, 'fwd'); else go(homeOf(), {}, 'fwd'); } }
  };

  const introSlides = [
    { e: 'A ideia', t: 'Sua turma é uma <em>roda</em>.', p: 'Os 24 colegas do 8º B estão aqui, juntos. Você vê as suas pontes. Ninguém vê quantas cada colega recebeu.', art: () => `<div class="rodawrap" style="max-width:290px">${A.roda({ links: D.seedLinks, mine: true, disc: false })}</div>` },
    { e: 'Todo dia', t: 'Quatro minutos. <em>Sem certo ou errado.</em>', p: 'Cenas da vida real, uma escolha e o que costuma acontecer depois. Treino de emoções, como se treina um esporte.', art: () => `<div class="scene-card" style="max-width:320px;margin:0 auto">${A.scene('grupo')}</div>` },
    { e: 'O combinado', t: 'Ninguém fica <em>de fora</em>.', p: 'Pontes com mensagens gentis prontas todo dia, e um colega da semana para conhecer ao vivo, com um bilhete em mãos na roda. Sem chat, sem ranking.', art: () => `<div class="stack" style="justify-content:center">${[1, 4, 0, 10, 13].map((i, k) => `<span class="rise" style="--d:${k}">${A.avatar(C[i], 64, i === 0)}</span>`).join('')}</div>` }
  ];
  Screens.intro = {
    html: (p) => {
      const i = p.i || 0, s = introSlides[i];
      return `<div class="col" style="min-height:100%;gap:0">
        <div class="row between"><div class="row" style="gap:6px">${[0, 1, 2].map((k) => `<i style="display:block;height:4px;width:${k === i ? 28 : 12}px;border-radius:4px;background:${k <= i ? '#1F1E1C' : 'rgba(31,30,28,.15)'};transition:all .5s var(--ease)"></i>`).join('')}</div>
          ${i < 2 ? '<button class="btn ghost small" data-act="done">Pular</button>' : '<span style="height:40px"></span>'}</div>
        <div class="rise" style="--d:0;flex:1;display:flex;align-items:center;justify-content:center;min-height:280px;padding:18px 0"><div style="width:100%">${s.art()}</div></div>
        <span class="eyebrow rise" style="--d:2">${s.e}</span>
        <h1 class="title-l rise" style="--d:3;margin-top:10px">${s.t}</h1>
        <p class="lead rise" style="--d:4;margin:14px 0 26px">${s.p}</p>
        <button class="btn rise" style="--d:5" data-act="next">${i < 2 ? 'Continuar' : 'Entrar na roda'} ${I('arrow', 18)}</button>
      </div>`;
    },
    act: {
      next: () => { buzz(); const i = curParams.i || 0; if (i < 2) go('intro', { i: i + 1 }, 'fwd'); else Screens.intro.act.done(); },
      done: () => { S.intro = true; save(); go('home', {}, 'up'); }
    }
  };

  Screens.home = {
    html: () => {
      const n = count(), l = nextLesson(), tr = l ? trailOf(l.trail) : null, anc = lid(ANCHOR);
      const sent = S.bridgeToday != null ? C[S.bridgeToday] : null;
      const days = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
      return `<div class="topbar rise" style="--d:0">
          <div class="brand">${A.logo(26, 'still')} roda</div>
          <button class="help tap" data-go="ajuda">${I('ajuda', 16, 1.8)} Preciso de ajuda</button>
        </div>
        <div class="rise" style="--d:1"><span class="eyebrow">8º B · semana 3 de 8</span><h1 class="title">Boa tarde, Luana.</h1></div>
        <div class="card rise" style="--d:2;margin-top:18px;padding:16px 10px 18px">
          <div class="rodawrap">${A.roda({ links: links(), mine: true })}
            <div class="rcenter"><b data-count="${n}">0</b><span>pontes<br>nesta semana</span></div></div>
          <p class="small center" style="margin-top:6px">Todo mundo está na roda. Em vermelho, as suas pontes.</p>
        </div>
        <div class="section rise" style="--d:3;margin-top:22px"><span class="eyebrow">Para hoje</span>
          <div class="col" style="gap:10px">
            ${l ? `<button class="card tap" style="padding:0;overflow:hidden" data-go="lesson" data-p='{"id":"${l.id}"}'>
              <div style="border-bottom:1px solid var(--line)">${A.scene(l.scene)}</div>
              <div class="row" style="padding:14px 16px 16px"><span class="grow"><span class="small">Lição da semana · ${l.min} min · vai para a roda de quinta</span><br><span style="font-family:var(--serif);font-size:21px;line-height:1.2">${l.title}</span></span><span class="chev">${I('arrow', 16)}</span></div>
            </button>` : `<button class="card soft tap row" data-act="toTrilhas"><span class="av" style="width:40px;height:40px;background:var(--surface)">${I('check', 18)}</span><span class="grow"><span class="h3">Você está em dia com a turma</span><br><span class="small">A próxima lição abre quarta, para todo mundo junto.</span></span><span class="chev">${I('arrow', 16)}</span></button>`}
            ${sent ? `<button class="card soft tap row" data-go="ponte">${A.avatar(sent, 40)}<span class="grow"><span class="h3">Ponte enviada para ${nm(sent)}</span><br><span class="small">Chega às 17h. Amanhã tem outra.</span></span><span class="chev">${I('check', 16)}</span></button>`
              : `<button class="card tap row" data-go="ponte"><span class="av" style="width:40px;height:40px;background:var(--accent-soft)">${I('pontes', 20)}</span><span class="grow"><span class="h3">Sua ponte do dia</span><br><span class="small">O sorteio já escolheu um colega.</span></span><span class="chev">${I('arrow', 16)}</span></button>`}
            ${(() => { const col = S.colega != null ? C[S.colega] : null, nx = MISSOES.findIndex((m, i) => !S.missoes.includes(i));
              return col ? `<button class="card tap row" data-act="toColega">${A.avatar(col, 40)}<span class="grow"><span class="small">Colega da semana · ${nx < 0 ? 'semana completa' : MISSOES[nx].d}</span><br><span class="h3">${nx < 0 ? 'Bilhete entregue. Boa!' : fill(MISSOES[nx].t, col)}</span></span><span class="chev">${I('arrow', 16)}</span></button>`
                : `<button class="card tap row" data-act="toColega"><span class="av" style="width:40px;height:40px;background:#C9D8C2">${I('hug', 20)}</span><span class="grow"><span class="h3">Seu colega da semana</span><br><span class="small">Já foi sorteado. Descubra quem você tirou, em segredo.</span></span><span class="chev">${I('arrow', 16)}</span></button>`; })()}
          </div>
        </div>
        <div class="card ink rise" style="--d:4;margin-top:22px">
          <div class="row between"><span class="eyebrow">Missão da turma</span><span class="small">até sexta</span></div>
          <h2 class="h2" style="margin:8px 0 8px">Ninguém fica de fora</h2>
          <p class="small" style="margin-bottom:16px">48 pontes juntos, e todo mundo recebe o mesmo tanto. Quando a roda fecha, a turma inteira comemora.</p>
          <div class="meter"><i data-w="${pct()}%"></i></div>
          <div class="row between" style="margin-top:10px;font-size:13px;font-weight:600"><span>${n} de ${D.missionGoal}</span><span class="muted">${n >= D.missionGoal ? 'missão cumprida' : 'faltam ' + (D.missionGoal - n)}</span></div>
          ${n >= D.missionGoal ? `<button class="btn accent" style="margin-top:14px" data-go="celebrate" data-how="up">Ver a roda fechar</button>` : ''}
        </div>
        <div class="card rise" style="--d:3;margin-top:12px">
          <div class="row between"><span class="eyebrow">Meta da lição</span><span class="small">até o dia da roda</span></div>
          <p class="small" style="margin:8px 0 12px">Se ${LESSON_GOAL} dos ${C.length} fizerem a lição da semana, a turma vota o tema da próxima roda. Ninguém vê quem fez.</p>
          <div class="meter"><i data-w2="${Math.min(100, Math.round(lessonCount() / LESSON_GOAL * 100))}%"></i></div>
          <div class="row between" style="margin-top:10px;font-size:13px;font-weight:600"><span>${lessonCount()} de ${LESSON_GOAL}</span><span class="muted">${lessonCount() >= LESSON_GOAL ? 'meta batida' : 'faltam ' + (LESSON_GOAL - lessonCount())}</span></div>
        </div>
        ${(() => { const { anc, bil } = certProg(); return `<button class="card tap row rise" style="--d:3;margin-top:12px;align-items:center" data-act="cert">
          <span class="certicon">${I('star', 20)}</span>
          <span class="grow"><span class="h3">Seu certificado</span><br><span class="small">${anc} de 6 lições âncora · ${bil} de 6 bilhetes</span>
            <span class="minibar"><i style="width:${Math.round((anc + bil) / 12 * 100)}%"></i></span></span>
          <span class="chev">${I('arrow', 16)}</span></button>`; })()}
        <div class="section rise" style="--d:5"><span class="eyebrow">Na sala</span>
          <div class="card">
            <div class="row between"><span class="h3">Roda de quinta</span><span class="small">Português · 15 min</span></div>
            <p class="small" style="margin-top:6px">A conversa continua com a lição desta semana: <b style="color:var(--ink)">${anc.title}</b>. A turma vê só o total das escolhas.</p>
            <div class="row" style="margin-top:14px;gap:12px;padding-top:12px;border-top:1px solid var(--line)">
              <span class="av" style="width:40px;height:40px;background:var(--accent-soft)">${I('pontes', 18)}</span>
              <span class="grow"><span class="small">Da última roda</span><br><span class="h3">Todo mundo recebeu um bilhete em mãos</span><br><span class="small">Do colega da semana. Bilhete é papel: o que foi escrito não entra no app.</span></span>
            </div>
          </div>
        </div>
        <div class="section rise" style="--d:5"><span class="eyebrow">A turma</span>
          <div class="card">
            <div class="row between"><span class="h3">Junta há 6 dias seguidos</span><span class="small">esta semana</span></div>
            <div class="row between" style="margin-top:14px;gap:4px">${days.map((d, i) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><i class="sc-pop" style="--d:${0.3 + i * 0.06}s;display:block;width:28px;height:28px;border-radius:50%;${i < 6 ? 'background:#1F1E1C' : 'border:1px dashed #BDB4A6'}"></i><span class="small" style="font-size:11px;font-weight:600">${d}</span></div>`).join('')}</div>
            <p class="small" style="margin-top:12px">Conta quando a maioria participa no dia. Ninguém perde nada por faltar.</p>
          </div>
          <button class="card tap row" style="margin-top:10px" data-act="toPontes">
            <span class="stack">${D.received.map((r) => A.avatar(C[r.from], 34)).join('')}</span>
            <span class="grow" style="margin-left:10px"><span class="h3">${D.received.length} colegas te mandaram pontes</span></span><span class="chev">${I('arrow', 16)}</span>
          </button>
        </div>
        <button class="btn ghost rise" style="--d:6;margin-top:26px" data-act="menu">${I('menu', 18)} Menu da demonstração</button>`;
    },
    mount: (el) => {
      countUp(el.querySelector('[data-count]'), count(), 1500, 400);
      later(() => { const b = el.querySelector('[data-w]'); if (b) b.style.width = b.dataset.w; const c = el.querySelector('[data-w2]'); if (c) c.style.width = c.dataset.w2; }, 600);
    },
    act: { toPontes: () => { buzz(); tab('pontes'); }, toColega: () => { buzz(); tab('colega'); }, toTrilhas: () => { buzz(); tab('trilhas'); }, cert: () => { buzz(); certPreview(); } }
  };

  // reconhecimento presencial: certificado por critério (sem vagas) + prêmio da turma
  const certProg = () => ({ anc: 2 + (S.done.includes(ANCHOR) ? 1 : 0), bil: 2 + (S.missoes && S.missoes.includes(3) ? 1 : 0) });
  function certPreview() {
    const { anc, bil } = certProg(), faltam = Math.max(0, 6 - anc) + Math.max(0, 6 - bil);
    sheet(`<span class="eyebrow">Prévia · entregue na última roda</span>
      <div class="cert">
        <div class="cert-top">${A.logo(30, 'still')}<span>roda</span></div>
        <span class="eyebrow" style="margin-top:18px">Certificado</span>
        <h2 class="cert-name">${ME.name}</h2>
        <p class="cert-txt">concluiu o ciclo <i>Ninguém fica de fora</i> do 8º B, com ${'6'} lições e ${'6'} bilhetes entregues em mãos aos colegas da semana.</p>
        <div class="cert-skills"><span>BNCC 8 · Autoconhecimento</span><span>BNCC 9 · Empatia e cooperação</span><span>BNCC 10 · Responsabilidade</span></div>
        <div class="cert-sign"><div><i></i>Professora Renata Souza</div><div><i></i>Orientação educacional</div></div>
      </div>
      <p class="small" style="margin-top:14px">Você está com ${anc} de 6 lições âncora e ${bil} de 6 bilhetes. ${faltam ? 'Faltam ' + faltam + ' passos, e tem tempo: são 8 semanas.' : 'Critério cumprido!'} Todo mundo que chegar lá recebe, sem limite de vagas.</p>
      <button class="btn" style="margin-top:14px" data-sheet="ok">Entendi</button>`);
  }
  function certCard() {
    const { anc, bil } = certProg();
    const wk = [1, 1, lessonCount() >= LESSON_GOAL ? 1 : 0, 0, 0, 0, 0, 0];
    const bar = (v, of, need) => `<div class="certbar">${Array.from({ length: of }, (_, i) => `<i class="${i < v ? 'on' : ''} ${i === need - 1 ? 'need' : ''}"></i>`).join('')}</div>`;
    return `<div class="card ink rise" style="--d:3;margin-top:14px">
      <span class="eyebrow">Reconhecimento na última roda</span>
      <h2 class="h2" style="margin:8px 0 6px">Certificado Roda</h2>
      <p class="small" style="margin-bottom:14px">Para todo mundo que chegar lá, sem vagas e sem ranking: 6 das 8 lições âncora e 6 bilhetes entregues ao colega da semana. Traz as competências BNCC treinadas.</p>
      <div class="row between" style="font-size:13px;font-weight:600"><span>Lições âncora</span><span>${anc} de 6</span></div>${bar(anc, 8, 6)}
      <div class="row between" style="font-size:13px;font-weight:600;margin-top:12px"><span>Bilhetes entregues</span><span>${bil} de 6</span></div>${bar(bil, 8, 6)}
      <div style="border-top:1px solid rgba(255,255,255,.15);margin-top:16px;padding-top:14px">
        <div class="row between"><span class="h3">Prêmio da turma</span><span class="small">${wk.filter(Boolean).length} de 6 semanas</span></div>
        <p class="small" style="margin:4px 0 10px">Se a turma bater 80% na lição em 6 das 8 semanas, ganha uma roda especial: tema escolhido e um jogo.</p>
        ${bar(wk.filter(Boolean).length, 8, 6)}
      </div>
      <button class="btn light" style="margin-top:16px" data-act="cert">Ver como fica o certificado</button></div>`;
  }
  Screens.trilhas = {
    html: () => {
      const tag = { anchor: 'Âncora', deep: 'Aprofundamento' };
      const row = (it, wk, k) => {
        const l = it.id ? lid(it.id) : null, tr = l ? trailOf(l.trail) : null, done = l && S.done.includes(l.id);
        let st, act, cls = '';
        if (done) { st = 'Feita'; act = `data-act="feita"`; cls = 'done'; }
        else if (wk.st === 'past') { st = 'Revisitar'; act = `data-go="lesson" data-p='{"id":"${l.id}","rev":1}'`; cls = 'rev'; }
        else if (it.open) { st = 'Aberta'; act = `data-go="lesson" data-p='{"id":"${l.id}"}'`; cls = 'open'; }
        else { st = it.opens; act = `data-act="lock" data-m="${it.opens}"`; cls = 'lock'; }
        return `<button class="calrow ${cls}" ${act} style="--d:${k}">
          <span class="calday" style="${cls === 'open' && tr ? `background:${tr.color}` : ''}">${cls === 'lock' ? I('lock', 15) : cls === 'done' ? I('check', 16, 2) : it.d}</span>
          <span class="grow"><span class="small" style="font-weight:600">${it.d} · ${tag[it.k]}${tr ? ' · ' + tr.casel : ''}</span><br><span class="caltitle">${l ? l.title : it.t}</span></span>
          <span class="calst">${st}</span></button>`;
      };
      return `<div class="rise" style="--d:0"><span class="eyebrow">8º B · calendário da turma</span><h1 class="title">Trilhas</h1></div>
        <p class="lead rise" style="--d:1;margin-top:10px">A turma inteira anda junta: cada lição abre no mesmo dia para todo mundo. A de segunda vai para o espelho da roda.</p>
        ${[WEEKS[1], null, WEEKS[2], WEEKS[0]].map((wk, i) => !wk ? certCard() : `<div class="card calweek ${wk.st} rise" style="--d:${2 + i};margin-top:14px">
          <div class="row between"><span class="eyebrow">Semana ${wk.n}${wk.st === 'now' ? ' · agora' : wk.st === 'past' ? ' · passou' : ''}</span><span class="small">${wk.st === 'now' ? 'hoje é terça' : ''}</span></div>
          <h2 class="h2" style="margin:6px 0 4px">${wk.tema}</h2>
          <p class="small" style="margin-bottom:8px">${wk.roda}</p>
          ${wk.items.map((it, k) => row(it, wk, k)).join('')}
          ${wk.st === 'now' ? `<p class="small" style="margin-top:10px">Nos outros dias: ponte do dia e missão do colega da semana.</p>` : ''}
          ${wk.st === 'past' ? `<p class="small" style="margin-top:10px">Depois da roda, a lição continua aberta para aprender, mas não entra mais no espelho. Não fica nada atrasado.</p>` : ''}
        </div>`).join('')}
        <div class="card soft rise" style="--d:6;margin-top:14px"><span class="eyebrow">Semanas 5 a 8</span>
          ${LATER.map((t, i) => `<div class="listrow"><span class="calday lockd">${I('lock', 14)}</span><span class="grow"><span class="h3">${t}</span><br><span class="small">Semana ${5 + i}</span></span></div>`).join('')}</div>
        <div class="card soft rise" style="--d:7;margin-top:14px">
          <span class="eyebrow">Sobre o método</span>
          <p class="body" style="margin-top:8px">Cada lição treina uma das cinco competências do CASEL (autoconsciência, autogestão, consciência social, habilidades de relacionamento e tomada de decisão responsável), ligadas às competências gerais 8, 9 e 10 da BNCC.</p>
        </div>`;
    },
    act: {
      lock: (t) => { buzz(); toast(t.dataset.m + ', para a turma toda junto.'); },
      cert: () => { buzz(); certPreview(); },
      feita: () => { buzz(); toast('Feita. Vale a sua primeira resposta, e na roda a turma conversa sobre o total.'); }
    }
  };

  const lessonOf = () => D.lessons.find((x) => x.id === curParams.id) || D.lessons[0];
  Screens.lesson = {
    html: (p) => {
      const l = D.lessons.find((x) => x.id === p.id) || D.lessons[0], tr = trailOf(l.trail);
      return `<div class="lesson-top">
          <button class="iconbtn" data-back aria-label="Fechar lição">${I('close')}</button>
          <div class="progress"><i class="on"></i><i data-dot="1"></i><i data-dot="2"></i></div>
        </div>
        <div data-stage>
          <span class="eyebrow rise" style="--d:0"><span class="dot" style="background:${tr.color};margin-right:6px;vertical-align:1px"></span>${tr.name} · ${tr.casel}</span>
          <div class="scene-card rise" style="--d:1;margin-top:12px">${A.scene(l.scene)}<p>${l.setup}</p></div>
          <h2 class="h2 rise" style="--d:2;margin:24px 0 12px">${l.ask}</h2>
          <div class="col" style="gap:8px">${l.options.map((o, i) => `<button class="opt rise" style="--d:${3 + i}" data-act="choose" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${o.t}</span></button>`).join('')}</div>
          <p class="small center rise" style="--d:8;margin-top:14px" data-hint>Não existe resposta certa. Existe consequência.</p>
          <div data-result></div>
        </div>`;
    },
    act: {
      choose: (t) => {
        buzz(10);
        const l = lessonOf(), i = +t.dataset.i, o = l.options[i];
        const first = !cur.querySelector('.opt.chosen');
        if (first) curParams.ans = i;
        cur.querySelectorAll('.opt').forEach((b, k) => { b.classList.toggle('chosen', k === i); b.classList.toggle('dim', k !== i); });
        cur.querySelector('[data-hint]').textContent = 'Toque nas outras para ver o que aconteceria.';
        cur.querySelector('[data-dot="1"]').classList.add('on');
        const res = cur.querySelector('[data-result]');
        res.innerHTML = `<div class="card soft reveal" style="margin-top:14px">
            <span class="eyebrow">O que costuma acontecer</span>
            <p style="font-family:var(--serif);font-size:19px;line-height:1.45;margin-top:8px">${o.r}</p>
            <p class="small" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">${curParams.rev ? 'Esta lição já passou pela roda. Você aprende do mesmo jeito, mas sua resposta não entra no espelho.' : l.id === ANCHOR ? 'Quinta, na roda da aula de Português, a turma conversa sobre esta cena. Aparece só o total da turma, nunca a sua escolha.' : 'Esta lição aprofunda o tema da semana. Ela não vai para o espelho, mas ajuda na conversa da roda.'}</p></div>
          <button class="btn reveal" style="margin-top:14px;animation-delay:.12s" data-act="skill">Continuar ${I('arrow', 18)}</button>`;
        if (first) setTimeout(() => scrollTo(res, 240), 160);
      },
      skill: () => {
        buzz(); const l = lessonOf(), tr = trailOf(l.trail), rec = l.options[curParams.ans || 0].p;
        curParams.pi = 0;
        cur.querySelector('[data-dot="2"]').classList.add('on');
        const st = cur.querySelector('[data-stage]');
        st.style.transition = 'opacity .3s, transform .3s'; st.style.opacity = '0'; st.style.transform = 'translateY(-8px)';
        setTimeout(() => {
          cur.scrollTo({ top: 0 });
          st.style.opacity = ''; st.style.transform = '';
          st.innerHTML = `<div class="col" style="gap:0">
            <div class="skill-mark rise" style="--d:0"><svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="54" fill="${tr.color}"/>
              <circle class="sc-draw" style="animation-delay:.3s" pathLength="1" cx="60" cy="60" r="54" fill="none" stroke="#1F1E1C" stroke-width="1.4"/>
              <path class="sc-draw" style="animation-delay:.8s" pathLength="1" d="M60 30c2 17 9 24 26 26-17 2-24 9-26 26-2-17-9-24-26-26 17-2 24-9 26-26z" fill="none" stroke="#1F1E1C" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
            <span class="eyebrow center rise" style="--d:2;margin-top:20px">Habilidade nova</span>
            <h1 class="title-l center rise" style="--d:3;margin-top:8px">${l.skill}</h1>
            <p class="rise center" style="--d:4;font-family:var(--serif);font-size:20px;line-height:1.5;margin-top:16px">${l.takeaway}</p>
            <p class="small center rise" style="--d:5;margin-top:12px">${tr.casel} (CASEL) · competência ${tr.bncc}</p>
            <div class="card accent rise" style="--d:6;margin-top:22px">
              <span class="eyebrow" style="color:#9A3A22">Agora, com a turma</span>
              <p class="body" style="margin-top:6px">Escolha a ponte que você quer mandar. A primeira combina com a sua resposta.</p>
              <p class="small" style="margin-top:6px;color:#7A3A26">${rec.why}</p>
              <div class="col" style="gap:8px;margin-top:14px">${lessonOpts(l, rec).map((o, i) => `<button class="msg ${i === 0 ? 'sel' : ''}" data-act="psel" data-i="${i}"><span class="tick">${I('check', 13, 2.4)}</span><span class="grow">${o.t}<br><small class="msg-sub">${o.m === 'sorteio' ? 'Para quem o sorteio escolher' : 'Você escolhe para quem'}</small></span></button>`).join('')}</div>
            </div>
            <button class="btn accent rise" style="--d:7;margin-top:14px" data-act="finish" data-to="ponte">${I('pontes', 18)} Mandar minha ponte</button>
            <button class="btn ghost rise" style="--d:8;margin-top:8px" data-act="finish" data-to="home">Voltar para a roda</button>
          </div>`;
          if (!S.done.includes(l.id)) { S.done.push(l.id); save(); }
          setTimeout(() => burst(28, '18%'), 500);
        }, 300);
      },
      psel: (t) => { buzz(); curParams.pi = +t.dataset.i; cur.querySelectorAll('[data-act="psel"]').forEach((b) => b.classList.toggle('sel', b === t)); },
      finish: (t) => {
        buzz(); const l = lessonOf();
        stack = [];
        if (t.dataset.to === 'ponte') {
          const ans = curParams.ans || 0, o = lessonOpts(l, l.options[ans].p)[curParams.pi || 0];
          stack = [{ name: 'home', params: {} }, { name: 'ponte', params: { lid: l.id, ans } }];
          go('ponte', { lid: l.id, ans, mode: o.m, msg: o.t, again: true }, 'fwd');
        }
        else go('home', {}, 'back');
      }
    }
  };

  function pickTarget() {
    // equilíbrio silencioso: o sorteio sempre escolhe entre quem recebeu MENOS pontes na semana
    // (contando agradecimentos). Assim os agradecimentos são compensados e todo mundo fecha a semana
    // com o mesmo número. O aluno nunca vê esse critério nem a contagem de ninguém.
    const deg = C.map(() => 0);
    links().forEach(([a, b]) => { deg[a]++; deg[b]++; });
    const cand = C.map((c, i) => i).filter((i) => i !== D.me);
    const min = Math.min.apply(null, cand.map((i) => deg[i]));
    const tie = cand.filter((i) => deg[i] === min);
    return tie[Math.floor(Math.random() * tie.length)];
  }
  // mensagens da ponte: as da lição (pela resposta dada) vêm primeiro, depois as gerais
  function ponteCtx(p) {
    const l = p.lid ? D.lessons.find((x) => x.id === p.lid) : null;
    const rec = l ? l.options[p.ans || 0].p : null;
    const list = (m) => {
      const base = m === 'sorteio' ? D.bridgeNeutral : D.bridgeThanks;
      const own = l ? l.pontes[m] : [];
      return own.concat(base.filter((x) => !own.includes(x))).slice(0, 6);
    };
    return { l, rec, list, sug: (m) => (p.msg && p.mode === m ? p.msg : rec && rec.m === m ? rec.t : null) };
  }
  const keep = () => ({ lid: curParams.lid, ans: curParams.ans });
  // 5 pontes pela resposta: a sugerida primeiro, depois as do mesmo tipo, depois as do outro tipo
  function lessonOpts(l, rec) {
    const other = rec.m === 'sorteio' ? 'agradecer' : 'sorteio';
    const out = [{ m: rec.m, t: rec.t }];
    l.pontes[rec.m].concat([]).forEach((t) => { if (t !== rec.t) out.push({ m: rec.m, t }); });
    l.pontes[other].forEach((t) => out.push({ m: other, t }));
    return out.slice(0, 5);
  }
  function msgList(list, sug) {
    const first = list.includes(sug) ? sug : list[0];
    const msgs = [first].concat(list.filter((m) => m !== first));
    curParams.msg = first;
    return `<div class="col" style="gap:8px">${msgs.map((m, i) => `<button class="msg reveal ${i === 0 ? 'sel' : ''}" style="animation-delay:${0.08 + i * 0.04}s" data-act="sel" data-m="${m}"><span class="tick">${I('check', 13, 2.4)}</span>${m}</button>`).join('')}</div>`;
  }

  Screens.ponte = {
    html: (p) => {
      const head = `<div class="lesson-top"><button class="iconbtn" data-back aria-label="Voltar">${I('back')}</button><span class="eyebrow">Ponte do dia</span></div>`;
      if (S.bridgeToday != null && !p.again) {
        const c = C[S.bridgeToday];
        return `${head}<div class="col" style="align-items:center;text-align:center;gap:0;margin-top:40px">
            <div class="rise" style="--d:0">${A.avatar(c, 96)}</div>
            <h1 class="title rise" style="--d:1;margin-top:22px">Sua ponte de hoje já foi para ${nm(c)}.</h1>
            <p class="lead rise" style="--d:2;margin-top:12px">Amanhã tem outra. O sorteio equilibra a turma: no fim da semana, todo mundo recebeu o mesmo número de pontes.</p>
            <button class="btn rise" style="--d:3;margin-top:26px" data-act="mode" data-m="agradecer">${I('hug', 18)} Agradecer alguém</button>
            <button class="btn ghost rise" style="--d:4;margin-top:8px" data-act="again">Sortear mais uma (só na demonstração)</button>
          </div>`;
      }
      if (p.mode === 'sorteio') {
        return `${head}<div data-stage>
          <h1 class="title rise" style="--d:0">Sorteio da turma</h1>
          <p class="lead rise" style="--d:1;margin:10px 0 22px">O sorteio escolhe alguém do 8º B. As mensagens valem para qualquer colega, mesmo quem você conhece pouco.</p>
          <div class="slot rise" style="--d:2"><div class="slot-track" data-track><div class="slot-item"><span class="av" style="width:52px;height:52px;background:var(--surface);border-style:dashed">?</span><span class="muted">Quem será?</span></div></div></div>
          <button class="btn rise" style="--d:3;margin-top:14px" data-act="spin">${I('shuffle', 18)} Sortear</button>
          <div data-msgs></div>
        </div>`;
      }
      if (p.mode === 'agradecer') {
        return `${head}<div data-stage>
          <h1 class="title rise" style="--d:0">Agradecer alguém</h1>
          <p class="lead rise" style="--d:1;margin:10px 0 20px">Para quando aconteceu de verdade: uma ajuda, uma ideia, um convite. Escolha quem.</p>
          <div class="pick-grid rise" style="--d:2">${C.filter((c) => c.id !== D.me).map((c) => `<button class="pick" data-act="pick" data-id="${c.id}">${A.avatar(c, 48)}<span>${nm(c).split(' ')[0]}</span></button>`).join('')}</div>
          <div data-msgs></div>
        </div>`;
      }
      const ctx = ponteCtx(p), rec = ctx.rec;
      const badge = (m) => rec && rec.m === m ? `<span class="tag accent-tag">Combina com sua resposta</span>` : '';
      return `${head}
        <h1 class="title rise" style="--d:0">Mandar uma ponte</h1>
        <p class="lead rise" style="--d:1;margin:10px 0 22px">Uma por dia. Mensagens prontas e gentis, sem chat e sem texto livre.</p>
        <div class="col" style="gap:10px">
          <button class="card tap row rise" style="--d:2;align-items:flex-start" data-act="mode" data-m="sorteio"><span class="av" style="width:44px;height:44px;background:var(--accent-soft)">${I('shuffle', 20)}</span><span class="grow">${badge('sorteio')}<span class="h3">Sorteio da turma</span><br><span class="small">Sua ponte do dia. O app escolhe um colega e as mensagens servem para qualquer pessoa${rec && rec.m === 'sorteio' ? `. Da sua lição: “${rec.t}”` : ': “Bom ter você na turma”, “Boa semana pra você”'}.</span></span><span class="chev">${I('arrow', 16)}</span></button>
          <button class="card tap row rise" style="--d:3;align-items:flex-start" data-act="mode" data-m="agradecer"><span class="av" style="width:44px;height:44px;background:#C9D8C2">${I('hug', 20)}</span><span class="grow">${badge('agradecer')}<span class="h3">Agradecer alguém</span><br><span class="small">Extra, quando quiser. Você escolhe quem e o motivo${rec && rec.m === 'agradecer' ? `. Da sua lição: “${rec.t}”` : ': uma ajuda, uma ideia, um convite'}.</span></span><span class="chev">${I('arrow', 16)}</span></button>
        </div>
        <p class="small rise" style="--d:4;margin-top:18px">Ninguém vê quantas pontes cada colega recebeu. O sorteio compensa os agradecimentos: no fim da semana, todo mundo da turma recebeu o mesmo número de pontes.</p>`;
    },
    act: {
      again: () => { buzz(); S.bridgeToday = null; save(); go('ponte', Object.assign({ again: true }, keep()), 'fade'); },
      mode: (t) => { buzz(); nav('ponte', Object.assign({ mode: t.dataset.m, again: true }, keep()), 'fwd'); },
      spin: (t) => {
        buzz(12); t.disabled = true; t.textContent = 'Sorteando…';
        const target = pickTarget();
        const pool = C.filter((c, i) => i !== D.me && i !== target);
        const seq = []; for (let k = 0; k < 22; k++) seq.push(pool[(k * 7 + 3) % pool.length]); seq.push(C[target]);
        const tr = cur.querySelector('[data-track]');
        tr.style.transition = 'none'; tr.style.transform = 'translateY(0)';
        tr.innerHTML = seq.map((c) => `<div class="slot-item">${A.avatar(c, 52)}<span>${nm(c)}</span></div>`).join('');
        let ticks = 0; const tk = every(() => { if (++ticks < 14) buzz(4); }, 120);
        requestAnimationFrame(() => requestAnimationFrame(() => { tr.style.transition = ''; tr.style.transform = `translateY(-${(seq.length - 1) * 92}px)`; }));
        later(() => {
          clearInterval(tk); buzz(20);
          curParams.target = target; t.style.display = 'none';
          cur.querySelector('[data-msgs]').innerHTML = `
            <h2 class="h2 reveal" style="margin:26px 0 12px">O que você quer dizer para ${nm(C[target])}?</h2>
            ${(() => { const c = ponteCtx(curParams); return msgList(c.list('sorteio'), c.sug('sorteio')); })()}
            <p class="small reveal" style="margin-top:12px;animation-delay:.4s">${nm(C[target])} recebe sem ranking nem contagem. Pode responder só com reações.</p>
            <button class="btn accent reveal" style="margin-top:16px;animation-delay:.45s" data-act="send">${I('send', 18)} Enviar ponte</button>`;
          setTimeout(() => scrollTo(cur.querySelector('[data-msgs]'), 120), 250);
        }, 2750);
      },
      pick: (t) => {
        buzz(); const id = +t.dataset.id; curParams.target = id;
        cur.querySelectorAll('.pick').forEach((b) => b.classList.toggle('on', b === t));
        const box = cur.querySelector('[data-msgs]');
        const fresh = !box.innerHTML;
        box.innerHTML = `
          <h2 class="h2 ${fresh ? 'reveal' : ''}" style="margin:26px 0 12px">O que aconteceu com ${nm(C[id])}?</h2>
          ${(() => { const c = ponteCtx(curParams); return msgList(c.list('agradecer'), c.sug('agradecer')); })()}
          <button class="btn accent ${fresh ? 'reveal' : ''}" style="margin-top:16px;animation-delay:.45s" data-act="send">${I('send', 18)} Enviar ponte</button>`;
        if (fresh) setTimeout(() => scrollTo(box, 120), 200);
      },
      sel: (t) => { buzz(); cur.querySelectorAll('.msg').forEach((b) => b.classList.toggle('sel', b === t)); curParams.msg = t.dataset.m; },
      send: (t) => {
        buzz(15); t.disabled = true;
        const target = curParams.target, msg = curParams.msg;
        const f = document.createElement('div'); f.className = 'flyer'; app.appendChild(f); setTimeout(() => f.remove(), 1100);
        S.extra.push({ to: target, msg });
        if (curParams.mode === 'sorteio') S.bridgeToday = target;
        save();
        setTimeout(() => {
          const st = cur.querySelector('[data-stage]'), n = count();
          cur.scrollTo({ top: 0 });
          st.innerHTML = `<div class="col" style="gap:0">
              <span class="eyebrow center rise" style="--d:0">Ponte feita</span>
              <h1 class="title center rise" style="--d:1">A roda ficou mais forte.</h1>
              <div class="rodawrap rise" style="--d:2;max-width:300px;margin-top:14px">${A.roda({ links: links(), newLink: [D.me, target], mine: true })}
                <div class="rcenter"><b>${n}</b><span>pontes</span></div></div>
              <div class="card rise row" style="--d:3;margin-top:16px">${A.avatar(C[target], 44)}<span class="grow"><span style="font-family:var(--serif);font-size:18px">“${msg}”</span><br><span class="small">${nm(C[target])} recebe hoje às 17h.</span></span></div>
              <p class="small center rise" style="--d:4;margin-top:12px">+1 na missão da turma · faltam ${Math.max(0, D.missionGoal - n)}</p>
              <button class="btn rise" style="--d:5;margin-top:16px" data-act="home">Voltar para a roda</button>
            </div>`;
          setTimeout(() => burst(30, '34%'), 1300);
        }, 650);
      },
      home: () => { buzz(); stack = []; go('home', {}, 'back'); }
    }
  };

  // começos de bilhete: o da resposta (se for neutro) primeiro, depois os neutros da lição e os gerais
  function bilheteOpts(l, rec) {
    const out = [];
    const add = (t) => { if (!out.some((o) => o.t === t)) out.push({ t }); };
    if (rec && rec.m === 'sorteio') add(rec.t);
    l.pontes.sorteio.forEach(add); D.bridgeNeutral.forEach(add);
    return out.slice(0, 4);
  }
  const starters = () => { const l = D.lessons[0]; return bilheteOpts(l, null).map((o) => o.t); };

  Screens.colega = {
    html: () => {
      const head = `<div class="rise" style="--d:0"><span class="eyebrow">Do app para a sala</span><h1 class="title">Colega da semana</h1></div>`;
      if (S.colega == null) {
        return `${head}<div data-stage>
          <h2 class="h2 rise" style="--d:1;margin-top:18px">Quem você tirou esta semana?</h2>
          <p class="lead rise" style="--d:1;margin:10px 0 22px">O sorteio foi feito para a turma inteira de uma vez: cada um tirou um colega, e cada colega foi tirado por alguém. Ninguém fica sem bilhete.</p>
          <div class="slot rise" style="--d:2"><div class="slot-track" data-track><div class="slot-item"><span class="av" style="width:52px;height:52px;background:var(--surface);border-style:dashed">?</span><span class="muted">Quem será?</span></div></div></div>
          <button class="btn accent rise" style="--d:3;margin-top:14px" data-act="spin">${I('shuffle', 18)} Descobrir</button>
        </div>
        <div class="section rise" style="--d:4"><span class="eyebrow">Como funciona</span>
          <div class="card">${[['Segunda', 'O app revela seu colega da semana. É segredo.'], ['Durante a semana', 'Missões pequenas, ao vivo: cumprimentar, descobrir uma coisa, chamar para algo junto.'], ['No dia da roda', 'Você escreve o bilhete à mão e entrega. Você também recebe um.']].map(([d, t], i) => `<div class="listrow"><span class="av" style="width:32px;height:32px;background:var(--surface);font-weight:600">${i + 1}</span><span class="grow"><span class="h3">${d}</span><br><span class="small">${t}</span></span></div>`).join('')}</div></div>`;
      }
      const c = C[S.colega], ideia = S.ideia || starters()[0];
      return `${head}
        <div class="col" style="align-items:center;text-align:center;gap:0;margin-top:14px">
          <div class="rise" style="--d:0">${A.avatar(c, 88)}</div>
          <span class="eyebrow rise" style="--d:1;margin-top:16px">Você tirou</span>
          <h1 class="title rise" style="--d:1;margin-top:4px">${nm(c)}</h1>
        </div>
        <div class="card accent rise" style="--d:2;margin-top:16px"><span class="h3">É segredo até a roda de quinta.</span><p class="small" style="margin-top:4px;color:#7A3A26">Não mostre esta tela. A graça é ${nm(c)} descobrir no bilhete.</p></div>
        <div class="section rise" style="--d:3"><span class="eyebrow">Sua semana com ${nm(c)}</span>
          <div class="col" style="gap:10px">${MISSOES.map((m, i) => { const ok = S.missoes.includes(i), last = i === MISSOES.length - 1;
            return `<div class="card ${ok ? 'soft' : ''}"><div class="row" style="align-items:flex-start;gap:12px">
              <div class="grow"><span class="small">${m.d}</span><br><span class="h3">${fill(m.t, c)}</span><p class="small" style="margin-top:4px">${fill(m.s, c)}</p>
              ${last ? `<p class="small" style="margin-top:8px;color:var(--ink)">Seu começo: <b data-ideia>“${ideia}…”</b></p>` : ''}
              <p class="small" style="margin-top:6px;font-size:11.5px;letter-spacing:.04em">${m.c}</p></div>
              <button class="pillbtn" data-act="done" data-i="${i}" aria-pressed="${ok}">${I('check', 15)} ${ok ? 'Feito' : last ? 'Entreguei' : 'Fiz'}</button></div></div>`; }).join('')}</div>
        </div>
        <div class="section rise" style="--d:4"><span class="eyebrow">Começo do bilhete</span>
          <div class="col" style="gap:8px">${starters().map((t) => `<button class="msg ${t === ideia ? 'sel' : ''}" data-act="idea" data-m="${t}"><span class="tick">${I('check', 13, 2.4)}</span>${t}…</button>`).join('')}</div>
          <p class="small" style="margin-top:8px">O resto você escreve à mão, na roda. No app não existe texto livre.</p>
        </div>
        <p class="small center rise" style="--d:5;margin-top:22px">Missão é convite: se não der, tudo bem. Quem não abriu o app recebe o nome do colega na roda, e todo mundo escreve e recebe um bilhete.</p>
        <div class="section rise" style="--d:6"><span class="eyebrow">Suas semanas</span>
          <div class="card">${[[5, 'Semana 2'], [12, 'Semana 1']].map(([i, w]) => `<div class="listrow">${A.avatar(C[i], 36)}<span class="grow"><span class="h3">${nm(C[i])}</span><br><span class="small">${w} · bilhete entregue em mãos</span></span></div>`).join('')}</div></div>
        <button class="btn ghost rise" style="--d:7;margin-top:14px" data-act="again">Sortear de novo (só na demonstração)</button>`;
    },
    act: {
      spin: (t) => {
        buzz(12); t.disabled = true; t.textContent = 'Sorteando…';
        const target = pickTarget();
        const pool = C.filter((c, i) => i !== D.me && i !== target);
        const seq = []; for (let k = 0; k < 22; k++) seq.push(pool[(k * 7 + 3) % pool.length]); seq.push(C[target]);
        const tr = cur.querySelector('[data-track]');
        tr.style.transition = 'none'; tr.style.transform = 'translateY(0)';
        tr.innerHTML = seq.map((c) => `<div class="slot-item">${A.avatar(c, 52)}<span>${nm(c)}</span></div>`).join('');
        let ticks = 0; const tk = every(() => { if (++ticks < 14) buzz(4); }, 120);
        requestAnimationFrame(() => requestAnimationFrame(() => { tr.style.transition = ''; tr.style.transform = `translateY(-${(seq.length - 1) * 92}px)`; }));
        later(() => {
          clearInterval(tk); buzz(20);
          S.colega = target; S.missoes = []; save();
          setTimeout(() => burst(24, '30%'), 200);
          later(() => go('colega', {}, 'fade'), 1300);
        }, 2750);
      },
      done: (t) => {
        buzz(10); const i = +t.dataset.i, k = S.missoes.indexOf(i);
        if (k >= 0) S.missoes.splice(k, 1); else S.missoes.push(i);
        save();
        const on = S.missoes.includes(i), last = i === MISSOES.length - 1;
        t.setAttribute('aria-pressed', on); t.innerHTML = `${I('check', 15)} ${on ? 'Feito' : last ? 'Entreguei' : 'Fiz'}`;
        t.closest('.card').classList.toggle('soft', on);
        if (on) { t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.12)' }); toast(last ? 'Semana completa. A roda ficou mais forte.' : '+1 nas missões da turma'); }
      },
      idea: (t) => { buzz(); S.ideia = t.dataset.m; save(); cur.querySelectorAll('[data-act="idea"]').forEach((b) => b.classList.toggle('sel', b === t)); const b = cur.querySelector('[data-ideia]'); if (b) b.textContent = '“' + S.ideia + '…”'; },
      again: () => { buzz(); S.colega = null; S.missoes = []; save(); go('colega', {}, 'fade'); }
    }
  };

  Screens.pontes = {
    html: () => {
      const reacts = [['hug', 'Abraço'], ['hi5', 'Toca aqui'], ['star', 'Brilhou']];
      return `<div class="rise" style="--d:0"><span class="eyebrow">Gestos da turma</span><h1 class="title">Pontes</h1></div>
        <button class="card ${S.bridgeToday == null ? 'ink' : 'soft'} tap row rise" style="--d:1;margin-top:18px" data-go="ponte">
          <span class="grow"><span class="h3">${S.bridgeToday == null ? 'Fazer minha ponte do dia' : 'Ponte de hoje enviada'}</span><br><span class="small">${S.bridgeToday == null ? 'Sorteio da turma ou um agradecimento. Leva 30 segundos.' : 'Amanhã tem outra.'}</span></span><span class="chev">${I(S.bridgeToday == null ? 'arrow' : 'check', 16)}</span></button>
        <div class="section rise" style="--d:2"><span class="eyebrow">Você recebeu</span>
          <div class="col" style="gap:10px">${D.received.map((r, i) => {
            const c = C[r.from], cho = S.reactions[i];
            return `<div class="card">
              <div class="row" style="align-items:flex-start">${A.avatar(c, 40)}<div class="grow"><span class="h3">${nm(c)}</span> <span class="small">· ${r.when}</span><p style="font-family:var(--serif);font-size:19px;line-height:1.3;margin-top:4px">“${r.msg}”</p></div></div>
              <div class="reacts">${reacts.map(([ic, lb]) => `<button class="pillbtn" data-act="react" data-i="${i}" data-r="${ic}" aria-pressed="${cho === ic}">${I(ic, 16)} ${lb}</button>`).join('')}</div>
            </div>`;
          }).join('')}</div></div>
        ${S.extra.length ? `<div class="section rise" style="--d:4"><span class="eyebrow">Você mandou esta semana</span>
          <div class="card">${S.extra.map((x) => `<div class="listrow">${A.avatar(C[x.to], 36)}<span class="grow"><span class="h3">${nm(C[x.to])}</span><br><span class="small">“${x.msg}”</span></span></div>`).join('')}</div></div>` : ''}
        <p class="small center rise" style="--d:5;margin-top:24px">Só você vê as pontes que recebeu. Ninguém vê quantas cada colega recebeu.<br>No Roda não existe chat nem texto livre: só mensagens gentis prontas e reações.</p>`;
    },
    act: {
      react: (t) => {
        buzz(10); const i = t.dataset.i;
        S.reactions[i] = S.reactions[i] === t.dataset.r ? null : t.dataset.r; save();
        t.parentNode.querySelectorAll('.pillbtn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.r === S.reactions[i]));
        if (S.reactions[i]) { t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.12)' }); toast(nm(C[D.received[i].from]) + ' vai ver sua reação.'); }
      }
    }
  };

  Screens.ajuda = {
    html: () => `<div class="rise" style="--d:0"><span class="eyebrow">Um respiro</span><h1 class="title">Tá difícil? Você não está sozinho(a).</h1></div>
      <div class="rise" style="--d:1"><div class="breath"><div class="blob b2"></div><div class="blob"></div><span data-breath>inspira</span></div>
      <p class="small center">Respire no ritmo da forma. Sem pressa.</p></div>
      <div class="col rise" style="--d:2;gap:8px;margin-top:22px">
        <button class="btn" data-act="adult">${I('person', 18)} <span data-adult>${S.helpAsked ? 'Pedido enviado à orientadora' : 'Falar com um adulto da escola'}</span></button>
        <a class="card tap row" href="tel:188" style="padding:14px 16px"><span class="chev">${I('phone', 16)}</span><span class="grow"><span class="h3">CVV · 188</span><br><span class="small">Ligação grátis, 24 horas, sigilosa</span></span></a>
        <div class="grid2">
          <a class="card tap" href="tel:192" style="padding:14px 16px"><span class="h3">SAMU · 192</span><br><span class="small">Emergência médica</span></a>
          <a class="card tap" href="tel:190" style="padding:14px 16px"><span class="h3">Polícia · 190</span><br><span class="small">Perigo agora</span></a>
        </div>
      </div>
      <p class="small rise" style="--d:3;margin-top:22px;line-height:1.6"><b style="color:var(--ink)">O Roda não é terapia</b> e não faz diagnóstico. Aqui a turma treina habilidades. Quando dói de verdade, quem ajuda são pessoas, e pedir ajuda é coragem.</p>`,
    mount: (el) => {
      const node = el.querySelector('[data-breath]');
      const cycle = () => [['inspira', 0], ['segura', 4000], ['solta devagar', 5000]].forEach(([w, t]) => later(() => { node.textContent = w; }, t));
      cycle(); every(cycle, 10000);
    },
    act: {
      adult: () => {
        buzz();
        if (S.helpAsked) { toast('Seu pedido já chegou. A orientadora vai te procurar.'); return; }
        sheet(`<span class="eyebrow">Pedido de conversa</span><h2 class="h2" style="margin:6px 0 10px">Avisar a orientadora?</h2>
          <p class="body muted" style="margin-bottom:18px">A orientadora Patrícia recebe só um aviso: “a Luana quer conversar”. Ela não vê nada do que você fez no app.</p>
          <div class="col" style="gap:8px"><button class="btn accent" data-sheet="yes">Sim, quero conversar</button><button class="btn ghost" data-sheet="no">Agora não</button></div>`,
        (k) => {
          if (k !== 'yes') return;
          S.helpAsked = true; save();
          const b = cur.querySelector('[data-adult]'); if (b) b.textContent = 'Pedido enviado à orientadora';
          toast('Pronto. A Patrícia vai te procurar até amanhã. Se for urgente, fale agora com qualquer adulto da escola.', 4800);
        });
      }
    }
  };

  const extraLinks = [[0, 1], [7, 17], [10, 1], [17, 22], [5, 7], [13, 17], [20, 1], [11, 23], [2, 17], [14, 7], [21, 4], [3, 15], [9, 10], [16, 19]];
  Screens.celebrate = {
    html: () => `<div class="col" style="min-height:100%;justify-content:center;gap:0;text-align:center">
        <span class="eyebrow rise" style="--d:0">Sexta-feira, 16h</span>
        <h1 class="title-l rise" style="--d:1;margin-top:8px">A roda <em>fechou</em>.</h1>
        <div class="rodawrap" style="max-width:330px;margin-top:18px">${A.roda({ links: D.seedLinks.concat(extraLinks) })}
          <div class="rcenter"><b>48</b><span>pontes</span></div></div>
        <p class="lead rise" style="--d:3;margin-top:16px">O 8º B fez 48 pontes e todo mundo recebeu o mesmo número. Ninguém ficou de fora.</p>
        <button class="btn accent rise" style="--d:5;margin-top:22px" data-act="hug">${I('hug', 18)} Abraço da turma</button>
        <button class="btn ghost rise" style="--d:6;margin-top:8px" data-act="home">Voltar para a roda</button>
      </div>`,
    mount: () => { later(() => burst(40, '45%'), 900); },
    act: {
      hug: (t) => {
        buzz(30); t.disabled = true;
        const svg = cur.querySelector('.roda');
        svg.classList.add('is-hug');
        svg.querySelectorAll('.rav').forEach((g) => {
          const i = +g.style.getPropertyValue('--i'), a = (i / C.length) * Math.PI * 2 - Math.PI / 2;
          g.style.transform = `translate(${(-40 * Math.cos(a)).toFixed(1)}px, ${(-40 * Math.sin(a)).toFixed(1)}px)`;
        });
        const ctr = cur.querySelector('.rcenter'); ctr.style.opacity = '0';
        setTimeout(() => {
          ctr.innerHTML = `<svg width="54" height="50" viewBox="0 0 24 22" style="animation:dotIn .9s var(--spring) both" aria-hidden="true"><path d="M12 20s-7-4.2-9-8.6C1.6 8.2 3.6 5 7 5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 3.4 0 5.4 3.2 4 6.4-2 4.4-9 8.6-9 8.6z" fill="#D9482B"/></svg>`;
          ctr.style.opacity = '1'; burst(50, '40%'); buzz(40);
          t.innerHTML = 'Abraço dado';
        }, 1500);
      },
      home: () => { buzz(); stack = []; go('home', {}, 'back'); }
    }
  };

  /* ---------- escola ---------- */
  const turmas = ['6º A', '6º B', '7º A', '7º B', '8º A', '8º B', '9º A', '9º B'];
  function turmaData(k) {
    const seed = turmas.indexOf(k) + 3;
    const r = (n) => { const x = Math.sin(seed * 999 + n * 77) * 10000; return x - Math.floor(x); };
    let weeks = [0, 1, 2, 3, 4, 5, 6, 7].map((w) => Math.round(58 + r(w) * 30 + (w > 3 ? 4 : 0)));
    if (k === '8º B') weeks = [64, 71, 69, 77, 80, 78, 84, 81];
    return {
      part: weeks[7], cob: k === '8º B' ? 92 : Math.round(80 + r(11) * 18), miss: k === '8º B' ? 2 : 1 + Math.floor(r(12) * 3), weeks,
      alert: k === '8º B' ? ['Kauã Santos', 'Ryan Oliveira'] : r(13) > 0.5 ? ['Aluno(a) A', 'Aluno(a) B'] : ['Aluno(a) A'],
      conv: k === '8º B' ? (S.helpAsked ? 1 : 0) : (r(14) > 0.7 ? 1 : 0),
      trailsDone: k === '8º B' ? [22, 21, 23, 19, 17] : [0, 1, 2, 3, 4].map((i) => 15 + Math.floor(r(20 + i) * 9)),
      clima: k === '8º B' ? [[3.4, 3.8], [2.9, 3.3]] : [[3.1 + r(30) * .6, 3.3 + r(31) * .6], [2.7 + r(32) * .5, 2.9 + r(33) * .6]],
      climaN: k === '8º B' ? 21 : 16 + Math.floor(r(34) * 7),
      rub: k === '8º B' ? [[4, 9, 8, 3], [2, 7, 10, 5]] : [[3 + Math.floor(r(40) * 3), 8, 9, 4], [2, 6 + Math.floor(r(41) * 3), 10, 5]]
    };
  }
  Screens.orientador = {
    html: (p) => {
      const k = p.t || '8º B';
      return `<div class="topbar rise" style="--d:0"><div class="brand">${A.logo(26, 'still')} roda</div>${menuBtn}</div>
        <div class="rise" style="--d:1"><span class="eyebrow">Colégio Exemplo · Fundamental II</span><h1 class="title">Painel da orientação</h1></div>
        <div class="chips rise" style="--d:2;margin-top:16px" role="tablist">${turmas.map((t) => `<button class="chip ${t === k ? 'on' : ''}" data-act="turma" data-t="${t}" role="tab" aria-selected="${t === k}">${t}</button>`).join('')}</div>
        <div data-body>${orientBody(k, turmaData(k))}</div>`;
    },
    mount: (el) => { orientMount(el); const ch = el.querySelector('.chip.on'), box = el.querySelector('.chips'); if (ch && box) box.scrollLeft = ch.offsetLeft - box.offsetLeft - box.clientWidth / 2 + ch.offsetWidth / 2; },
    act: {
      turma: (t) => {
        buzz(); curParams.t = t.dataset.t;
        cur.querySelectorAll('.chip').forEach((c) => { const on = c === t; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); });
        const b = cur.querySelector('[data-body]');
        b.style.transition = 'opacity .2s'; b.style.opacity = '0';
        setTimeout(() => { b.innerHTML = orientBody(t.dataset.t, turmaData(t.dataset.t)); b.style.opacity = '1'; orientMount(cur); }, 200);
      },
      names: (t) => { buzz(); const n = cur.querySelector('[data-names]'); n.classList.toggle('on'); t.textContent = n.classList.contains('on') ? 'Esconder nomes' : 'Ver nomes'; },
      conv: (t) => { buzz(); const n = cur.querySelector('[data-conv]'); n.classList.toggle('on'); t.textContent = n.classList.contains('on') ? 'Esconder' : 'Ver quem pediu'; },
      export: () => { buzz(); toast('Na versão real, aqui sai o PDF do bimestre: participação, clima e observação, por competência da BNCC.', 4200); }
    }
  };
  const fmt1 = (x) => x.toFixed(1).replace('.', ',');
  const pct34 = (a) => Math.round(((a[2] + a[3]) / (a[0] + a[1] + a[2] + a[3])) * 100);
  function orientBody(k, d) {
    const max = Math.max.apply(null, d.weeks);
    return `<div class="grid2" style="margin-top:16px">
        <div class="card stat rise" style="--d:3"><b><span data-count="${d.part}">0</span>%</b><small>participaram nesta semana</small></div>
        <div class="card stat rise" style="--d:4"><b>4 a 5</b><small>pontes recebidas por cada aluno, sem exceção</small></div>
        <div class="card stat rise" style="--d:5"><b>${d.miss}/3</b><small>missões da turma concluídas</small></div>
        <div class="card stat rise ${d.conv ? 'accent' : ''}" style="--d:6"><b>${d.conv}</b><small>${d.conv ? 'pedido de conversa novo' : 'pedidos de conversa'}</small></div>
      </div>
      ${d.conv ? `<div class="card accent rise" style="--d:7;margin-top:10px">
        <div class="row between"><span class="h3">Pedido de conversa</span><span class="small">hoje</span></div>
        <p class="small" style="margin:6px 0 12px">Um(a) aluno(a) do ${k} tocou em “quero conversar com um adulto”. O motivo não aparece aqui: só que a pessoa quer falar.</p>
        <div class="names" data-conv><p class="h3" style="padding:0 0 12px">${k === '8º B' && S.helpAsked ? 'Luana Souza · 8º B' : 'Aluno(a) C · ' + k}</p></div>
        <button class="btn small" data-act="conv">Ver quem pediu</button></div>` : ''}
      <div class="section rise" style="--d:7"><span class="eyebrow">Participação semanal · % da turma</span>
        <div class="card"><div class="bars" role="img" aria-label="Participação nas últimas 8 semanas: ${d.weeks.join(', ')} por cento">${d.weeks.map((v, i) => `<div class="b ${i === 7 ? 'now' : ''}" style="--i:${i}"><span>${v}</span><i style="height:${Math.round((v / max) * 80)}%"></i><span>S${i + 1}</span></div>`).join('')}</div></div>
      </div>
      <div class="section rise" style="--d:8"><span class="eyebrow">Atenção</span>
        <div class="card">
          <div class="row" style="gap:8px">${I('eye', 18)}<span class="h3">Verificar conexão</span></div>
          <p class="small" style="margin:8px 0 12px"><b style="color:var(--ink)">${d.alert.length} aluno${d.alert.length > 1 ? 's' : ''}</b> do ${k} só ${d.alert.length > 1 ? 'receberam' : 'recebeu'} pontes do sorteio nos últimos 14 dias, nenhum agradecimento espontâneo. O sorteio garante que todos recebam o mesmo número; quem nunca é escolhido por um colega é o sinal que importa.</p>
          <div class="names" data-names>${d.alert.map((n) => `<p class="h3" style="padding:2px 0">${n}</p>`).join('')}<p class="small" style="padding:6px 0 12px">Só a orientação vê esses nomes. Não é diagnóstico: é um convite para olhar de perto.</p></div>
          <button class="btn small light" data-act="names">Ver nomes</button>
          <p class="small" style="margin-top:12px">Sugestão: uma atividade em duplas sorteadas nesta semana.</p>
        </div>
      </div>
      <div class="section rise" style="--d:9"><span class="eyebrow">Competências do bimestre · como medimos</span>
        <div class="card ink method">
          <p style="font-family:var(--serif);font-size:21px;line-height:1.3">Lição concluída não é competência desenvolvida.</p>
          <p class="small" style="margin-top:8px">Por isso o Roda mostra três camadas separadas e nunca transforma participação em nota.</p>
        </div>
        <div class="card layer">
          <div class="lhead"><span class="lnum">1</span><span class="grow"><span class="h3">Participação</span><br><span class="small">O que o app registra · prova que a turma praticou</span></span></div>
          ${D.trails.map((t, i) => `<div class="listrow"><span class="dot" style="background:${t.color};width:10px;height:10px"></span><span class="grow"><span class="h3">${t.casel}</span><br><span class="small">${t.bncc}</span></span><span class="frac"><b>${d.trailsDone[i]}</b> de ${C.length}<br><small>fizeram as lições</small></span></div>`).join('')}
        </div>
        <div class="card layer">
          <div class="lhead"><span class="lnum">2</span><span class="grow"><span class="h3">Clima percebido</span><br><span class="small">Pulso mensal anônimo · como a turma se sente</span></span></div>
          ${[['Sinto que pertenço à minha turma', d.clima[0]], ['Quando alguém fica de fora, alguém da turma faz algo', d.clima[1]]].map(([q, v]) => `<div class="pulse"><p class="body">“${q}”</p>
            <div class="scale" role="img" aria-label="Média ${fmt1(v[0])} no início do bimestre e ${fmt1(v[1])} agora, escala de 1 a 5"><i class="was" style="left:${((v[0] - 1) / 4 * 100).toFixed(1)}%"></i><i class="now" style="left:${((v[1] - 1) / 4 * 100).toFixed(1)}%"></i></div>
            <div class="row between small"><span>1 · discordo</span><span><span class="muted">${fmt1(v[0])}</span> → <b style="color:var(--ink)">${fmt1(v[1])}</b></span><span>5 · concordo</span></div></div>`).join('')}
          <p class="small note">${d.climaN} de ${C.length} responderam. Só a média da turma aparece, e só com 10 respostas ou mais.</p>
        </div>
        <div class="card layer">
          <div class="lhead"><span class="lnum">3</span><span class="grow"><span class="h3">Observação do professor-tutor</span><br><span class="small">Rubrica bimestral · o que mudou no comportamento</span></span></div>
          <p class="body" style="margin-top:4px">Consciência social: <b>${pct34(d.rub[1])}%</b> da turma nos níveis 3 ou 4 <span class="muted">(era ${pct34(d.rub[0])}%)</span></p>
          ${[['Início', d.rub[0]], ['Agora', d.rub[1]]].map(([lb, a]) => `<div class="stack"><span class="small">${lb}</span><div class="sbar">${a.map((v, j) => `<i class="l${j + 1}" style="flex:${v}"></i>`).join('')}</div></div>`).join('')}
          <div class="legend small">${['Ainda não observado', 'Com apoio', 'Com frequência', 'Por iniciativa própria'].map((t, j) => `<span><i class="l${j + 1}"></i>${j + 1} · ${t}</span>`).join('')}</div>
          <p class="small note">4 níveis descritos por comportamentos observáveis (ex.: “inclui colegas que estão sozinhos sem precisar ser lembrado”). Inspirada nas rubricas do CASEL. Cerca de 15 minutos por bimestre.</p>
        </div>
        <p class="small" style="margin-top:10px;padding:0 4px">Participação mostra se a turma praticou. Clima mostra como ela se sente. Só a observação se aproxima de competência, e mesmo assim é indicador, não prova.</p>
      </div>
      <div class="section rise" style="--d:10"><span class="eyebrow">Registro e evidência</span>
        <div class="card">
          <p class="body">Tudo o que a turma fez, organizado por competência da BNCC. Serve de evidência para o projeto pedagógico e para o plano antibullying da escola (Leis 13.185/2015 e 14.811/2024).</p>
          <button class="btn" style="margin-top:14px" data-act="export">${I('doc', 18)} Exportar registro do bimestre</button>
        </div>
      </div>
      <div class="card soft rise" style="--d:11;margin-top:12px">
        <div class="row" style="gap:8px">${I('shield', 18)}<span class="h3">O que a escola não vê</span></div>
        <p class="small" style="margin-top:6px">As escolhas de cada aluno nas lições, as mensagens trocadas e qualquer dado individual de emoção. O painel mostra padrões da turma.</p>
      </div>`;
  }
  function orientMount(el) { el.querySelectorAll('[data-body] [data-count]').forEach((n) => countUp(n, +n.dataset.count, 1200, 300)); }

  Screens.pais = {
    html: () => {
      const on = [1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1];
      return `<div class="topbar rise" style="--d:0"><div class="brand">${A.logo(26, 'still')} roda</div>${menuBtn}</div>
        <div class="rise" style="--d:1"><span class="eyebrow">Relatório de novembro · 8º B</span><h1 class="title">O mês da Luana na turma</h1></div>
        <div class="card rise" style="--d:2;margin-top:18px">
          <div class="row between"><span class="h3">Participação</span><span style="font-family:var(--serif);font-size:20px">17 de 20 dias</span></div>
          <div class="cal" style="margin-top:14px">${on.map((v, i) => `<i class="${v ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div>
          <p class="small" style="margin-top:12px">Cada ponto é um dia de aula. Cerca de 4 minutos por dia.</p>
        </div>
        <div class="grid2" style="margin-top:10px">
          <div class="card stat rise" style="--d:3"><b data-count="14">0</b><small>pontes enviadas para 11 colegas diferentes</small></div>
          <div class="card stat rise" style="--d:4"><b data-count="12">0</b><small>pontes recebidas da turma</small></div>
        </div>
        <div class="section rise" style="--d:5"><span class="eyebrow">O que a turma treinou</span>
          <div class="card">${D.trails.slice(0, 4).map((t) => `<div class="listrow"><span class="dot" style="background:${t.color};width:10px;height:10px"></span><span class="grow"><span class="h3">${t.name}</span><br><span class="small">${t.blurb}</span></span></div>`).join('')}</div>
        </div>
        <div class="card ink rise" style="--d:6;margin-top:12px">
          <span class="eyebrow">Para conversar no jantar</span>
          <p style="font-family:var(--serif);font-size:24px;line-height:1.25;margin:10px 0 12px">“Teve alguém que ficou de fora esta semana? O que dava para fazer?”</p>
          <p class="small">Escute mais do que fale. Não precisa resolver nada, só perguntar com curiosidade.</p>
        </div>
        <div class="card soft rise" style="--d:7;margin-top:12px">
          <div class="row" style="gap:8px">${I('shield', 18)}<span class="h3">Privacidade é regra</span></div>
          <p class="small" style="margin-top:6px">Você não vê as escolhas da Luana nas lições nem o conteúdo das pontes e dos bilhetes. É de propósito: adolescente só treina de verdade onde se sente seguro. Sem anúncios e sem venda de dados, conforme a LGPD.</p>
        </div>`;
    },
    mount: (el) => { el.querySelectorAll('[data-count]').forEach((n) => countUp(n, +n.dataset.count, 1200, 400)); }
  };

  /* ---------- início ---------- */
  go('splash', {}, 'fade');
  if (window.Capacitor) document.documentElement.classList.add('native');
  else if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && navigator.serviceWorker.controller) { reloaded = true; location.reload(); } });
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {}));
  }
})();
