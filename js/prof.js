/* Roda — página do professor (demonstração).
   Tudo é fictício (turmas, alunos, números) e fica salvo só neste navegador.
   Regras do sorteio de pontes: ver o documento "Portal do professor e sorteio de pontes". */
(function () {
  const D = window.RODA_DATA;
  const KEY = 'roda-prof-v1';
  const root = document.getElementById('prof');

  /* ---------- Turmas fictícias ---------- */
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const POOL = ['Bernardo', 'Clara', 'Felipe', 'Giovanna', 'Henrique', 'Isadora', 'Joaquim', 'Laura', 'Matheus', 'Nina', 'Otávio',
    'Rafaela', 'Samuel', 'Tainá', 'Vitor', 'Yasmin', 'Antônio', 'Cecília', 'Daniel', 'Elisa', 'Gabriel', 'Helena', 'Igor', 'Lara',
    'Murilo', 'Natália', 'Rodrigo', 'Sara', 'Vinícius', 'Melissa'];
  function makeClass(seed, size, nLinks, loners) {
    const r = rng(seed), names = POOL.slice().sort(() => r() - 0.5).slice(0, size);
    const links = [];
    while (links.length < nLinks) {
      const a = Math.floor(r() * size), b = Math.floor(r() * size);
      if (a === b || loners.includes(a) || loners.includes(b)) continue;
      if (links.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) continue;
      links.push([a, b]);
    }
    return { names, links };
  }
  const c8a = makeClass(7, 26, 30, [4, 17]);
  const c7c = makeClass(21, 22, 16, [2, 9, 15]);
  const CLASSES = [
    { id: '8B', name: '8º B', names: D.classmates.map((c) => c.name), links: D.seedLinks, when: 'Quinta, 10h10', slot: 'Aula de Português',
      done: 20, missions: 41, lesson: 0, deep: 4, cert: 17, weeks80: 2, votes: [6, 8, 4, 2], next: 3, goal: D.missionGoal },
    { id: '8A', name: '8º A', names: c8a.names, links: c8a.links, when: 'Quinta, 13h30', slot: 'Aula de Português',
      done: 14, missions: 29, lesson: 0, deep: 4, cert: 11, weeks80: 1, votes: [4, 6, 2, 2], next: 3, goal: 52 },
    { id: '7C', name: '7º C', names: c7c.names, links: c7c.links, when: 'Sexta, 7h30', slot: 'Tutoria',
      done: 4, missions: 6, lesson: 0, deep: 4, cert: 3, weeks80: 0, votes: [1, 2, 1, 0], next: 3, goal: 44 }
  ];
  const byId = (id) => CLASSES.find((c) => c.id === id);
  const THEME = 'Quem fica de fora';
  const THEMES = ['Quando a zoeira passa do ponto', 'Como pedir desculpa de verdade', 'Quem eu sou no grupo'];
  const STARTERS = ['Uma coisa que eu admiro em você é…', 'Lembro quando você…', 'Queria te dizer que…', 'Você deixa a turma melhor quando…'];
  const ORIENT = 'Carla Mendes, orientadora educacional · sala 12 · ramal 204';

  /* ---------- Estado ---------- */
  function fresh() {
    return { logged: false, absent: {}, blocked: { '8B': [[3, 5]] }, history: {}, pairs: {}, registros: [], close: {} };
  }
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Mapa de laços ---------- */
  function bond(t, a, b) { return t.links.filter(([x, y]) => (x === a && y === b) || (x === b && y === a)).length; }
  function degree(t, i) { const s = new Set(); t.links.forEach(([x, y]) => { if (x === i) s.add(y); if (y === i) s.add(x); }); return s.size; }
  const absentOf = (t) => S.absent[t.id] || [];
  const present = (t) => t.names.map((_, i) => i).filter((i) => !absentOf(t).includes(i));
  const isBlocked = (t, a, b) => (S.blocked[t.id] || []).some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const recentSet = (t) => new Set((S.history[t.id] || []).slice(-4).flat().map(([w, r]) => w + '>' + r));

  /* Sorteio: cada presente escreve 1 e recebe 1; começa por quem tem menos conexões;
     prefere laço zero; no empate, quem escreve é mais conectado; sem repetir 4 rodas; sem mão dupla. */
  /* Colega da semana: o sorteio de segunda cobre a turma inteira (inclusive quem vai faltar). */
  function seeded(seed) { let a = 0; for (const c of seed) a = (a * 31 + c.charCodeAt(0)) | 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  function suggest(t) {
    const P = t.names.map((_, i) => i);
    const R = seeded(t.id + ':' + (S.history[t.id] || []).length + ':' + JSON.stringify(S.blocked[t.id] || []));
    if (P.length < 2) return [];
    const recent = recentSet(t);
    let best = null;
    for (const strict of [true, false]) {
      for (let k = 0; k < 400; k++) {
        const order = P.slice().sort(() => R() - 0.5).sort((a, b) => degree(t, a) - degree(t, b));
        const used = new Set(), sendsTo = {}, pairs = [];
        let ok = true, novel = 0;
        for (const r of order) {
          const cands = P.filter((w) => w !== r && !used.has(w) && !isBlocked(t, w, r) &&
            (!strict || (!recent.has(w + '>' + r) && sendsTo[r] !== w)));
          if (!cands.length) { ok = false; break; }
          let pick = null, top = -Infinity;
          cands.forEach((w) => {
            const b = bond(t, w, r);
            const sc = (b === 0 ? 100 : -10 * b) + degree(t, w) + R() * 3;
            if (sc > top) { top = sc; pick = w; }
          });
          used.add(pick); sendsTo[pick] = r; pairs.push([pick, r]);
          if (bond(t, pick, r) === 0) novel++;
        }
        if (ok && (!best || novel > best.novel)) best = { pairs, novel };
      }
      if (best) break;
    }
    return best ? best.pairs.sort((a, b) => t.names[a[0]].localeCompare(t.names[b[0]])) : [];
  }
  // quem fez a lição já descobriu o colega no app (demo: subconjunto fixo do tamanho de t.done)
  const knows = (t, w) => ((w * 37 + 11) % t.names.length) < t.done;
  // refaz só os pares de quem ainda não viu no app
  function redoRest(t) {
    const P = pairsOf(t), rest = P.filter(([w]) => !knows(t, w));
    const W = rest.map(([w]) => w), R = rest.map(([, r]) => r);
    for (let k = 0; k < 300; k++) {
      const sh = R.slice().sort(() => Math.random() - 0.5);
      if (W.every((w, i) => w !== sh[i] && !isBlocked(t, w, sh[i]))) { let j = 0; P.forEach((p) => { if (!knows(t, p[0])) p[1] = sh[j++]; }); return P; }
    }
    return P;
  }
  function pairsOf(t) {
    if (!S.pairs[t.id]) { S.pairs[t.id] = suggest(t); save(); }
    return S.pairs[t.id];
  }
  const noSpont = (t) => t.names.filter((_, i) => degree(t, i) === 0).length;

  /* ---------- Navegação ---------- */
  function go(h) { location.hash = h; }
  window.addEventListener('hashchange', render);
  let projKey = null;

  function header() {
    return `<div class="top no-print">
      <div class="brand"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="4.5" r="1.8" fill="currentColor"/><circle cx="18.5" cy="15.8" r="1.8" fill="currentColor"/><circle cx="5.5" cy="15.8" r="1.8" fill="currentColor"/></svg>
        Roda <small>Professor</small></div>
      <div class="row"><span class="demo">Demonstração · dados fictícios</span>
        <button class="btn light small" data-act="logout">Sair</button></div>
    </div>`;
  }

  function render() {
    root.classList.add('anim');
    if (projKey) { document.removeEventListener('keydown', projKey); projKey = null; }
    const h = (location.hash || '#').slice(1).split('/');
    if (!S.logged) return login();
    const t = byId(h[1]);
    if (h[0] === 'preparar' && t) return preparar(t);
    if (h[0] === 'roda' && t) return roda(t, Math.min(7, Math.max(1, +h[2] || 1)));
    if (h[0] === 'fechar' && t) return fechar(t);
    if (h[0] === 'registros') return registros();
    return turmas();
  }

  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const a = el.dataset.act;
    if (a === 'login') { S.logged = true; save(); go('#turmas'); render(); }
    if (a === 'logout') { S.logged = false; save(); go('#'); render(); }
    if (a === 'reset') { localStorage.removeItem(KEY); S = fresh(); save(); S.logged = true; go('#turmas'); render(); }
  });

  /* ---------- 1. Entrar ---------- */
  function login() {
    root.innerHTML = `<div class="login"><div class="card">
      <span class="eyebrow">Roda · Professor</span>
      <h1 class="title">Bem-vinda de volta.</h1>
      <p class="small" style="margin-top:8px">Acesso criado pela escola. Nesta demonstração, qualquer senha entra.</p>
      <label class="field"><span>E-mail institucional</span><input type="email" value="renata.souza@colegio-demo.edu.br" autocomplete="off"></label>
      <label class="field"><span>Senha</span><input type="password" value="demonstracao"></label>
      <button class="btn full" style="margin-top:22px" data-act="login">Entrar</button>
      <p class="small" style="margin-top:16px">Professora Renata Souza · Língua Portuguesa e tutoria · Colégio Demonstração</p>
    </div></div>`;
  }

  /* ---------- 2. Minhas turmas ---------- */
  function turmas() {
    const cards = CLASSES.map((t) => {
      const n = t.names.length, pct = Math.round((t.done / n) * 100), ns = noSpont(t);
      const ready = t.done >= 5;
      return `<div class="card">
        <div class="row between"><h3>${t.name}</h3><span class="small">${n} alunos</span></div>
        <div style="margin-top:12px">
          <div class="kv"><span class="muted">Próxima roda</span><b>${t.when}</b></div>
          <div class="kv"><span class="muted">Onde</span><b>${t.slot}</b></div>
          <div class="kv" style="display:block"><div class="row between"><span class="muted">Lição âncora (fecha na véspera, 22h)</span><b>${t.done} de ${n} (${pct}%)</b></div>
            <div class="bar"><i style="width:${pct}%"></i></div>
            <p class="small" style="margin-top:6px">${ready ? 'O espelho da turma está pronto.' : 'Poucas respostas: o espelho fica escondido e a roda usa a votação ao vivo.'}</p></div>
          <div class="kv"><span class="muted">No caminho do certificado</span><b>${t.cert} de ${n}</b></div>
          <div class="kv"><span class="muted">Semanas com 80% (prêmio da turma)</span><b>${t.weeks80 + (t.done >= Math.ceil(n * 0.8) ? 1 : 0)} de 6</b></div>
          <div class="kv"><span class="muted">Sem ponte espontânea neste mês</span><b>${ns} ${ns === 1 ? 'aluno' : 'alunos'}</b></div>
        </div>
        <a class="btn full" style="margin-top:14px" href="#preparar/${t.id}">Preparar roda</a>
      </div>`;
    }).join('');
    root.innerHTML = `<div class="wrap">${header()}
      <span class="eyebrow">Minhas turmas</span>
      <h1 class="title">Boa semana, Renata.</h1>
      <p class="lead">Tema desta semana em todas as turmas: <em>${THEME}</em>. Cada roda leva 15 minutos.</p>
      <div class="grid section">${cards}</div>
      <div class="section">${glossary(true)}</div>
      <div class="section row between">
        <p class="small">Os nomes de quem está sem ponte espontânea ficam só com a orientação, nunca nesta tela.</p>
        <div class="row"><a class="link" href="#registros">Registros das rodas (${S.registros.length})</a>
          <button class="link" data-act="reset">Reiniciar demonstração</button></div>
      </div>
    </div>`;
  }

  /* ---------- 3. Preparar a roda ---------- */
  let selRow = null, prepMsg = '', tab = 'roteiro', tabFor = null, swapped = [];
  const still = () => root.classList.remove('anim');
  function preparar(t) {
    const P = pairsOf(t), names = t.names, abs = absentOf(t);
    const novel = P.filter(([w, r]) => bond(t, w, r) === 0).length;
    const named = P.filter(([w]) => !knows(t, w) && !abs.includes(w));
    const blank = P.filter(([w]) => knows(t, w) && !abs.includes(w)).length;
    const pend = P.filter(([w, r]) => abs.includes(w) || abs.includes(r)).length;
    const lesson = D.lessons[t.lesson];
    const blocked = S.blocked[t.id] || [];
    const opts = names.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('');
    if (tabFor !== t.id) { tab = 'roteiro'; tabFor = t.id; selRow = null; prepMsg = ''; }
    root.innerHTML = `<div class="wrap">${header()}
      <div class="no-print">
      <a class="link" href="#turmas">← Minhas turmas</a>
      <div class="row between" style="margin-top:14px;flex-wrap:wrap">
        <div><span class="eyebrow">Preparar roda · ${t.name} · ${t.when}</span><h1 class="title">${THEME}</h1></div>
        <a class="btn accent" href="#roda/${t.id}/1">Começar a roda</a>
      </div>
      <div class="tabs">${[['roteiro', '1 · Roteiro'], ['presenca', `2 · Presença (${names.length - abs.length})`], ['pares', `3 · Colegas da semana (${P.length})`]].map(([k, l]) => `<button class="tabbtn ${tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}
        <span class="tabnext">depois: 4 · Roda → 5 · Fechar</span></div>

      ${tab === 'roteiro' ? `<div class="cols2 section">
        <div class="card">
          <span class="eyebrow">Roteiro · 15 min no total</span>
          <ol class="script">
            <li><b>Abertura (1 min).</b> Lembre a lição feita em casa e mostre a roda. A tela não mostra números: quem ficou sem laço não aparece.</li>
            <li><b>Espelho (3 min).</b> Projete o resultado da lição âncora, “${esc(lesson.title)}” (feita de segunda até a véspera). Pergunte por que tanta gente escolheu cada opção.</li>
            <li><b>Votação ao vivo (2 min).</b> Conte as mãos e só depois revele o resultado de casa ao lado.</li>
            <li><b>Conversa (3 min).</b> Comece pela diferença entre casa e sala. Deixe a turma falar mais que você.</li>
            <li><b>Bilhete (4 min).</b> Cada um escreve para o colega da semana. Quem não viu no app recebe o cartão com o nome. Circule pela sala enquanto escrevem.</li>
            <li><b>Entrega em mãos (1 min).</b> Cada um entrega o bilhete ao seu colega. É a hora da revelação. Bilhete inadequado fica com você.</li>
            <li><b>Semana que vem (1 min).</b> Meta da lição batida? A turma vota o tema. Segunda, o app revela o novo colega.</li>
          </ol>
          <p class="small" style="margin-top:12px"><b>Habilidade BNCC:</b> EF69LP15, discussão oral respeitando turnos de fala. <b>Tema transversal:</b> prevenção de violência e bullying (LDB, arts. 12 e 26).</p>
        </div>
        <div>
          <div class="card soft">
            <span class="eyebrow">Não faça</span>
            <ul class="plain"><li>Perguntar quem escolheu cada opção.</li><li>Dar sermão ou dizer qual era a resposta certa.</li><li>Citar casos reais da turma pelo nome.</li></ul>
          </div>
          <div class="card accent" style="margin-top:14px">
            <span class="eyebrow">Se alguém contar algo grave</span>
            <p class="small" style="margin-top:6px;color:var(--ink)">Agradeça, não aprofunde na frente da turma, e encaminhe hoje mesmo à orientação: ${ORIENT}.</p>
          </div>
          <div class="card" style="margin-top:14px">
            <div class="row between"><span class="eyebrow">Mapa real da turma</span><span class="small">só você vê · não projete</span></div>
            <div style="max-width:320px;margin:10px auto 0">${realMap(t)}</div>
            <p class="small" style="margin:6px 0 4px"><b style="color:var(--ink)">Como ler:</b> cada círculo é um aluno (iniciais; passe o mouse para ver o nome). Cada linha liga dois alunos que já trocaram ponte. <span style="color:var(--accent);font-weight:600">Em vermelho</span>, quem não tem nenhum laço.</p>
            <div class="kv"><span class="muted">Pontes trocadas no app</span><b>${t.links.length}, entre ${(() => { const u = new Set(); t.links.forEach(([a, b]) => u.add(Math.min(a, b) + '-' + Math.max(a, b))); return u.size; })()} pares</b></div>
            <div class="kv"><span class="muted">Alunos sem nenhum laço</span><b>${t.names.filter((_, i) => degree(t, i) === 0).length}</b></div>
            <p class="small" style="margin-top:6px">O sorteio do colega da semana já prioriza quem tem menos laços.</p>
          </div>
          <div style="margin-top:14px">${glossary(false)}</div>
          <button class="btn full" style="margin-top:14px" data-tab="presenca">Próximo: presença</button>
        </div>
      </div>` : ''}

      ${tab === 'presenca' ? `<div class="card section">
        <div class="row between"><span class="eyebrow">Presença · ${names.length - abs.length} de ${names.length}</span><span class="small">Toque no nome de quem faltou. O colega da semana não muda: o bilhete fica para a próxima aula.</span></div>
        <div class="chips big">${names.map((n, i) => `<span class="chip ${abs.includes(i) ? 'off' : ''}" style="--i:${i}" data-abs="${i}">${esc(n)}</span>`).join('')}</div>
        <div class="row" style="margin-top:18px;justify-content:flex-end"><button class="btn" data-tab="pares">Próximo: colegas da semana</button></div>
      </div>` : ''}

      ${tab === 'pares' ? `<div class="pairs-layout section">
        <div class="card">
          <div class="row between" style="flex-wrap:wrap"><div><span class="eyebrow">Colegas da semana · sorteados na segunda</span>
            <p class="small" style="margin-top:4px">Quem escreve → quem recebe. Só dá para trocar pares de quem ainda não viu no app.</p></div>
            <button class="btn light small" data-p="redo">Sortear de novo os que não viram</button></div>
          ${prepMsg ? `<p class="small" style="margin-top:8px;color:var(--accent)">${prepMsg}</p>` : ''}
          <div class="pairgrid">${P.map(([w, r], k) => `<button class="pair ${selRow === k ? 'sel' : ''} ${swapped.includes(k) ? 'swapped' : ''} ${knows(t, w) ? 'knows' : ''} ${abs.includes(w) || abs.includes(r) ? 'off' : ''}" style="--i:${k}" data-row="${k}" title="${abs.includes(w) ? 'quem escreve faltou: bilhete na próxima aula' : abs.includes(r) ? 'quem recebe faltou: entregar na próxima aula' : knows(t, w) ? 'já sabe pelo app' : 'descobre na roda'}">
            <span class="pw">${knows(t, w) ? '<i class="kn"></i>' : ''}${esc(names[w])}</span><span class="pa">→</span><span class="pr">${esc(names[r])}</span>${bond(t, w, r) === 0 ? '<i class="dot" title="laço novo"></i>' : ''}</button>`).join('')}</div>
          <p class="small" style="margin-top:12px"><i class="dot" style="position:static;display:inline-block;margin-right:6px"></i>laço novo: os dois ainda não tinham trocado nenhuma ponte. <i class="kn" style="margin-left:12px"></i>já descobriu no app. Esmaecido: alguém do par faltou.</p>
        </div>
        <div>
          <div class="card ink">
            <span class="eyebrow">Resumo</span>
            <div class="stat"><b>${novel}</b><span>de ${P.length} pares são laços novos</span></div>
            <div class="stat"><b>${P.filter(([w]) => knows(t, w)).length}</b><span>já sabem pelo app; ${P.filter(([w]) => !knows(t, w)).length} recebem o nome no cartão</span></div>
            <div class="stat"><b>${t.missions}</b><span>missões presenciais feitas na semana</span></div>
            <div class="stat"><b>${names.length - abs.length}</b><span>presentes, ${abs.length} ${abs.length === 1 ? 'falta' : 'faltas'}</span></div>
            <button class="btn accent full" style="margin-top:14px" data-p="print">Imprimir ${named.length} ${named.length === 1 ? 'cartão' : 'cartões'} com nome</button>
            <p class="small" style="margin-top:10px">Só para quem descobre o colega na roda. Os outros ${blank} presentes escrevem em qualquer papel ou num cartão em branco (impresso junto). ${abs.length ? `${pend} ${pend === 1 ? 'bilhete fica' : 'bilhetes ficam'} para a próxima aula por causa das faltas.` : ''} A lista de pares nunca é projetada.</p>
          </div>
          <div class="card soft" style="margin-top:14px">
            <span class="eyebrow">Não parear (confidencial)</span>
            <p class="small" style="margin-top:6px">Para conflitos em andamento. Só você e a orientação veem.</p>
            ${blocked.map(([a, b], k) => `<div class="kv"><span>${esc(names[a])} e ${esc(names[b])}</span><button class="link" data-unblock="${k}">remover</button></div>`).join('') || '<p class="small" style="margin-top:8px">Nenhum par bloqueado.</p>'}
            <div class="blockrow">
              <select id="bA">${opts}</select><select id="bB">${opts}</select>
              <button class="btn light small" data-p="block">Bloquear</button>
            </div>
          </div>
        </div>
      </div>` : ''}
      </div>
      <div class="print-only"><div class="cards">${named.concat(Array.from({ length: blank }, () => [null, null])).map(([w, r], k) => w === null ? `<div class="pcard">
        <div><div class="from">Colega da semana · ${t.name} · ${THEME}</div><div class="to">Para ____________________</div></div>
        <div class="start">${STARTERS[k % STARTERS.length]}</div>
        <div class="lines"></div><div class="lines"></div>
        <div class="from">De: ____________________ (assine)</div></div>` : `<div class="pcard">
        <div><div class="from">Colega da semana · ${t.name} · ${THEME}</div><div class="to">Para ${esc(names[r])}</div></div>
        <div class="start">${STARTERS[k % STARTERS.length]}</div>
        <div class="lines"></div><div class="lines"></div>
        <div class="from">De: ${esc(names[w])} (assine)</div></div>`).join('')}</div></div>
    </div>`;

    root.querySelectorAll('[data-tab]').forEach((el) => el.onclick = () => { tab = el.dataset.tab; selRow = null; root.classList.add('anim'); preparar(t); window.scrollTo(0, 0); });
    root.querySelectorAll('[data-abs]').forEach((el) => el.onclick = () => {
      still(); const i = +el.dataset.abs, a = absentOf(t);
      S.absent[t.id] = a.includes(i) ? a.filter((x) => x !== i) : a.concat(i);
      delete S.close[t.id];
      selRow = null; prepMsg = ''; save(); preparar(t);
    });
    root.querySelectorAll('[data-row]').forEach((el) => el.onclick = () => {
      still(); swapped = []; const k = +el.dataset.row;
      if (selRow === null) { selRow = k; prepMsg = ''; return preparar(t); }
      if (selRow === k) { selRow = null; return preparar(t); }
      const p = P[selRow], q = P[k];
      if (knows(t, p[0]) || knows(t, q[0])) { prepMsg = 'Quem já descobriu no app mantém o colega. Troque só pares de quem descobre na roda.'; selRow = null; return preparar(t); }
      if (p[0] === q[1] || q[0] === p[1]) { prepMsg = 'Essa troca faria alguém escrever para si mesmo.'; selRow = null; return preparar(t); }
      const tmp = p[1]; p[1] = q[1]; q[1] = tmp;
      swapped = [selRow, k]; selRow = null; prepMsg = 'Troca feita.'; save(); preparar(t); swapped = [];
    });
    root.querySelectorAll('[data-unblock]').forEach((el) => el.onclick = () => {
      still(); S.blocked[t.id].splice(+el.dataset.unblock, 1); S.pairs[t.id] = suggest(t); save(); preparar(t);
    });
    root.querySelectorAll('[data-p]').forEach((el) => el.onclick = () => {
      const a = el.dataset.p;
      if (a !== 'redo') still(); else root.classList.add('anim');
      if (a === 'redo') { S.pairs[t.id] = redoRest(t); selRow = null; prepMsg = 'Refeitos só os pares de quem não viu no app.'; save(); preparar(t); }
      if (a === 'print') window.print();
      if (a === 'block') {
        const x = +document.getElementById('bA').value, y = +document.getElementById('bB').value;
        if (x === y) return;
        S.blocked[t.id] = (S.blocked[t.id] || []).concat([[x, y]]);
        S.pairs[t.id] = suggest(t); prepMsg = 'Par bloqueado. Na demonstração, a turma foi sorteada de novo; no uso real, o bloqueio entra antes do sorteio de segunda.'; save(); preparar(t);
      }
    });
  }

  /* ---------- 4. Modo roda (projeção) ---------- */
  const GLOSS = [
    ['Ponte', 'Mensagem gentil pronta que o aluno manda no app para um colega sorteado, uma por dia. Não existe texto livre.'],
    ['Laço', 'Dois alunos que já trocaram pelo menos uma ponte. Aluno sem laço é quem ninguém procurou ainda.'],
    ['Colega da semana', 'Colega sorteado na segunda, em segredo, para cada aluno. O sorteio prioriza pares sem laço. Na roda, cada um entrega um bilhete em mãos para o seu.'],
    ['Missão', 'Ação presencial pequena com o colega da semana, como cumprimentar pelo nome ou descobrir um gosto. O aluno só marca “feito”.'],
    ['Lição âncora', 'A lição de segunda. É a que vai para o espelho da roda; fecha na véspera, às 22h.'],
    ['Espelho', 'O total de respostas da turma na lição âncora, sem nomes. Só aparece com 5 respostas ou mais.'],
    ['Certificado', 'Para todo aluno que fizer 6 das 8 lições âncora e entregar 6 bilhetes. Sem vagas, sem ranking. Entregue na última roda.'],
    ['Prêmio da turma', 'Se 80% da turma fizer a lição em 6 das 8 semanas, a turma ganha uma roda especial.']
  ];
  const glossary = (open) => `<details class="card soft gloss" ${open ? 'open' : ''}><summary><span class="eyebrow">Glossário</span> <span class="small">o que cada termo quer dizer</span></summary>
    <dl>${GLOSS.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>`;
  function realMap(t) {
    const n = t.names.length, cx = 200, cy = 200, R = 160;
    const pos = t.names.map((_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    const uniq = []; t.links.forEach(([a, b]) => { if (!uniq.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) uniq.push([a, b]); });
    const ini = (s) => s.split(' ').map((w) => w[0]).join('').slice(0, 2);
    return `<svg viewBox="0 0 400 400" style="width:100%;display:block" role="img" aria-label="Mapa de laços da turma">
      <g stroke="#1F1E1C" stroke-width="1.1" opacity=".45">${uniq.map(([a, b]) => `<line x1="${pos[a][0].toFixed(1)}" y1="${pos[a][1].toFixed(1)}" x2="${pos[b][0].toFixed(1)}" y2="${pos[b][1].toFixed(1)}"/>`).join('')}</g>
      ${pos.map(([x, y], i) => { const z = degree(t, i) === 0; return `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${z ? '#FBE3DA' : '#FBF9F5'}" stroke="${z ? '#D9482B' : '#1F1E1C'}" stroke-width="${z ? 2 : 1.2}"/><text x="${x.toFixed(1)}" y="${(y + 3.6).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" font-family="Inter,sans-serif" fill="#1F1E1C">${esc(ini(t.names[i]))}<title>${esc(t.names[i])}: ${degree(t, i)} ${degree(t, i) === 1 ? 'laço' : 'laços'}</title></text></g>`; }).join('')}</svg>`;
  }
  function rodaSvg(t, symbolic) {
    const n = t.names.length, cx = 220, cy = 220, R = 180;
    if (symbolic) { /* para projetar: todo mundo ligado igual, sem dado real */
      const st = Math.max(2, Math.round(n / 3)), L = [];
      for (let i = 0; i < n; i++) L.push([i, (i + 1) % n]);
      for (let i = 0; i < n; i++) L.push([i, (i + st) % n]);
      t = Object.assign({}, t, { links: L });
    }
    const pos = t.names.map((_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    const lines = t.links.map(([a, b], k) => { const p = pos[a], q = pos[b], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      return `<path class="rl${symbolic ? ' sym' : ''}" style="--k:${k}" pathLength="1" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}Q${(symbolic ? mx : cx + (mx - cx) * .3).toFixed(1)} ${(symbolic ? my : cy + (my - cy) * .3).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}"/>`; }).join('');
    const dots = pos.map(([x, y], i) => `<g class="rav" style="--i:${i}"><g class="bob"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#FBF9F5" stroke="#1F1E1C" stroke-width="1.2"/></g></g>`).join('');
    return `<svg class="rodasvg" viewBox="0 0 440 440" role="img" aria-label="A roda da turma, sem nomes">
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#D8D0C2"/><g fill="none" stroke="#1F1E1C" stroke-width="1" opacity=".55">${lines}</g>${dots}</svg>`;
  }
  const votes = {}, revealed = {};
  function roda(t, k) {
    const lesson = D.lessons[t.lesson], nxt = D.lessons[t.next], n = t.names.length;
    const L = 'ABCD';
    const total = t.votes.reduce((a, b) => a + b, 0);
    const mx = Math.max(...t.votes);
    const vv = votes[t.id] || (votes[t.id] = [0, 0, 0, 0]);
    const screens = {
      1: `<div class="split"><div><span class="eyebrow">Roda da semana · ${t.name} · 1 min</span><h1>Missão: <em>ninguém sozinho</em>.</h1>
            <div class="flow three">
              <div style="--i:0"><span class="eyebrow">No app</span><b>${esc(lesson.title)}</b><span>cada um escolheu sozinho, sem ninguém ver</span></div>
              <div style="--i:1"><span class="eyebrow">Na semana</span><b>${t.missions} missões</b><span>feitas ao vivo com o colega da semana</span></div>
              <div style="--i:2"><span class="eyebrow">Hoje, aqui</span><b>A revelação</b><span>cada um entrega um bilhete e descobre quem o tirou</span></div>
            </div></div>
          <div>${rodaSvg(t, true)}</div></div>`,
      2: total >= 5 ? `<span class="eyebrow">Espelho · 3 min · lição âncora · ${total} de ${n} responderam · sem nomes</span><h1>${esc(lesson.title)}</h1>
            <p class="big">${esc(lesson.setup)}</p>
            <div class="pbar">${lesson.options.map((o, i) => { const p = Math.round(t.votes[i] / total * 100);
              return `<span class="lab"><b>${L[i]}.</b> ${esc(o.t)}</span><span class="val">${p}%</span><div class="track"><i class="${t.votes[i] === mx ? 'hi' : ''}" style="width:${p}%"></i></div>`; }).join('')}</div>`
        : `<span class="eyebrow">Espelho da turma</span><h1>Poucas respostas esta semana.</h1>
            <p class="big">Só ${total} de ${n} fizeram a lição. Para proteger quem respondeu, o resultado não aparece com menos de 5 respostas. Vamos votar ao vivo.</p>`,
      4: `<span class="eyebrow">Conversa · 3 min · um de cada vez · puxe também a lição de quarta: ${esc(D.lessons[t.deep].title)}</span><h1>O que vocês acham?</h1>
            <ol class="qlist"><li style="--i:0">${total >= 5 ? 'A resposta mudou de casa para a sala? Por quê?' : 'Por que é difícil escolher na frente de todo mundo?'}</li><li style="--i:1">Como foi se aproximar do seu colega da semana? Sem dizer quem é.</li><li style="--i:2">O que alguém de fora sente quando o grupo fica em silêncio?</li></ol>`,
      3: (() => { const live = vv.reduce((a, b) => a + b, 0), can = total >= 5, cmp = can && revealed[t.id] && live > 0;
        return `<span class="eyebrow">Votação ao vivo · 2 min · mão levantada</span><h1>E você, o que faria?</h1>
            <p class="big">${cmp ? 'Em casa ninguém via a resposta de ninguém. Aqui, todo mundo vê. Mudou alguma coisa?' : 'Levante a mão na opção que mais parece com você. A professora conta.'}</p>
            <div class="vote ${cmp ? 'cmpon' : ''}">${total >= 5 ? '<span></span><span></span><span class="ctl hd">na sala</span><span class="cmp hd">em casa</span>' : ''}${lesson.options.map((o, i) => `<span class="letter">${L[i]}</span><span class="opt">${esc(o.t)}</span>
              <span class="ctl"><button data-v="${i}" data-d="-1" aria-label="menos">−</button><b>${vv[i]}</b><button data-v="${i}" data-d="1" aria-label="mais">+</button></span>${total >= 5 ? `<span class="cmp">${cmp ? Math.round(t.votes[i] / total * 100) + '%' : '·'}${cmp ? `<small>na sala ${Math.round(vv[i] / live * 100)}%</small>` : ''}</span>` : ''}`).join('')}</div>
            ${can && !cmp ? `<div class="row" style="margin-top:2.4vh;gap:14px"><button class="btn small" data-reveal ${live ? '' : 'disabled'}>Mostrar resultado de casa</button><span class="small">${live ? 'Terminou de contar? Revele para comparar.' : 'Conte todas as mãos primeiro.'}</span></div>` : ''}`; })(),
      5: `<span class="eyebrow">Bilhete · 4 min</span><h1>Para o seu colega da semana.</h1>
            <p class="big">Quem descobriu no app já sabe para quem. Quem não abriu recebe o nome no cartão agora. Use o que você descobriu na semana, assine e dobre.</p>
            <div class="starters">${STARTERS.map((s, i) => `<div style="--i:${i}">${s}</div>`).join('')}</div>`,
      6: `<span class="eyebrow">Entrega em mãos · 1 min</span><h1>Hora da <em>revelação</em>.</h1>
            <p class="big">Levante, procure o seu colega da semana e entregue o bilhete em mãos. Quem recebe descobre agora quem o tirou.</p>
            <div class="starters"><div style="--i:0">Olhe nos olhos.</div><div style="--i:1">Diga só: “é seu”.</div><div style="--i:2">Leia depois, se quiser.</div><div style="--i:3">Todo mundo recebe um.</div></div>`,
      7: (() => { const met = t.done >= Math.ceil(n * 0.8);
        return `<span class="eyebrow">Semana que vem · 1 min</span>${met ? `<h1>Meta batida: <em>vocês escolhem</em>.</h1>
            <p class="big">Mais de 80% da turma fez a lição. Qual tema vocês querem na próxima roda? Mão levantada.</p>
            <div class="starters">${THEMES.map((x, i) => `<div style="--i:${i}">${x}</div>`).join('')}</div>`
          : `<h1>${esc(nxt.title)}</h1><p class="big">A meta é 80% da turma na lição: aí vocês escolhem o tema da próxima roda.</p>`}
            <p class="big">Prêmio da turma: ${t.weeks80 + (met ? 1 : 0)} de 6 semanas com 80%. Chegando a 6, a turma ganha uma roda especial. Segunda, o app revela o novo colega da semana. Até lá: uma ponte por dia e uma lição de ${nxt.min} minutos.</p>`; })()
    };
    root.innerHTML = `<div class="proj">
      <div class="proj-main"><div class="proj-inner">${screens[k]}</div></div>
      <div class="proj-bar">
        <a class="btn light small" href="#preparar/${t.id}">Sair</a>
        <div class="dots">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div>
        <div class="row">
          ${k > 1 ? `<a class="btn light small" href="#roda/${t.id}/${k - 1}">Anterior</a>` : ''}
          ${k < 7 ? `<a class="btn small" href="#roda/${t.id}/${k + 1}">Próxima</a>` : `<a class="btn accent small" href="#fechar/${t.id}">Fechar a roda</a>`}
        </div>
      </div></div>`;
    root.querySelectorAll('[data-v]').forEach((el) => el.onclick = () => {
      const i = +el.dataset.v; vv[i] = Math.max(0, vv[i] + +el.dataset.d); still(); roda(t, k);
    });
    const rv = root.querySelector('[data-reveal]');
    if (rv) rv.onclick = () => { revealed[t.id] = true; still(); roda(t, k); };
    projKey = (e) => {
      if (e.key === 'ArrowRight' && k < 7) go(`#roda/${t.id}/${k + 1}`);
      if (e.key === 'ArrowLeft' && k > 1) go(`#roda/${t.id}/${k - 1}`);
      if (e.key === 'Escape') go(`#preparar/${t.id}`);
    };
    document.addEventListener('keydown', projKey);
  }

  /* ---------- 5. Fechar a roda ---------- */
  function fechar(t) {
    const P = pairsOf(t);
    const c = S.close[t.id] || (S.close[t.id] = { happened: 'sim', delivered: P.filter(([w, r]) => !absentOf(t).includes(w) && !absentOf(t).includes(r)).length, held: 0, sensitive: 'nao', forwarded: false });
    const seg = (key, vals) => `<div class="seg">${vals.map(([v, l]) => `<button class="${c[key] === v ? 'on' : ''}" data-seg="${key}" data-val="${v}">${l}</button>`).join('')}</div>`;
    const canSave = !(c.sensitive === 'sim' && !c.forwarded);
    root.innerHTML = `<div class="wrap">${header()}
      <a class="link" href="#roda/${t.id}/7">← Voltar à roda</a>
      <span class="eyebrow" style="margin-top:14px">Fechar roda · ${t.name}</span><h1 class="title">Leva 1 minuto.</h1>
      <p class="lead">Sem campo de texto: o conteúdo dos bilhetes e o que foi dito na roda nunca entram no sistema.</p>
      <div class="card section" style="max-width:640px">
        <div class="check"><div class="grow"><b>A roda aconteceu?</b><br>${seg('happened', [['sim', 'Sim'], ['parcial', 'Parcialmente'], ['nao', 'Não']])}</div></div>
        <div class="check"><div class="grow"><b>Bilhetes entregues</b><br><span class="small">${P.length} pares; ${P.filter(([w, r]) => absentOf(t).includes(w) || absentOf(t).includes(r)).length} adiados por falta</span><div class="num"><button data-n="delivered" data-d="-1">−</button><b>${c.delivered}</b><button data-n="delivered" data-d="1">+</button></div></div>
          <div class="grow"><b>Retidos por conteúdo inadequado</b><div class="num"><button data-n="held" data-d="-1">−</button><b>${c.held}</b><button data-n="held" data-d="1">+</button></div>
          ${c.held ? '<p class="small" style="margin-top:6px">Converse depois, em particular, com quem escreveu.</p>' : ''}</div></div>
        <div class="check"><div class="grow"><b>Houve revelação sensível?</b><br>${seg('sensitive', [['nao', 'Não'], ['sim', 'Sim']])}
          ${c.sensitive === 'sim' ? `<div class="card accent" style="margin-top:12px"><p class="small" style="color:var(--ink)">Encaminhe hoje: ${ORIENT}. Não registre detalhes aqui.</p>
            <label class="row" style="margin-top:10px;font-size:14px;font-weight:600"><input type="checkbox" id="fw" ${c.forwarded ? 'checked' : ''}> Encaminhado à orientação</label></div>` : ''}</div></div>
        <button class="btn full" style="margin-top:16px" data-save ${canSave ? '' : 'disabled'}>Gerar registro da roda</button>
      </div>
    </div>`;
    root.querySelectorAll('[data-seg]').forEach((el) => el.onclick = () => { c[el.dataset.seg] = el.dataset.val; save(); still(); fechar(t); });
    root.querySelectorAll('[data-n]').forEach((el) => el.onclick = () => { const k = el.dataset.n; c[k] = Math.max(0, c[k] + +el.dataset.d); save(); still(); fechar(t); });
    const fw = document.getElementById('fw');
    if (fw) fw.onchange = () => { c.forwarded = fw.checked; save(); still(); fechar(t); };
    root.querySelector('[data-save]').onclick = () => {
      const d = new Date();
      S.registros.unshift({ turma: t.name, data: d.toLocaleDateString('pt-BR'), tema: THEME, presentes: present(t).length, total: t.names.length,
        licao: `${t.done} de ${t.names.length}`, aconteceu: c.happened, entregues: c.delivered, retidos: c.held,
        encaminhamento: c.sensitive === 'sim' ? 'sim, à orientação' : 'não houve', novos: P.filter(([w, r]) => bond(t, w, r) === 0).length, missoes: t.missions });
      S.history[t.id] = (S.history[t.id] || []).concat([P.map((p) => p.slice())]).slice(-4);
      delete S.close[t.id]; save(); go('#registros');
    };
  }

  /* ---------- Registros ---------- */
  function registros() {
    const lab = { sim: 'sim', parcial: 'parcialmente', nao: 'não' };
    root.innerHTML = `<div class="wrap">${header()}
      <a class="link" href="#turmas">← Minhas turmas</a>
      <span class="eyebrow" style="margin-top:14px">Registros das rodas</span><h1 class="title">O que a turma fez, sem expor ninguém.</h1>
      <p class="lead">Exportável para a coordenação como evidência das ações de prevenção de violência e bullying (LDB, arts. 12 e 26; Lei 13.185/2015) e do trabalho com a habilidade EF69LP15.</p>
      <div class="card section">
        <span class="eyebrow">Casa e sala: quem faz o quê</span>
        <div class="map">
          <div></div><b>No app (em casa)</b><b>Na roda (em sala)</b>
          <span class="muted">Quem conduz</span><span>O próprio aluno, 3 a 5 min por dia</span><span>Professor de Português ou tutor, 15 min por semana</span>
          <span class="muted">O que acontece</span><span>Lição com cena e escolha; ponte digital diária com mensagem pronta; revelação do colega da semana e missões presenciais</span><span>Espelho da lição, conversa, votação, bilhete ao colega da semana entregue em mãos</span>
          <span class="muted">O que vai da casa para a sala</span><span>Só o total de escolhas da turma, com 5 respostas ou mais</span><span>Nunca a escolha de um aluno, nunca quem mandou ponte para quem</span>
          <span class="muted">O que volta da sala para casa</span><span>O tema conversado e o total de bilhetes da turma</span><span>Nunca o que foi dito nem o texto dos bilhetes</span>
          <span class="muted">Quem vê o mapa de laços</span><span>O aluno vê só as próprias pontes</span><span>Professor e orientação; a turma vê a roda simbólica, sem números</span>
          <span class="muted">Evidência para a escola</span><span>Participação e pontes, por turma</span><span>Registro da roda: aconteceu, presentes, bilhetes, encaminhamentos</span>
        </div>
      </div>
      <div class="grid section">${S.registros.map((r) => `<div class="card log">
        <div class="row between"><h3>${r.turma}</h3><span class="small">${r.data}</span></div>
        <div style="margin-top:10px">
          <div class="kv"><span class="muted">Tema</span><b>${r.tema}</b></div>
          <div class="kv"><span class="muted">Roda aconteceu</span><b>${lab[r.aconteceu]}</b></div>
          <div class="kv"><span class="muted">Presentes</span><b>${r.presentes} de ${r.total}</b></div>
          <div class="kv"><span class="muted">Lição em casa</span><b>${r.licao}</b></div>
          <div class="kv"><span class="muted">Bilhetes entregues / retidos</span><b>${r.entregues} / ${r.retidos}</b></div>
          <div class="kv"><span class="muted">Laços novos (colega da semana)</span><b>${r.novos}</b></div>
          ${r.missoes != null ? `<div class="kv"><span class="muted">Missões presenciais na semana</span><b>${r.missoes}</b></div>` : ''}
          <div class="kv"><span class="muted">Encaminhamento</span><b>${r.encaminhamento}</b></div>
          <div class="kv"><span class="muted">Habilidade BNCC</span><b>EF69LP15</b></div>
        </div></div>`).join('') || '<p class="small">Nenhuma roda fechada ainda. Prepare e conduza uma roda para ver o registro aqui.</p>'}</div>
    </div>`;
  }

  render();
})();
