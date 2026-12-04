/* VisionCare — prototype dynamique (vanilla JS, sans build). Remplaçable page par page par les composants Angular. */
(() => {
'use strict';
const { glasses: SEED, eyeParts: PARTS } = window.VC_DATA;
const CUR = '€';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = c => (c / 100).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' ' + CUR;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const uniq = a => [...new Set(a)].sort((x, y) => x.localeCompare(y, 'fr'));

/* ---------- Store (localStorage protégé) ---------- */
const KEY = 'visioncare.v1';
const defaults = () => ({ user: null, glasses: JSON.parse(JSON.stringify(SEED)), results: [], compare: [], filters: { q: '', type: '', brands: [], shapes: [], colors: [], materials: [], max: 300, sort: 'relevance' }, reco: { budget: 150, shapes: [], colors: [], materials: [], brands: [], styles: [] } });
let S = defaults();
try { const raw = localStorage.getItem(KEY); if (raw) S = { ...S, ...JSON.parse(raw) }; } catch (e) { /* stockage indisponible */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- Icônes ---------- */
const I = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h5"/></svg>',
  glasses: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 14h4M3 14L5 7M21 14l-2-7"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};

/* ---------- Visuel de monture (SVG généré) ---------- */
const COLORS = { noir: '#1d1f1f', écaille: '#8a5a33', bleu: '#2b5d8a', vert: '#2f6a4f', rose: '#d98aa0', argent: '#a9b2b8', or: '#c9a14a', rouge: '#b3412f', gris: '#6c777d' };
function lens(shape, cx, w = 74, h = 56) {
  const y = 50;
  switch (shape) {
    case 'ronde': return `<circle cx="${cx}" cy="${y}" r="${h / 1.7}"/>`;
    case 'ovale': return `<ellipse cx="${cx}" cy="${y}" rx="${w / 1.9}" ry="${h / 2.2}"/>`;
    case 'carrée': return `<rect x="${cx - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="8"/>`;
    case 'rectangulaire': return `<rect x="${cx - w / 2}" y="${y - h / 2.4}" width="${w}" height="${h / 1.2}" rx="6"/>`;
    case 'papillon': return `<path d="M${cx - w / 2} ${y - 12} Q${cx} ${y - 34} ${cx + w / 2 + 6} ${y - 24} Q${cx + w / 2} ${y + 30} ${cx} ${y + 28} Q${cx - w / 2 - 4} ${y + 28} ${cx - w / 2} ${y - 12}Z"/>`;
    case 'aviateur': return `<path d="M${cx - w / 2} ${y - 22} H${cx + w / 2} Q${cx + w / 2 - 4} ${y + 30} ${cx} ${y + 30} Q${cx - w / 2 + 4} ${y + 30} ${cx - w / 2} ${y - 22}Z"/>`;
    default: return `<circle cx="${cx}" cy="${y}" r="26"/>`;
  }
}
function frameSVG(g, big = false) {
  const col = COLORS[g.color] || '#333';
  const fill = g.type === 'soleil' ? 'rgba(30,40,40,.55)' : 'rgba(255,255,255,.35)';
  const sw = g.material === 'métal' || g.material === 'titane' ? 3.2 : 6;
  return `<svg viewBox="0 0 240 100" role="img" aria-label="Monture ${esc(g.name)}, ${esc(g.shape)}, ${esc(g.color)}"><g fill="${fill}" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round">${lens(g.shape, 62)}${lens(g.shape, 178)}<path d="M${g.shape === 'ronde' ? 92 : 100} 46 Q120 36 ${g.shape === 'ronde' ? 148 : 140} 46" fill="none"/><path d="M14 44 L4 38 M226 44 L236 38" fill="none"/></g></svg>`;
}

/* ---------- Utilitaires UI ---------- */
function toast(msg, action) {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span>${esc(msg)}</span>`;
  if (action) { const b = document.createElement('button'); b.textContent = action.label; b.onclick = () => { action.run(); t.remove(); }; t.append(b); }
  $('#toasts').append(t); setTimeout(() => t.remove(), action ? 8000 : 3200);
}
function openModal(html, onClose) {
  const root = $('#modal-root'), prev = document.activeElement;
  root.innerHTML = `<div class="modal-bg" role="dialog" aria-modal="true"><div class="modal"><button class="btn ghost sm x" aria-label="Fermer">Fermer</button>${html}</div></div>`;
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', key); prev && prev.focus && prev.focus(); onClose && onClose(); };
  const key = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', key);
  $('.modal-bg', root).addEventListener('click', e => { if (e.target.classList.contains('modal-bg')) close(); });
  $('.x', root).onclick = close; $('.x', root).focus();
  return close;
}
const empty = (msg, actionHtml = '') => `<div class="empty"><p>${msg}</p>${actionHtml}</div>`;
const disclaimer = '<p class="notice"><strong>Résultat indicatif.</strong> Ce test ne remplace pas un examen réalisé par un ophtalmologiste ou un opticien.</p>';

/* ---------- Routeur ---------- */
const ROUTES = {
  '/': { title: 'Accueil', view: home },
  '/tableau-de-bord': { title: 'Tableau de bord', view: dashboard, auth: true },
  '/oeil-3d': { title: 'Œil en 3D', view: eye3d },
  '/tests': { title: 'Tests visuels', view: tests, auth: true },
  '/catalogue': { title: 'Catalogue', view: catalogue },
  '/recommandation': { title: 'Recommandation', view: reco, auth: true },
  '/profil': { title: 'Profil', view: profile, auth: true },
  '/connexion': { title: 'Connexion', view: login },
  '/admin': { title: 'Administration', view: admin, auth: true, role: 'ADMIN' },
};
let cleanup = null;
function path() { return (location.hash.replace(/^#/, '') || '/').split('?')[0]; }
function go(p) { location.hash = '#' + p; }
function render() {
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(doRender); else doRender();
}
function doRender() {
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  let p = path(); let r = ROUTES[p] || ROUTES['/'];
  if (r.auth && !S.user) { toast('Connectez-vous pour accéder à cette page.'); p = '/connexion'; r = ROUTES[p]; history.replaceState(null, '', '#/connexion'); }
  if (r.role && (!S.user || S.user.role !== r.role)) { toast('Cette page est réservée aux administrateurs.'); p = '/'; r = ROUTES[p]; history.replaceState(null, '', '#/'); }
  document.title = `${r.title} · VisionCare`;
  drawTopbar(p);
  const main = $('#main'); main.innerHTML = '';
  const out = r.view(main);
  if (typeof out === 'function') cleanup = out;
  window.scrollTo(0, 0); main.focus({ preventScroll: true });
}
window.addEventListener('hashchange', render);

function drawTopbar(p) {
  const links = [['/', 'Accueil'], ['/tableau-de-bord', 'Tableau de bord'], ['/oeil-3d', 'Œil 3D'], ['/tests', 'Tests'], ['/catalogue', 'Catalogue'], ['/recommandation', 'Pour vous']];
  if (S.user && S.user.role === 'ADMIN') links.push(['/admin', 'Admin']);
  $('#topbar').innerHTML = `<div class="wrap bar">
    <a class="brand" href="#/" aria-label="VisionCare, accueil"><b>VC</b><span>Vision<em>Care</em></span></a>
    <nav class="nav" id="nav" aria-label="Navigation principale">${links.map(([h, t]) => `<a href="#${h}" ${h === p ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <div class="bar-actions">${S.user
      ? `<a class="btn soft sm" href="#/profil">${esc(S.user.firstName)}</a><button class="btn ghost sm hide-sm" id="logout">Déconnexion</button>`
      : `<a class="btn soft hide-sm" href="#/catalogue">Découvrir les lunettes ${I.arrow}</a><a class="btn sm" href="#/connexion">Connexion</a>`}</div>
    <button class="burger" aria-label="Menu" aria-expanded="false" id="burger">${I.menu}</button></div>`;
  $('#burger').onclick = e => { const n = $('#nav'); const o = n.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
  $$('#nav a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  const lo = $('#logout'); if (lo) lo.onclick = () => { S.user = null; save(); toast('Vous êtes déconnecté.'); go('/'); };
}

/* ---------- ACCUEIL : la mise au point ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CHART = [['F', 'P'], ['T', 'O', 'Z'], ['L', 'P', 'E', 'D'], ['P', 'E', 'C', 'F', 'D'], ['E', 'D', 'F', 'C', 'Z', 'P'], ['F', 'E', 'L', 'O', 'P', 'Z', 'D'], ['D', 'E', 'F', 'P', 'O', 'T', 'E', 'C']];
const CHART_SIZES = [15, 12.5, 9.5, 7.5, 6, 4.8, 3.8];
const chartHTML = () => CHART.map((r, i) => `<div class="crow" style="font-size:${CHART_SIZES[i]}cqw">${r.map(l => `<span>${l}</span>`).join('')}</div>`).join('');
function home(m) {
  m.innerHTML = `<section class="hero"><div class="wrap grid">
    <div class="enter">
      <p class="eyebrow">Le confort visuel, autrement</p>
      <h1>Votre regard mérite <em>la bonne attention.</em></h1>
      <p class="lead">VisionCare vous aide à mieux comprendre votre confort visuel et à découvrir des lunettes adaptées à votre style, votre usage et votre budget.</p>
      <div class="cta"><a class="btn" href="#/catalogue">Explorer le catalogue ${I.arrow}</a><a class="btn ghost" href="#/tests">Faire un test visuel</a></div>
    </div>
    <div class="scene rise" id="scene" role="group" aria-label="Illustration interactive : tout ce qui passe dans les verres devient net">
      <div class="chart" aria-hidden="true" style="filter:blur(.95cqw)">${chartHTML()}</div>
      <div class="chart" id="sharp" aria-hidden="true">${chartHTML()}</div>
      <svg id="gl" class="gl" viewBox="0 0 240 100" aria-hidden="true"><g fill="rgba(255,255,255,.05)" stroke="#17403B" stroke-width="6" stroke-linejoin="round"><ellipse cx="62" cy="50" rx="46" ry="40"/><ellipse cx="178" cy="50" rx="46" ry="40"/><path d="M108 40 Q120 32 132 40" fill="none"/><path d="M17 40 L2 33 M223 40 L238 33" fill="none"/></g><path d="M34 34 Q46 22 62 20" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><path d="M150 34 Q162 22 178 20" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></svg>
      <div class="scene-ui"><p class="hint">Déplacez les lunettes : ce que vous voyez à travers devient net.</p><label class="sr" for="gx">Déplacer les lunettes horizontalement</label><input id="gx" type="range" min="40" max="60" step=".5" value="50"></div>
    </div></div></section>
    <section class="wrap page" style="padding-top:8px"><div class="features">
      ${[['/oeil-3d', I.eye, 'L’œil couche par couche', 'Éclatez le modèle et suivez le trajet de la lumière, de la cornée au nerf optique.'], ['/tests', I.test, 'Tests indicatifs', 'Lecture de lettres et questionnaire de confort, avec historique.'], ['/catalogue', I.glasses, 'Catalogue', 'Filtrez par prix, forme, matière et comparez jusqu’à 3 modèles.'], ['/recommandation', I.star, 'Pour vous', 'Un classement selon votre budget et vos goûts, expliqué.']].map(([h, i, t, d]) => `<a class="card" href="#${h}"><div class="ico">${i}</div><h3>${t}</h3><p class="muted" style="margin:0">${d}</p></a>`).join('')}
    </div></section>`;
  const sc = $('#scene'), sh = $('#sharp'), gl = $('#gl'), gx = $('#gx');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, tx = .5, ty = .56, cx = reduced ? .5 : .38, cy = .56, raf = 0;
  const paint = () => {
    const sw = W * .8, shh = sw * 100 / 240, px = cx * W, py = cy * H;
    gl.style.width = sw + 'px'; gl.style.left = (px - sw / 2) + 'px'; gl.style.top = (py - shh / 2) + 'px';
    const rx = (46 - 3) / 240 * sw, ry = (40 - 3) / 100 * shh;
    const mask = [62, 178].map(v => `radial-gradient(ellipse ${rx}px ${ry}px at ${px + (v - 120) / 240 * sw}px ${py}px, #000 96%, transparent 100%)`).join(',');
    sh.style.webkitMaskImage = mask; sh.style.maskImage = mask; gx.value = Math.round(cx * 1000) / 10;
  };
  const loop = () => { cx += (tx - cx) * .14; cy += (ty - cy) * .14; paint(); raf = (Math.abs(tx - cx) > .0008 || Math.abs(ty - cy) > .0008) ? requestAnimationFrame(loop) : 0; };
  const kick = () => { if (reduced) { cx = tx; cy = ty; paint(); } else if (!raf) raf = requestAnimationFrame(loop); };
  sc.addEventListener('pointermove', e => { const r = sc.getBoundingClientRect(); tx = clamp((e.clientX - r.left) / r.width, .4, .6); ty = clamp((e.clientY - r.top) / r.height, .25, .78); kick(); });
  gx.addEventListener('input', () => { tx = +gx.value / 100; kick(); });
  const ro = new ResizeObserver(() => { const r = sc.getBoundingClientRect(); W = r.width; H = r.height; paint(); }); ro.observe(sc);
  const r0 = sc.getBoundingClientRect(); W = r0.width; H = r0.height; paint(); const t0 = setTimeout(kick, 450);
  return () => { cancelAnimationFrame(raf); clearTimeout(t0); ro.disconnect(); };
}

/* ---------- CONNEXION / PROFIL ---------- */
function login(m) {
  m.innerHTML = `<div class="wrap page" style="max-width:520px"><div class="page-head"><h1 style="font-size:2.6rem">Connexion</h1><p>Créez un compte de démonstration. Rien n’est envoyé : tout reste dans votre navigateur.</p></div>
  <form class="card" id="f" novalidate>
    <div class="field"><label for="fn">Prénom</label><input id="fn" type="text" autocomplete="given-name"><span class="err" id="e1"></span></div>
    <div class="field"><label for="em">E-mail</label><input id="em" type="email" autocomplete="email" aria-describedby="e2"><span class="err" id="e2"></span></div>
    <div class="field"><span class="label" id="rl">Rôle</span><div class="seg" role="group" aria-labelledby="rl"><button type="button" aria-pressed="true" data-r="USER">Utilisateur</button><button type="button" aria-pressed="false" data-r="ADMIN">Administrateur</button></div></div>
    <button class="btn" type="submit">Se connecter ${I.arrow}</button></form></div>`;
  let role = 'USER';
  $$('.seg button', m).forEach(b => b.onclick = () => { role = b.dataset.r; $$('.seg button', m).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#f').onsubmit = e => {
    e.preventDefault(); const fn = $('#fn').value.trim(), em = $('#em').value.trim();
    $('#e1').textContent = fn ? '' : 'Indiquez votre prénom.';
    $('#e2').textContent = /^\S+@\S+\.\S+$/.test(em) ? '' : 'Saisissez une adresse valide, par exemple nom@exemple.com.';
    if (!fn || !/^\S+@\S+\.\S+$/.test(em)) return;
    S.user = { firstName: fn, lastName: '', email: em, birthYear: '', role }; save(); toast(`Bienvenue, ${fn}.`); go('/tableau-de-bord');
  };
}
function profile(m) {
  const u = S.user;
  m.innerHTML = `<div class="wrap page" style="max-width:620px"><div class="page-head"><h1 style="font-size:2.6rem">Votre profil</h1></div>
  <form class="card" id="f"><div class="field"><label for="a">Prénom</label><input id="a" type="text" value="${esc(u.firstName)}"></div>
  <div class="field"><label for="b">Nom</label><input id="b" type="text" value="${esc(u.lastName)}"></div>
  <div class="field"><label for="c">E-mail</label><input id="c" type="email" value="${esc(u.email)}"></div>
  <div class="field"><label for="d">Année de naissance</label><input id="d" type="number" min="1900" max="2100" value="${esc(u.birthYear)}"></div>
  <p class="muted">Rôle : <strong>${u.role === 'ADMIN' ? 'Administrateur' : 'Utilisateur'}</strong></p>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="submit">Enregistrer</button><button class="btn ghost" type="button" id="wipe">Effacer mes résultats de tests</button></div></form></div>`;
  $('#f').onsubmit = e => { e.preventDefault(); Object.assign(S.user, { firstName: $('#a').value.trim() || u.firstName, lastName: $('#b').value.trim(), email: $('#c').value.trim(), birthYear: $('#d').value }); save(); toast('Enregistré'); drawTopbar('/profil'); };
  $('#wipe').onclick = () => { const bak = S.results; S.results = []; save(); toast('Résultats supprimés', { label: 'Annuler', run: () => { S.results = bak; save(); } }); };
}

/* ---------- TABLEAU DE BORD ---------- */
function dashboard(m) {
  const r = S.results, letters = r.filter(x => x.type === 'LETTERS'), comfort = r.filter(x => x.type === 'COMFORT');
  const last = r.slice(0, 5);
  const pts = letters.slice().reverse().map(x => x.acuity);
  const spark = pts.length > 1 ? (() => { const w = 300, h = 100; const xs = i => 10 + i * (w - 20) / (pts.length - 1); const ys = v => h - 10 - v * (h - 20); return `<svg class="spark" viewBox="0 0 ${w} ${h}" role="img" aria-label="Évolution de l’acuité indicative : ${pts.join(', ')}"><polyline fill="none" stroke="#D4784F" stroke-width="3" points="${pts.map((v, i) => `${xs(i)},${ys(v)}`).join(' ')}"/>${pts.map((v, i) => `<circle cx="${xs(i)}" cy="${ys(v)}" r="4" fill="#17403B"/>`).join('')}</svg>`; })() : '';
  m.innerHTML = `<div class="wrap page"><div class="page-head"><p class="eyebrow">Tableau de bord</p><h1 style="font-size:2.8rem">Bonjour ${esc(S.user.firstName)}.</h1><p>Voici l’essentiel de votre activité et des accès rapides.</p></div>
  <div class="stats"><div class="stat"><div class="n">${r.length}</div>tests réalisés</div><div class="stat"><div class="n">${letters.length ? letters[0].acuity.toFixed(1) : '—'}</div>dernière acuité indicative</div><div class="stat"><div class="n">${comfort.length ? comfort[0].score + '/18' : '—'}</div>dernier score de confort</div><div class="stat"><div class="n">${S.compare.length}</div>modèles à comparer</div></div>
  <div class="features" style="margin-bottom:28px">${[['/tests', I.test, 'Passer un test'], ['/catalogue', I.glasses, 'Voir le catalogue'], ['/recommandation', I.star, 'Mes recommandations'], ['/oeil-3d', I.eye, 'Explorer l’œil']].map(([h, i, t]) => `<a class="card" href="#${h}"><div class="ico">${i}</div><h3 style="margin:0">${t}</h3></a>`).join('')}</div>
  <div class="two"><section class="card"><h3>Derniers résultats</h3>${last.length ? `<ul style="padding-left:18px;margin:0">${last.map(x => `<li>${new Date(x.date).toLocaleDateString('fr-FR')} — ${x.type === 'LETTERS' ? `Lettres (${x.eyeLabel}) : acuité ${x.acuity.toFixed(1)}` : `Confort : ${x.score}/18, ${x.band}`}</li>`).join('')}</ul>` : empty('Aucun test pour l’instant. Commencez par le test de lecture de lettres.', '<a class="btn sm" href="#/tests">Passer un test</a>')}</section>
  <section class="card"><h3>Évolution de l’acuité</h3>${spark || '<p class="muted">Deux tests de lettres suffisent pour afficher une courbe.</p>'}</section></div></div>`;
}

/* ---------- ŒIL : vue éclatée par couches ---------- */
const CY = 235;
const LAYERS = [ // dessin de l'arrière vers l'avant
  { id: 'optic_nerve', ax: 705, ex: 1040, dy: 75, bottom: 94, side: 'b', svg: '<path d="M-42,-18 L42,-14 Q56,0 42,14 L-42,18 Q-56,0 -42,-18Z" fill="url(#gNerve)" stroke="#8a5420"/><path d="M-36,-6 H40 M-36,6 H40" stroke="#fff" stroke-opacity=".35"/>' },
  { id: 'sclera', ax: 605, ex: 915, top: 175, svg: '<path d="M-10,-175 C140,-130 140,130 -10,175 C65,110 65,-110 -10,-175Z" fill="url(#gScl)" stroke="#9b8794"/>' },
  { id: 'choroid', ax: 590, ex: 800, top: 165, svg: '<path d="M-10,-165 C125,-125 125,125 -10,165 C55,105 55,-105 -10,-165Z" fill="url(#gCho)" stroke="#3a0a12"/><g stroke="#ff9a8a" stroke-opacity=".4" fill="none"><path d="M10,-120 C60,-60 60,60 10,120"/><path d="M5,-80 C40,-30 40,30 5,80"/><path d="M30,-140 C75,-70 75,70 30,140"/><path d="M20,-30 C45,-10 45,10 20,30"/></g>' },
  { id: 'retina', ax: 575, ex: 690, top: 155, svg: '<path d="M-10,-155 C110,-120 110,120 -10,155 C45,100 45,-100 -10,-155Z" fill="url(#gRet)" stroke="#b9500f"/><g stroke="#fff" stroke-opacity=".35" fill="none"><path d="M8,-90 C50,-40 50,40 8,90"/></g>' },
  { id: 'vitreous', ax: 495, ex: 555, top: 165, svg: '<ellipse rx="85" ry="165" fill="url(#gVit)" stroke="#c4ccd1"/><ellipse cx="-20" cy="-30" rx="26" ry="70" fill="#fff" opacity=".35"/>' },
  { id: 'ciliary', ax: 430, ex: 420, top: 133, svg: '<ellipse rx="30" ry="118" fill="none" stroke="#b3382e" stroke-width="30" stroke-dasharray="3 2"/><ellipse rx="30" ry="118" fill="none" stroke="#6e1712" stroke-width="30" stroke-dasharray="1 7" opacity=".55"/>' },
  { id: 'lens', ax: 430, ex: 305, top: 100, svg: '<ellipse rx="26" ry="100" fill="url(#gLens)" stroke="#6f93ab"/><ellipse cx="-8" cy="-20" rx="7" ry="45" fill="#fff" opacity=".4"/>' },
  { id: 'iris', ax: 402, ex: 200, top: 135, svg: '<ellipse rx="27" ry="135" fill="url(#gIris)" stroke="#12303f"/><ellipse rx="20" ry="96" fill="none" stroke="#d29a5c" stroke-width="24" stroke-dasharray="2 4" opacity=".5"/><ellipse class="pupil" rx="12" ry="55" fill="#080808"/>' },
  { id: 'cornea', ax: 370, ex: 90, top: 135, svg: '<path d="M12,-135 C-62,-80 -62,80 12,135 C-4,60 -4,-60 12,-135Z" fill="url(#gCornea)" stroke="#7aa6b8"/><path d="M-26,-70 C-34,-30 -34,30 -26,70" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>' },
];
const TRAIL = ['cornea', 'pupil', 'lens', 'vitreous', 'retina', 'optic_nerve'];
const lerp = (a, b, t) => a + (b - a) * t;
function eye3d(m) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = Object.fromEntries(PARTS.map(p => [p.id, p]));
  const sorted = LAYERS.slice().sort((a, b) => a.ex - b.ex);
  const defs = `<defs>
    <linearGradient id="gCornea" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#bcd6df" stop-opacity=".45"/></linearGradient>
    <radialGradient id="gIris"><stop offset="0" stop-color="#6b3b1f"/><stop offset=".5" stop-color="#3d7f99"/><stop offset="1" stop-color="#1e4a63"/></radialGradient>
    <linearGradient id="gLens" x1="0" x2="1"><stop offset="0" stop-color="#e8b46c"/><stop offset=".55" stop-color="#9db8c9"/><stop offset="1" stop-color="#d6e6ee"/></linearGradient>
    <radialGradient id="gVit"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#dfe6ea" stop-opacity=".6"/></radialGradient>
    <linearGradient id="gRet" x1="0" x2="1"><stop offset="0" stop-color="#ffa54a"/><stop offset="1" stop-color="#e5651d"/></linearGradient>
    <linearGradient id="gCho" x1="0" x2="1"><stop offset="0" stop-color="#9a2433"/><stop offset="1" stop-color="#4a0f18"/></linearGradient>
    <linearGradient id="gScl" x1="0" x2="1"><stop offset="0" stop-color="#f7ecec"/><stop offset="1" stop-color="#b9a3b3"/></linearGradient>
    <linearGradient id="gNerve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a24a"/><stop offset="1" stop-color="#9b5a22"/></linearGradient></defs>`;
  const labelOf = (l, i) => { const y = l.side === 'b' ? 428 : (i % 2 ? 58 : 30); const y2 = l.side === 'b' ? CY + (l.dy || 0) + l.bottom + 4 : CY - l.top - 4; const y1 = l.side === 'b' ? y - 16 : y + 8; return `<g class="lab" data-id="${l.id}" style="cursor:pointer"><line x1="0" x2="0" y1="${y1}" y2="${y2}" stroke="#17403B" stroke-opacity=".55"/><circle cx="0" cy="${y2}" r="3" fill="#17403B"/><text x="0" y="${y}" text-anchor="middle">${esc(byId[l.id].name)}</text></g>`; };
  m.innerHTML = `<div class="wrap page"><div class="page-head"><p class="eyebrow">Anatomie interactive</p><h1 style="font-size:2.8rem">L’œil, couche par couche.</h1><p>Éclatez le modèle, cliquez une couche, ou suivez le trajet de la lumière. Glissez sur l’image pour l’incliner.</p></div>
  <div class="eye-layout"><div><div class="xstage"><div class="xwrap" id="xw"><svg id="xs" viewBox="0 0 1120 450" role="img" aria-label="Vue éclatée des couches de l’œil : cornée, iris, cristallin, corps ciliaire, humeur vitrée, rétine, choroïde, sclère et nerf optique">${defs}
    ${LAYERS.map(l => `<g class="layer" data-id="${l.id}" tabindex="0" role="button" aria-label="${esc(byId[l.id].name)}">${l.svg}</g>`).join('')}
    ${sorted.map(labelOf).join('')}
    <g class="lab" data-id="pupil" style="cursor:pointer" id="plab"><line x1="0" x2="0" y1="412" y2="${CY + 30}" stroke="#17403B" stroke-opacity=".55"/><circle cx="0" cy="${CY + 30}" r="3" fill="#17403B"/><text x="0" y="428" text-anchor="middle">Pupille</text></g></svg></div></div>
    <div class="eye-tools"><button class="btn" id="boom">Assembler</button><label>Éclatement <input type="range" id="ex" min="0" max="100" value="100" aria-label="Degré d’éclatement des couches"></label><label>Lumière <input type="range" id="light" min="0" max="100" value="30" aria-label="Intensité de la lumière : la pupille se contracte"></label><button class="btn soft" id="trail">Suivre la lumière</button></div></div>
  <aside><h2 style="font-size:1.4rem">Structures</h2><ul class="parts" id="parts">${PARTS.map(p => `<li><button data-id="${p.id}" aria-pressed="false"><i style="background:${p.color}"></i>${esc(p.name)}</button></li>`).join('')}</ul>
  <section class="partinfo" id="info" aria-live="polite"><p class="muted" style="margin:0">Choisissez une structure pour afficher son rôle.</p></section></aside></div></div>`;
  const svg = $('#xs', m), xw = $('#xw', m), info = $('#info', m), boom = $('#boom', m);
  LAYERS.forEach(l => { l.g = $(`.layer[data-id="${l.id}"]`, svg); l.lab = $(`.lab[data-id="${l.id}"]`, svg); });
  const iris = LAYERS.find(l => l.id === 'iris'), pupil = $('.pupil', svg), plab = $('#plab', svg);
  let T = 0, anim = 0, sel = null, light = .3, trailTm = [], moved = 0;
  const setPupil = v => { light = v; const ry = 30 + (1 - v) * 45; pupil.setAttribute('ry', ry); pupil.setAttribute('rx', 7 + (1 - v) * 9); };
  const layout = t => {
    T = t; const op = clamp((t - .45) / .45, 0, 1);
    LAYERS.forEach(l => { const x = lerp(l.ax, l.ex, t); l.g.setAttribute('transform', `translate(${x} ${CY + (l.dy || 0)})`); if (l.lab) { l.lab.setAttribute('transform', `translate(${x} 0)`); l.lab.style.opacity = op; } });
    plab.setAttribute('transform', `translate(${lerp(iris.ax, iris.ex, t)} 0)`); plab.style.opacity = op;
    boom.textContent = t > .5 ? 'Assembler' : 'Éclater'; $('#ex', m).value = Math.round(t * 100);
  };
  const animateTo = target => { cancelAnimationFrame(anim); if (reduced) return layout(target); const from = T, t0 = performance.now(), dur = 1100; const step = now => { const k = clamp((now - t0) / dur, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; layout(lerp(from, target, e)); if (k < 1) anim = requestAnimationFrame(step); }; anim = requestAnimationFrame(step); };
  function show(id) {
    sel = id; const lid = id === 'pupil' ? 'iris' : id;
    svg.classList.add('has-sel'); LAYERS.forEach(l => { l.g.classList.toggle('sel', l.id === lid); if (l.lab) l.lab.classList.toggle('sel', l.id === id); }); plab.classList.toggle('sel', id === 'pupil');
    $$('#parts button', m).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    const p = byId[id];
    info.innerHTML = `<h3 style="margin-bottom:.4em">${esc(p.name)}</h3><p>${esc(p.role)}</p><p class="fact">${esc(p.fact)}</p><details><summary style="cursor:pointer;font-weight:500">Testez-vous</summary><p style="margin:8px 0 0">${esc(p.quiz)}</p><p class="muted" style="margin:6px 0 0">Réponse : <strong>${esc(p.name)}</strong></p></details>`;
  }
  const clear = () => { sel = null; svg.classList.remove('has-sel'); LAYERS.forEach(l => { l.g.classList.remove('sel'); l.lab && l.lab.classList.remove('sel'); }); plab.classList.remove('sel'); $$('#parts button', m).forEach(b => b.setAttribute('aria-pressed', 'false')); };
  const stopTrail = () => { trailTm.forEach(clearTimeout); trailTm = []; const b = $('#trail', m); if (b) b.textContent = 'Suivre la lumière'; };
  $$('#parts button', m).forEach(b => b.onclick = () => { stopTrail(); show(b.dataset.id); });
  svg.addEventListener('click', e => { if (moved > 5) return; const el = e.target.closest('.layer, .lab'); if (el) { stopTrail(); show(el.dataset.id); } else { stopTrail(); clear(); } });
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.layer')) { e.preventDefault(); stopTrail(); show(e.target.dataset.id); } });
  boom.onclick = () => animateTo(T > .5 ? 0 : 1);
  $('#ex', m).oninput = e => { cancelAnimationFrame(anim); layout(e.target.value / 100); };
  $('#light', m).oninput = e => setPupil(e.target.value / 100);
  $('#trail', m).onclick = e => {
    if (trailTm.length) return stopTrail(); if (T < .9) animateTo(1);
    e.currentTarget.textContent = 'Arrêter'; TRAIL.forEach((id, i) => trailTm.push(setTimeout(() => { show(id); if (i === TRAIL.length - 1) stopTrail(); }, 300 + i * 2300)));
  };
  let dragX = 0, dragging = false, ry = 0;
  xw.addEventListener('pointerdown', e => { dragging = true; moved = 0; dragX = e.clientX; });
  window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
  function onMove(e) { if (!dragging) return; const dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx); ry = clamp(ry + dx * .15, -22, 22); svg.style.setProperty('--ry', ry + 'deg'); }
  function onUp() { dragging = false; }
  xw.addEventListener('dblclick', () => { ry = 0; svg.style.setProperty('--ry', '0deg'); });
  setPupil(.3); layout(0); const t0 = setTimeout(() => animateTo(1), reduced ? 0 : 350);
  return () => { cancelAnimationFrame(anim); clearTimeout(t0); stopTrail(); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
}

/* ---------- TESTS VISUELS ---------- */
const ACU = [.1, .2, .3, .4, .5, .7, .8, 1.0], SLOAN = 'CDHKNORSVZ'.split('');
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const letterH = (d, a, pxmm) => 1.4544 * d / a * pxmm;
function tests(m) {
  let tab = 'letters';
  const draw = () => {
    m.innerHTML = `<div class="wrap page"><div class="page-head"><p class="eyebrow">Tests visuels</p><h1 style="font-size:2.8rem">Un point de repère, pas un diagnostic.</h1></div>
    ${disclaimer}<div class="tabs" role="tablist">${[['letters', 'Lecture de lettres'], ['comfort', 'Confort visuel'], ['history', 'Historique']].map(([k, t]) => `<button class="chip" role="tab" aria-pressed="${tab === k}" data-t="${k}">${t}</button>`).join('')}</div><div id="pane"></div></div>`;
    $$('[data-t]', m).forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
    ({ letters: lettersTest, comfort: comfortTest, history: historyPane })[tab]($('#pane', m), () => { tab = 'history'; draw(); });
  };
  draw();
}
function lettersTest(el, done) {
  let pxmm = 3.78, dist = 2, eye = 'BOTH', row = 0, start = 0, sets = [], passed = -1;
  const EYES = { RIGHT: 'œil droit', LEFT: 'œil gauche', BOTH: 'les deux yeux' };
  const rnd = rng(Date.now() % 100000);
  const mkRow = () => { const out = []; while (out.length < 5) { const l = SLOAN[Math.floor(rnd() * SLOAN.length)]; if (out[out.length - 1] !== l) out.push(l); } return out; };
  function setup() {
    el.innerHTML = `<div class="card" style="max-width:720px"><h3>1. Calibrez votre écran</h3><p class="muted">Posez une carte bancaire contre l’écran et ajustez la barre à sa largeur (85,6 mm).</p>
    <div class="calib" id="cal" style="width:${85.6 * pxmm}px">Largeur d’une carte</div><label class="sr" for="cs">Largeur de la barre</label><input id="cs" type="range" min="2.2" max="7" step=".02" value="${pxmm}">
    <h3 style="margin-top:22px">2. Distance et œil testé</h3><p class="muted">Placez-vous à la distance choisie. Couvrez l’autre œil sans appuyer.</p>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><div class="seg" role="group" aria-label="Distance">${[1, 2, 3].map(d => `<button data-d="${d}" aria-pressed="${d === dist}">${d} m</button>`).join('')}</div>
    <div class="seg" role="group" aria-label="Œil testé">${Object.entries(EYES).map(([k, v]) => `<button data-e="${k}" aria-pressed="${k === eye}">${cap(v)}</button>`).join('')}</div></div>
    <div style="margin-top:24px"><button class="btn" id="go">Commencer le test ${I.arrow}</button></div></div>`;
    $('#cs', el).oninput = e => { pxmm = +e.target.value; $('#cal', el).style.width = 85.6 * pxmm + 'px'; };
    $$('[data-d]', el).forEach(b => b.onclick = () => { dist = +b.dataset.d; $$('[data-d]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $$('[data-e]', el).forEach(b => b.onclick = () => { eye = b.dataset.e; $$('[data-e]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('#go', el).onclick = () => { const avail = Math.max(280, el.clientWidth - 60); start = ACU.findIndex(a => letterH(dist, a, pxmm) / .72 * 5.45 <= avail); if (start < 0) start = ACU.length - 1; row = start; passed = start - 1; sets = ACU.map(mkRow); run(); };
  }
  function run() {
    const a = ACU[row], fs = letterH(dist, a, pxmm) / .72;
    el.innerHTML = `<div style="max-width:900px"><div class="progress" aria-hidden="true"><i style="width:${(row - start) / (ACU.length - start) * 100}%"></i></div>
    <p class="muted">Ligne ${row - start + 1} sur ${ACU.length - start}. Tapez les 5 lettres, même si vous hésitez.${start > 0 ? ' <br><small>Votre écran est petit : les plus grandes lignes sont omises.</small>' : ''}</p>
    <div class="test-card"><div class="letters-row" style="font-size:${fs.toFixed(1)}px" aria-label="Ligne de lettres à lire, ne pas lire à voix haute">${sets[row].map(l => `<span>${l}</span>`).join('')}</div></div>
    <form id="lf" style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><label class="sr" for="ans">Lettres lues</label><input id="ans" type="text" maxlength="12" autocomplete="off" autocapitalize="characters" style="max-width:260px" placeholder="Ex. C D H K N"><button class="btn" type="submit">Valider</button><button class="btn ghost" type="button" id="cantsee">Je ne distingue plus</button></form></div>`;
    $('#ans', el).focus();
    const next = ok => { if (ok) { passed = row; if (row < ACU.length - 1) { row++; run(); return; } } finish(); };
    $('#lf', el).onsubmit = e => { e.preventDefault(); const v = $('#ans', el).value.toUpperCase().replace(/[^A-Z]/g, ''); const c = sets[row].filter((l, i) => v[i] === l).length; next(c >= 3); };
    $('#cantsee', el).onclick = () => next(false);
  }
  function finish() {
    const acuity = passed >= 0 ? ACU[passed] : .05;
    const msg = acuity >= .8 ? 'Votre résultat est dans la plage attendue.' : acuity >= .5 ? 'Une légère gêne est possible. Un contrôle peut être utile si vous ressentez de la fatigue.' : 'Nous vous conseillons un contrôle par un professionnel de la vue.';
    S.results.unshift({ id: Date.now(), type: 'LETTERS', eye, eyeLabel: EYES[eye], acuity, date: new Date().toISOString() }); save();
    el.innerHTML = `<div class="result" aria-live="polite"><p class="eyebrow">Résultat indicatif · ${EYES[eye]}</p><div class="big">${passed < 0 ? '< 0,1' : acuity.toFixed(1).replace('.', ',')}</div><p class="muted">acuité décimale estimée à ${dist} m</p><p style="font-size:1.15rem">${msg}</p>${disclaimer}<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="again">Refaire le test</button><button class="btn soft" id="hist">Voir l’historique</button></div></div>`;
    $('#again', el).onclick = setup; $('#hist', el).onclick = done;
  }
  setup();
}
const COMFORT_Q = ['Mes yeux sont fatigués en fin de journée.', 'J’ai mal à la tête après un long moment devant un écran.', 'Mes yeux piquent ou sont secs.', 'Ma vision de près devient floue.', 'Ma vision de loin devient floue.', 'Je suis gêné(e) par l’éblouissement, surtout la nuit.'];
const COMFORT_TIP = ['Faites une pause toutes les 20 minutes : regardez à 6 m pendant 20 secondes.', 'Réduisez la luminosité de l’écran et placez-le à bout de bras.', 'Clignez volontairement plus souvent et aérez la pièce.', 'Éloignez légèrement l’écran et augmentez la taille du texte.', 'Notez dans quelles situations la gêne apparaît pour en parler à un professionnel.', 'Évitez les écrans lumineux dans le noir et privilégiez un éclairage indirect.'];
function comfortTest(el, done) {
  el.innerHTML = `<form class="card" id="cf" style="max-width:720px" novalidate>
    <fieldset class="likert"><legend>Avez-vous récemment ressenti une perte brutale de vision, des éclairs lumineux, un voile noir ou une douleur oculaire intense ?</legend><div class="chips">${[['1', 'Oui'], ['0', 'Non']].map(([v, t]) => `<label class="chip"><input class="sr" type="radio" name="alert" value="${v}"> ${t}</label>`).join('')}</div></fieldset>
    ${COMFORT_Q.map((q, i) => `<fieldset class="likert"><legend>${i + 1}. ${q}</legend><div class="chips">${['Jamais', 'Parfois', 'Souvent', 'Très souvent'].map((t, v) => `<label class="chip"><input class="sr" type="radio" name="q${i}" value="${v}"> ${t}</label>`).join('')}</div></fieldset>`).join('')}
    <p class="err" id="ce" role="alert"></p><button class="btn" type="submit">Voir mon résultat ${I.arrow}</button></form>`;
  $$('input[type=radio]', el).forEach(r => r.addEventListener('change', () => { $$(`input[name="${r.name}"]`, el).forEach(x => x.closest('.chip').setAttribute('aria-pressed', x.checked)); }));
  $('#cf', el).onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target);
    if (f.get('alert') === null || COMFORT_Q.some((_, i) => f.get('q' + i) === null)) { $('#ce', el).textContent = 'Répondez à toutes les questions pour obtenir un résultat.'; return; }
    const vals = COMFORT_Q.map((_, i) => +f.get('q' + i)), score = vals.reduce((a, b) => a + b, 0);
    const band = score <= 5 ? 'confort satisfaisant' : score <= 11 ? 'gêne modérée' : 'gêne marquée';
    const top = vals.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).filter(x => x[0] > 0);
    S.results.unshift({ id: Date.now(), type: 'COMFORT', score, band, date: new Date().toISOString() }); save();
    el.innerHTML = `<div class="result" aria-live="polite">${f.get('alert') === '1' ? `<div class="alert-box"><strong>Consultez rapidement un professionnel de santé ou les urgences.</strong><p style="margin:6px 0 0">Les symptômes que vous décrivez justifient un avis médical sans attendre, quel que soit le score ci-dessous.</p></div>` : ''}
    <p class="eyebrow">Résultat indicatif</p><div class="big">${score}<span class="muted" style="font-size:1.4rem"> / 18</span></div><p style="font-size:1.15rem;text-transform:capitalize">${band}</p>
    ${top.length ? `<h3>Conseils ciblés</h3><ul>${top.map(([, i]) => `<li>${COMFORT_TIP[i]}</li>`).join('')}</ul>` : ''}
    ${score >= 6 ? '<p>Votre score suggère une gêne : parlez-en à un opticien ou à un ophtalmologiste.</p>' : ''}${disclaimer}<button class="btn soft" id="hist">Voir l’historique</button></div>`;
    $('#hist', el).onclick = done;
  };
}
function historyPane(el) {
  const r = S.results;
  if (!r.length) { el.innerHTML = empty('Aucun résultat enregistré. Passez un test pour commencer votre historique.'); return; }
  el.innerHTML = `<div class="toolbar"><span class="muted">${r.length} résultat${r.length > 1 ? 's' : ''}</span><div style="display:flex;gap:8px"><button class="btn ghost sm" id="csv">Exporter en CSV</button><button class="btn ghost sm" id="clr">Tout effacer</button></div></div>
  <div class="table-wrap"><table><thead><tr><th>Date</th><th>Test</th><th>Résultat indicatif</th></tr></thead><tbody>${r.map(x => `<tr><td>${new Date(x.date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</td><td>${x.type === 'LETTERS' ? 'Lettres · ' + x.eyeLabel : 'Confort visuel'}</td><td>${x.type === 'LETTERS' ? 'Acuité ' + x.acuity.toFixed(1) : x.score + '/18 · ' + x.band}</td></tr>`).join('')}</tbody></table></div>`;
  $('#csv', el).onclick = () => { const rows = [['date', 'test', 'resultat'], ...r.map(x => [x.date, x.type, x.type === 'LETTERS' ? x.acuity : x.score])].map(a => a.join(';')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows], { type: 'text/csv' })); a.download = 'visioncare-resultats.csv'; a.click(); };
  $('#clr', el).onclick = () => { const bak = S.results; S.results = []; save(); historyPane(el); toast('Historique effacé', { label: 'Annuler', run: () => { S.results = bak; save(); historyPane(el); } }); };
}

/* ---------- CATALOGUE ---------- */
const FACETS = [['brands', 'brand', 'Marque'], ['shapes', 'shape', 'Forme'], ['colors', 'color', 'Couleur'], ['materials', 'material', 'Matière']];
function matches(g, f, skip) {
  if (f.q && !(`${g.name} ${g.brand} ${g.shape} ${g.color} ${g.material}`).toLowerCase().includes(f.q.toLowerCase())) return false;
  if (f.type && g.type !== f.type) return false;
  if (g.price_cents > f.max * 100) return false;
  for (const [k, p] of FACETS) if (k !== skip && f[k].length && !f[k].includes(g[p])) return false;
  return true;
}
function gcard(g, extra = '') {
  const on = S.compare.includes(g.id);
  return `<article class="gcard"><button class="pic" data-open="${g.id}" aria-label="Voir la fiche ${esc(g.name)}">${frameSVG(g)}</button><div class="body"><span class="brandline">${esc(g.brand)} · ${g.type === 'vue' ? 'Vue' : 'Soleil'}</span><h3 style="font-size:1.3rem;margin:0">${esc(g.name)}</h3><div><span class="tag">${esc(g.shape)}</span> <span class="tag">${esc(g.material)}</span></div>${extra}<div class="sw" role="group" aria-label="Couleurs disponibles">${uniq([g.color, 'noir', 'écaille', 'bleu', 'vert']).slice(0, 4).map(c => `<button type="button" data-sw="${g.id}|${c}" aria-label="Couleur ${c}" aria-pressed="${c === g.color}" style="background:${COLORS[c]}"></button>`).join('')}</div><div class="row"><span class="price">${money(g.price_cents)}</span><label class="cmp"><input type="checkbox" data-cmp="${g.id}" ${on ? 'checked' : ''}> Comparer</label></div></div></article>`;
}
function bindCards(root, rerender) {
  $$('[data-sw]', root).forEach(b => b.onclick = () => { const [id, c] = b.dataset.sw.split('|'); const g = S.glasses.find(x => x.id === id); const card = b.closest('.gcard'); $('.pic', card).innerHTML = frameSVG({ ...g, color: c }); $$('[data-sw]', card).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $$('[data-open]', root).forEach(b => b.onclick = () => detail(b.dataset.open));
  $$('[data-cmp]', root).forEach(c => c.onchange = () => {
    const id = c.dataset.cmp;
    if (c.checked) { if (S.compare.length >= 3) { c.checked = false; toast('Vous pouvez comparer 3 modèles au maximum. Retirez-en un d’abord.'); return; } S.compare.push(id); }
    else S.compare = S.compare.filter(x => x !== id);
    save(); drawTray();
  });
}
function drawTray() {
  let t = $('#tray'); if (!t) { t = document.createElement('div'); t.id = 'tray'; t.className = 'tray'; t.setAttribute('role', 'region'); t.setAttribute('aria-label', 'Comparateur'); document.body.append(t); }
  const n = S.compare.length; t.classList.toggle('show', n > 0 && /catalogue|recommandation/.test(location.hash));
  t.innerHTML = `<span>${n} modèle${n > 1 ? 's' : ''} sélectionné${n > 1 ? 's' : ''}</span><button class="btn sm" id="cmpgo" ${n < 2 ? 'disabled' : ''}>Comparer</button><button class="btn sm" style="background:transparent;color:#fff;border-color:#fff4" id="cmpclr">Vider</button>`;
  $('#cmpgo', t).onclick = compareModal; $('#cmpclr', t).onclick = () => { S.compare = []; save(); drawTray(); $$('[data-cmp]').forEach(c => c.checked = false); };
}
function detail(id) {
  const g = S.glasses.find(x => x.id === id); if (!g) return;
  openModal(`<div class="two" style="align-items:center"><div class="gcard" style="border:0"><div class="pic" style="cursor:default">${frameSVG(g)}</div></div><div><p class="eyebrow">${esc(g.brand)}</p><h2 style="font-size:2rem">${esc(g.name)}</h2><p class="price" style="font-size:1.4rem;font-weight:700">${money(g.price_cents)}</p>
  <dl style="display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:0 0 18px">${[['Type', g.type === 'vue' ? 'Lunettes de vue' : 'Lunettes de soleil'], ['Forme', g.shape], ['Couleur', g.color], ['Matière', g.material], ['Styles', g.styles.join(', ')]].map(([a, b]) => `<dt class="muted">${a}</dt><dd style="margin:0">${esc(cap(b))}</dd>`).join('')}</dl>
  <button class="btn" id="addc">${S.compare.includes(g.id) ? 'Retirer du comparateur' : 'Ajouter au comparateur'}</button></div></div>`);
  $('#addc').onclick = () => { if (S.compare.includes(g.id)) S.compare = S.compare.filter(x => x !== g.id); else if (S.compare.length < 3) S.compare.push(g.id); else return toast('Comparateur plein (3 modèles).'); save(); drawTray(); $('#modal-root').innerHTML = ''; render(); };
}
function compareModal() {
  const gs = S.compare.map(id => S.glasses.find(g => g.id === id)).filter(Boolean);
  const wt = { titane: 0, 'bio-acétate': 1, métal: 2, acétate: 3 };
  const rows = [['Prix', g => g.price_cents, g => money(g.price_cents), 'min'], ['Type', g => g.type, g => g.type === 'vue' ? 'Vue' : 'Soleil'], ['Forme', g => g.shape, g => cap(g.shape)], ['Matière (légèreté)', g => wt[g.material], g => cap(g.material), 'min'], ['Couleur', g => g.color, g => cap(g.color)], ['Styles', g => g.styles.join(), g => g.styles.join(', ')]];
  openModal(`<h2 style="font-size:1.8rem">Comparaison</h2><p class="muted">En vert : la meilleure valeur. En gris : identique pour tous.</p><div class="table-wrap"><table><thead><tr><th></th>${gs.map(g => `<th>${esc(g.name)}<br><small class="muted">${esc(g.brand)}</small></th>`).join('')}</tr></thead><tbody>${rows.map(([l, key, fmt, best]) => { const vals = gs.map(key), same = new Set(vals).size === 1, b = best && !same ? Math.min(...vals) : null; return `<tr><th scope="row">${l}</th>${gs.map((g, i) => `<td class="${same ? 'same' : vals[i] === b ? 'best' : ''}">${esc(fmt(g))}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`);
}
function catalogue(m) {
  const f = S.filters;
  m.innerHTML = `<div class="wrap page"><div class="page-head"><p class="eyebrow">Catalogue</p><h1 style="font-size:2.8rem">Trouvez votre monture.</h1></div>
  <div class="cols"><aside class="side" aria-label="Filtres"><div class="field"><label for="q">Rechercher</label><input id="q" type="search" placeholder="Nom, marque, forme…" value="${esc(f.q)}"></div>
  <div><h3>Type</h3><div class="seg" role="group" aria-label="Type">${[['', 'Tous'], ['vue', 'Vue'], ['soleil', 'Soleil']].map(([v, t]) => `<button data-type="${v}" aria-pressed="${f.type === v}">${t}</button>`).join('')}</div></div>
  <div><h3>Prix maximum : <span id="pv">${f.max} ${CUR}</span></h3><input id="pr" type="range" min="50" max="300" step="5" value="${f.max}" aria-label="Prix maximum"></div>
  <div id="facets" style="display:grid;gap:22px"></div><button class="btn ghost sm" id="reset">Réinitialiser les filtres</button></aside>
  <section><div class="toolbar"><p id="count" class="muted" style="margin:0" aria-live="polite"></p><label>Trier <select id="sort" style="width:auto;display:inline-block"><option value="relevance">Pertinence</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option><option value="name">Nom</option></select></label></div><div class="grid-cards" id="res"></div></section></div></div>`;
  $('#sort', m).value = f.sort;
  const upd = () => {
    $('#facets', m).innerHTML = FACETS.map(([k, p, label]) => { const vals = uniq(S.glasses.map(g => g[p])); return `<div><h3>${label}</h3><div class="chips">${vals.map(v => { const n = S.glasses.filter(g => g[p] === v && matches(g, f, k)).length; const on = f[k].includes(v); return `<button class="chip" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}" ${n === 0 && !on ? 'disabled' : ''}>${esc(cap(v))} <small>${n}</small></button>`; }).join('')}</div></div>`; }).join('');
    $$('#facets .chip', m).forEach(b => b.onclick = () => { const a = f[b.dataset.k], v = b.dataset.v; f[b.dataset.k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; save(); upd(); });
    let list = S.glasses.filter(g => matches(g, f));
    if (f.sort === 'asc') list.sort((a, b) => a.price_cents - b.price_cents); else if (f.sort === 'desc') list.sort((a, b) => b.price_cents - a.price_cents); else if (f.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    $('#count', m).textContent = `${list.length} monture${list.length > 1 ? 's' : ''}`;
    $('#res', m).innerHTML = list.length ? list.map(g => gcard(g)).join('') : empty('Aucune monture ne correspond. Élargissez votre budget ou retirez un filtre.');
    bindCards($('#res', m));
  };
  let tm; $('#q', m).oninput = e => { clearTimeout(tm); tm = setTimeout(() => { f.q = e.target.value; save(); upd(); }, 150); };
  $$('[data-type]', m).forEach(b => b.onclick = () => { f.type = b.dataset.type; $$('[data-type]', m).forEach(x => x.setAttribute('aria-pressed', x === b)); save(); upd(); });
  $('#pr', m).oninput = e => { f.max = +e.target.value; $('#pv', m).textContent = f.max + ' ' + CUR; save(); upd(); };
  $('#sort', m).onchange = e => { f.sort = e.target.value; save(); upd(); };
  $('#reset', m).onclick = () => { Object.assign(f, defaults().filters); save(); render(); };
  upd(); drawTray();
  return () => { const t = $('#tray'); if (t) t.classList.remove('show'); };
}

/* ---------- RECOMMANDATION ---------- */
const W = { budget: 30, shape: 25, color: 15, material: 15, brand: 10, style: 5 };
function scoreGlasses(g, p) {
  const B = p.budget * 100; let b, ex = false;
  if (!B) b = .5; else if (g.price_cents <= B) b = 1; else if (g.price_cents > 1.3 * B) { b = 0; ex = true; } else b = 1 - (g.price_cents - B) / (.3 * B);
  if (ex) return null;
  const c = (v, ch) => ch.length ? (ch.includes(v) ? 1 : 0) : .5;
  const parts = { budget: b, shape: c(g.shape, p.shapes), color: c(g.color, p.colors), material: c(g.material, p.materials), brand: c(g.brand, p.brands), style: p.styles.length ? g.styles.filter(s => p.styles.includes(s)).length / p.styles.length : .5 };
  const total = Math.round(100 * Object.keys(W).reduce((a, k) => a + W[k] * parts[k], 0) / Object.values(W).reduce((a, b) => a + b, 0));
  return { total, parts };
}
function explain(g, parts, p) {
  const pos = [], neg = [];
  if (p.budget && parts.budget === 1) pos.push(`${Math.round((p.budget * 100 - g.price_cents) / 100)} ${CUR} sous votre budget`);
  if (p.shapes.length && parts.shape === 1) pos.push(`Forme ${g.shape} comme demandé`);
  if (p.materials.length && parts.material === 1) pos.push(`Matière ${g.material}`);
  if (p.colors.length && parts.color === 1) pos.push(`Couleur ${g.color}`);
  if (p.brands.length && parts.brand === 1) pos.push(`Marque ${g.brand}`);
  if (p.styles.length && parts.style > 0) pos.push(`Style ${g.styles.filter(s => p.styles.includes(s)).join(', ')}`);
  if (p.budget && parts.budget < 1) neg.push(`${Math.round((g.price_cents - p.budget * 100) / 100)} ${CUR} au-dessus de votre budget`);
  if (p.colors.length && parts.color === 0) neg.push('Couleur différente de votre choix');
  if (p.shapes.length && parts.shape === 0) neg.push('Forme différente de votre choix');
  return { pos: pos.slice(0, 3), neg: neg.slice(0, 1) };
}
function reco(m) {
  const p = S.reco;
  const groups = [['styles', 'Style', ['classique', 'moderne', 'audacieux', 'minimaliste', 'sportif']], ['shapes', 'Forme', uniq(S.glasses.map(g => g.shape))], ['colors', 'Couleur', uniq(S.glasses.map(g => g.color))], ['materials', 'Matière', uniq(S.glasses.map(g => g.material))], ['brands', 'Marque', uniq(S.glasses.map(g => g.brand))]];
  m.innerHTML = `<div class="wrap page"><div class="page-head"><p class="eyebrow">Pour vous</p><h1 style="font-size:2.8rem">Des montures qui vous ressemblent.</h1><p>Réglez votre budget et vos préférences : le classement se met à jour en direct, avec les raisons de chaque choix.</p></div>
  <div class="cols"><aside class="side"><div class="field"><label for="bn">Budget</label><div style="display:grid;grid-template-columns:1fr 100px;gap:12px;align-items:center"><input type="range" id="br" min="50" max="300" step="5" value="${p.budget}" aria-label="Budget en curseur"><input type="number" id="bn" min="0" max="1000" value="${p.budget}" aria-label="Budget en ${CUR}"></div></div>
  ${groups.map(([k, l, vals]) => `<div><h3>${l}</h3><div class="chips">${vals.map(v => `<button class="chip" data-k="${k}" data-v="${esc(v)}" aria-pressed="${p[k].includes(v)}">${esc(cap(v))}</button>`).join('')}</div></div>`).join('')}
  <button class="btn ghost sm" id="rr">Effacer les préférences</button></aside><section><div class="grid-cards" id="rres"></div></section></div></div>`;
  const upd = () => {
    const out = S.glasses.map(g => { const s = scoreGlasses(g, p); return s && { g, ...s }; }).filter(Boolean).sort((a, b) => b.total - a.total || Math.abs(a.g.price_cents - p.budget * 100) - Math.abs(b.g.price_cents - p.budget * 100) || a.g.name.localeCompare(b.g.name, 'fr')).slice(0, 6);
    $('#rres', m).innerHTML = out.length ? out.map(({ g, total, parts }) => { const e = explain(g, parts, p); return gcard(g, `<div class="score" role="img" aria-label="Compatibilité ${total} %"><i style="width:${total}%"></i></div><p class="why"><strong>${total} % compatible</strong></p><details class="why"><summary style="cursor:pointer">Pourquoi ce choix ?</summary><ul>${e.pos.map(x => `<li>${esc(x)}</li>`).join('')}${e.neg.map(x => `<li>Compromis : ${esc(x)}</li>`).join('')}${!e.pos.length && !e.neg.length ? '<li>Sans préférence précise, classement par budget et popularité.</li>' : ''}</ul></details>`); }).join('') : empty('Aucune monture ne tient dans ce budget. Augmentez-le un peu : nous incluons jusqu’à 30 % au-dessus.');
    bindCards($('#rres', m)); drawTray();
  };
  const setB = v => { p.budget = +v || 0; $('#br', m).value = p.budget; $('#bn', m).value = p.budget; save(); upd(); };
  $('#br', m).oninput = e => setB(e.target.value); $('#bn', m).oninput = e => setB(e.target.value);
  $$('.chip', m).forEach(b => b.onclick = () => { const a = p[b.dataset.k], v = b.dataset.v; p[b.dataset.k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; b.setAttribute('aria-pressed', p[b.dataset.k].includes(v)); save(); upd(); });
  $('#rr', m).onclick = () => { S.reco = defaults().reco; save(); render(); };
  upd();
  return () => { const t = $('#tray'); if (t) t.classList.remove('show'); };
}

/* ---------- ADMINISTRATION ---------- */
if (!S.brands) S.brands = uniq(S.glasses.map(g => g.brand));
function admin(m) {
  let tab = 'glasses', q = '';
  const draw = () => {
    m.innerHTML = `<div class="wrap page"><div class="page-head"><p class="eyebrow">Administration</p><h1 style="font-size:2.8rem">Gérer le catalogue.</h1></div><div class="tabs">${[['glasses', 'Lunettes'], ['brands', 'Marques'], ['stats', 'Statistiques']].map(([k, t]) => `<button class="chip" data-t="${k}" aria-pressed="${tab === k}">${t}</button>`).join('')}</div><div id="pane"></div></div>`;
    $$('[data-t]', m).forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
    ({ glasses: aGlasses, brands: aBrands, stats: aStats })[tab]($('#pane', m));
  };
  function aGlasses(el) {
    const list = S.glasses.filter(g => !q || `${g.name} ${g.brand}`.toLowerCase().includes(q.toLowerCase()));
    el.innerHTML = `<div class="toolbar"><input type="search" id="aq" placeholder="Filtrer par nom ou marque" value="${esc(q)}" style="max-width:320px"><button class="btn" id="new">Ajouter une monture</button></div>
    ${list.length ? `<div class="table-wrap"><table><thead><tr><th>Nom</th><th>Marque</th><th>Type</th><th>Forme</th><th>Prix</th><th>Stock</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${list.map(g => `<tr><td><strong>${esc(g.name)}</strong></td><td>${esc(g.brand)}</td><td>${g.type}</td><td>${esc(g.shape)}</td><td>${money(g.price_cents)}</td><td>${g.in_stock === false ? 'Rupture' : 'En stock'}</td><td><div class="row-actions"><button class="btn ghost sm" data-ed="${g.id}">Modifier</button><button class="btn ghost sm" data-del="${g.id}">Supprimer</button></div></td></tr>`).join('')}</tbody></table></div>` : empty('Aucune monture. Ajoutez-en une pour commencer.')}`;
    $('#aq', el).oninput = e => { q = e.target.value; const pos = e.target.selectionStart; aGlasses(el); const n = $('#aq', el); n.focus(); n.setSelectionRange(pos, pos); };
    $('#new', el).onclick = () => form();
    $$('[data-ed]', el).forEach(b => b.onclick = () => form(b.dataset.ed));
    $$('[data-del]', el).forEach(b => b.onclick = () => {
      const i = S.glasses.findIndex(g => g.id === b.dataset.del), g = S.glasses[i]; S.glasses.splice(i, 1); S.compare = S.compare.filter(x => x !== g.id); save(); aGlasses(el);
      toast(`« ${g.name} » supprimée`, { label: 'Annuler', run: () => { S.glasses.splice(i, 0, g); save(); aGlasses(el); } });
    });
  }
  function form(id) {
    const g = S.glasses.find(x => x.id === id) || { name: '', brand: S.brands[0], type: 'vue', shape: 'ronde', color: 'noir', material: 'acétate', price_cents: 12000, styles: [], in_stock: true };
    const opt = (arr, v) => arr.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
    openModal(`<h2 style="font-size:1.8rem">${id ? 'Modifier' : 'Ajouter'} une monture</h2><div class="two"><form id="gf" novalidate>
    <div class="field"><label for="n">Nom</label><input id="n" type="text" value="${esc(g.name)}"><span class="err" id="ne"></span></div>
    <div class="field"><label for="b">Marque</label><select id="b">${opt(S.brands, g.brand)}</select></div>
    <div class="field"><label for="t">Type</label><select id="t">${opt(['vue', 'soleil'], g.type)}</select></div>
    <div class="field"><label for="s">Forme</label><select id="s">${opt(['ronde', 'ovale', 'carrée', 'rectangulaire', 'papillon', 'aviateur'], g.shape)}</select></div>
    <div class="field"><label for="c">Couleur</label><select id="c">${opt(Object.keys(COLORS), g.color)}</select></div>
    <div class="field"><label for="mt">Matière</label><select id="mt">${opt(['acétate', 'bio-acétate', 'métal', 'titane'], g.material)}</select></div>
    <div class="field"><label for="p">Prix (${CUR})</label><input id="p" type="number" min="0" value="${g.price_cents / 100}"><span class="err" id="pe"></span></div>
    <div class="field"><label class="cmp"><input type="checkbox" id="st" ${g.in_stock !== false ? 'checked' : ''}> En stock</label></div>
    <button class="btn" type="submit">Enregistrer</button></form><div><p class="label">Aperçu en direct</p><div id="pv" class="gcard"></div></div></div>`);
    const read = () => ({ ...g, name: $('#n').value.trim(), brand: $('#b').value, type: $('#t').value, shape: $('#s').value, color: $('#c').value, material: $('#mt').value, price_cents: Math.round((+$('#p').value || 0) * 100), in_stock: $('#st').checked });
    const pv = () => { const d = read(); $('#pv').innerHTML = `<div class="pic" style="cursor:default">${frameSVG(d)}</div><div class="body"><span class="brandline">${esc(d.brand)}</span><h3 style="margin:0;font-size:1.3rem">${esc(d.name || 'Nom de la monture')}</h3><span class="price">${money(d.price_cents)}</span></div>`; };
    $$('#gf input, #gf select').forEach(x => x.addEventListener('input', pv)); pv();
    $('#gf').onsubmit = e => {
      e.preventDefault(); const d = read();
      $('#ne').textContent = d.name ? '' : 'Donnez un nom à la monture.'; $('#pe').textContent = d.price_cents > 0 ? '' : 'Saisissez un prix supérieur à 0.';
      if (!d.name || d.price_cents <= 0) return;
      if (id) Object.assign(S.glasses.find(x => x.id === id), d); else S.glasses.unshift({ ...d, id: 'g' + Date.now(), styles: d.styles });
      save(); $('#modal-root').innerHTML = ''; toast('Enregistré'); draw();
    };
  }
  function aBrands(el) {
    el.innerHTML = `<form class="toolbar" id="bf"><input id="bn" type="text" placeholder="Nom de la marque" style="max-width:320px" aria-label="Nom de la nouvelle marque"><button class="btn" type="submit">Ajouter la marque</button></form>
    <div class="table-wrap"><table><thead><tr><th>Marque</th><th>Montures</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${S.brands.map(b => `<tr><td><strong>${esc(b)}</strong></td><td>${S.glasses.filter(g => g.brand === b).length}</td><td><button class="btn ghost sm" data-b="${esc(b)}">Supprimer</button></td></tr>`).join('')}</tbody></table></div>`;
    $('#bf', el).onsubmit = e => { e.preventDefault(); const v = $('#bn', el).value.trim(); if (!v) return toast('Saisissez le nom de la marque.'); if (S.brands.includes(v)) return toast('Cette marque existe déjà.'); S.brands.push(v); save(); aBrands(el); toast('Marque ajoutée'); };
    $$('[data-b]', el).forEach(b => b.onclick = () => { const n = S.glasses.filter(g => g.brand === b.dataset.b).length; if (n) return toast(`Impossible : ${n} monture${n > 1 ? 's' : ''} utilisent cette marque. Réaffectez-les d’abord.`); S.brands = S.brands.filter(x => x !== b.dataset.b); save(); aBrands(el); toast('Marque supprimée'); });
  }
  function aStats(el) {
    const by = k => { const c = {}; S.glasses.forEach(g => c[g[k]] = (c[g[k]] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
    const bars = (arr) => { const mx = Math.max(1, ...arr.map(x => x[1])); return `<div class="bars">${arr.map(([k, v]) => `<div class="bar-row"><span>${esc(cap(k))}</span><span class="track"><i style="width:${v / mx * 100}%"></i></span><strong>${v}</strong></div>`).join('')}</div>`; };
    const med = t => { const a = S.glasses.filter(g => g.type === t).map(g => g.price_cents).sort((x, y) => x - y); return a.length ? money(a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2) : '—'; };
    const lt = S.results.filter(r => r.type === 'LETTERS'), band = [lt.filter(r => r.acuity < .5).length, lt.filter(r => r.acuity >= .5 && r.acuity < .8).length, lt.filter(r => r.acuity >= .8).length];
    el.innerHTML = `<div class="stats"><div class="stat"><div class="n">${S.glasses.length}</div>montures</div><div class="stat"><div class="n">${S.brands.length}</div>marques</div><div class="stat"><div class="n">${med('vue')}</div>prix médian · vue</div><div class="stat"><div class="n">${med('soleil')}</div>prix médian · soleil</div><div class="stat"><div class="n">${S.results.length}</div>tests (cet appareil)</div></div>
    <div class="two"><section class="card"><h3>Montures par marque</h3>${bars(by('brand'))}</section><section class="card"><h3>Montures par forme</h3>${bars(by('shape'))}</section><section class="card"><h3>Montures par matière</h3>${bars(by('material'))}</section>
    <section class="card"><h3>Acuité indicative (tests de lettres)</h3>${lt.length >= 5 ? bars([['< 0,5', band[0]], ['0,5 – 0,7', band[1]], ['≥ 0,8', band[2]]]) : '<p class="muted">Statistiques masquées sous 5 tests, pour protéger l’anonymat des personnes.</p>'}</section></div>`;
  }
  draw();
}

/* ---------- ASSISTANT (démo locale : remplacer reply() par l'appel SSE du backend) ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ALIASES = { cornea: ['cornee'], iris: ['iris'], pupil: ['pupille'], lens: ['cristallin'], retina: ['retine'], optic_nerve: ['nerf optique'], sclera: ['sclere', 'blanc de l'] };
function reply(text) {
  const t = norm(text);
  if (/(perte brutale|soudain|eclair|voile noir|douleur (intense|forte|vive)|traumatisme|coup dans l)/.test(t)) return { text: 'Ces signes demandent un avis rapide : consultez un professionnel de la vue ou les urgences sans attendre. Je ne peux pas évaluer cette situation à distance.', links: [] };
  if (/(diagnostic|suis[- ]je (myope|hypermetrope)|maladie|traitement|medicament|collyre|glaucome|cataracte)/.test(t)) return { text: 'Je ne peux pas poser de diagnostic ni conseiller un traitement. Un ophtalmologiste ou un opticien pourra examiner vos yeux. Je peux en revanche vous expliquer comment fonctionne l’œil ou ce que mesurent nos tests indicatifs.', links: [['/tests', 'Voir les tests']] };
  for (const p of PARTS) if ((ALIASES[p.id] || []).some(a => t.includes(a))) return { text: `${p.role} ${p.fact}`, links: [['/oeil-3d', 'Voir en 3D']], source: `Fiche : ${p.name}` };
  const budget = (t.match(/(\d{2,4})\s*(€|euro|eur)/) || [])[1];
  const shapes = ['ronde', 'ovale', 'carree', 'rectangulaire', 'papillon', 'aviateur'].filter(s => t.includes(s)).map(s => s === 'carree' ? 'carrée' : s);
  const mats = ['titane', 'bio-acetate', 'acetate', 'metal'].filter(s => t.includes(s)).map(s => ({ 'bio-acetate': 'bio-acétate', acetate: 'acétate', metal: 'métal' }[s] || s));
  const sun = /(soleil|solaire)/.test(t), isP = /(lunette|monture|cherche|propose|recommand|conseille)/.test(t) || budget || shapes.length;
  if (isP) {
    const p = { budget: budget ? +budget : 0, shapes, colors: [], materials: mats, brands: [], styles: [] };
    const out = S.glasses.filter(g => !(sun && g.type !== 'soleil') && !(/vue|correcti/.test(t) && !sun && g.type !== 'vue')).map(g => { const s = scoreGlasses(g, p); return s && { g, ...s }; }).filter(Boolean).sort((a, b) => b.total - a.total || a.g.price_cents - b.g.price_cents).slice(0, 3);
    if (!out.length) return { text: 'Je ne trouve rien dans ce budget. Voulez-vous l’augmenter un peu ?', links: [['/catalogue', 'Parcourir le catalogue']] };
    return { text: `Voici ${out.length} proposition${out.length > 1 ? 's' : ''}${budget ? ` autour de ${budget} ${CUR}` : ''}. Affinez dans « Pour vous » pour voir les raisons détaillées.`, cards: out.map(o => o.g), links: [['/recommandation', 'Affiner mes préférences']] };
  }
  if (/(test|acuite|resultat|lettre|confort)/.test(t)) { const l = S.results[0]; return { text: `Nos tests sont indicatifs : la lecture de lettres estime une acuité, le questionnaire mesure votre confort. Ils ne remplacent pas un examen.${l ? ` Votre dernier résultat date du ${new Date(l.date).toLocaleDateString('fr-FR')}.` : ''}`, links: [['/tests', 'Passer un test'], ['/tableau-de-bord', 'Mes résultats']], source: 'Fiche : Tests visuels' }; }
  if (/(comment|ou |utiliser|application|page|comparer|compare)/.test(t)) return { text: 'Quatre espaces : l’œil en 3D, les tests, le catalogue (avec comparaison de 3 modèles) et « Pour vous » pour un classement selon votre budget.', links: [['/oeil-3d', 'Œil 3D'], ['/catalogue', 'Catalogue'], ['/recommandation', 'Pour vous']] };
  return { text: 'Je peux expliquer l’anatomie de l’œil, vos tests, ou vous aider à choisir des lunettes. Essayez par exemple : « lunettes rondes à moins de 150 € ».', links: [] };
}
function mountChat() {
  const root = $('#chat-root');
  root.innerHTML = `<button class="fab" id="fab" aria-expanded="false" aria-controls="chat" aria-label="Ouvrir l’assistant">${I.chat}</button>
  <section class="chat" id="chat" aria-label="Assistant VisionCare"><header><strong>Assistant VisionCare</strong><small>Informations générales, pas de diagnostic</small></header><div class="msgs" id="msgs" aria-live="polite"></div>
  <div class="suggest" id="sug"></div><form id="cform"><label class="sr" for="cin">Votre question</label><input id="cin" type="text" maxlength="500" autocomplete="off" placeholder="Posez une question…"><button class="btn sm" type="submit">Envoyer</button></form><p class="disc">Réponses générées : vérifiez auprès d’un professionnel de la vue.</p></section>`;
  const box = $('#msgs'), chat = $('#chat'), fab = $('#fab'), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const add = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; box.append(d); box.scrollTop = box.scrollHeight; return d; };
  add('bot', 'Bonjour ! Je réponds à vos questions sur l’œil, les tests et le choix de lunettes.');
  $('#sug').innerHTML = ['Comment fonctionne le cristallin ?', 'Lunettes rondes à moins de 150 €', 'Que mesure le test de lettres ?'].map(s => `<button class="chip" type="button">${s}</button>`).join('');
  fab.onclick = () => { const o = chat.classList.toggle('open'); fab.setAttribute('aria-expanded', o); if (o) $('#cin').focus(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && chat.classList.contains('open')) { chat.classList.remove('open'); fab.setAttribute('aria-expanded', 'false'); fab.focus(); } });
  const ask = q => {
    q = q.trim(); if (!q) return; add('me', esc(q)); $('#sug').innerHTML = '';
    const typing = add('bot', '<span class="dots"><span></span><span></span><span></span></span>'); const r = reply(q);
    setTimeout(() => {
      const words = r.text.split(' '); typing.innerHTML = ''; let i = 0; const span = document.createElement('span'); typing.append(span);
      const finish = () => {
        let extra = ''; if (r.source) extra += `<div class="muted" style="font-size:.8rem;margin-top:6px">Source : ${esc(r.source.replace('Fiche : ', ''))}</div>`;
        typing.insertAdjacentHTML('beforeend', extra);
        (r.cards || []).forEach(g => { const b = document.createElement('button'); b.className = 'mini'; b.innerHTML = `<span>${frameSVG(g)}</span><span><strong>${esc(g.name)}</strong> · ${money(g.price_cents)}<br><small class="muted">${esc(g.brand)}, ${esc(g.shape)}</small></span>`; b.onclick = () => { go('/catalogue'); setTimeout(() => detail(g.id), 80); }; typing.append(b); });
        if (r.links && r.links.length) { const d = document.createElement('div'); d.className = 'links'; d.innerHTML = r.links.map(([h, t]) => `<a class="btn soft sm" href="#${h}">${t}</a>`).join(''); typing.append(d); }
        box.scrollTop = box.scrollHeight;
      };
      if (reduced) { span.textContent = r.text; return finish(); }
      const iv = setInterval(() => { span.textContent += (i ? ' ' : '') + words[i++]; box.scrollTop = box.scrollHeight; if (i >= words.length) { clearInterval(iv); finish(); } }, 28);
    }, reduced ? 0 : 450);
  };
  $('#cform').onsubmit = e => { e.preventDefault(); const v = $('#cin').value; $('#cin').value = ''; ask(v); };
  $('#sug').addEventListener('click', e => { if (e.target.matches('.chip')) ask(e.target.textContent); });
}

/* ---------- Démarrage ---------- */
mountChat(); render(); drawTray();
window.addEventListener('hashchange', drawTray);
})();
