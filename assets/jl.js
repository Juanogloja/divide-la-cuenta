/* Juano Labs · utilidades compartidas · @diegx_xd_gl
   Inyecta cabecera y pie, y ofrece JL.toast, JL.confetti, JL.share, JL.copy,
   JL.download, JL.storyCard y JL.shareImage. */
(function () {
  'use strict';
  const HANDLE = 'diegx_xd_gl';
  const IG = 'https://www.instagram.com/' + HANDLE + '/';
  const GH_USER = 'Juanogloja';
  const SITE = 'https://juanogloja.github.io/';
  const HUB = SITE + 'juano/';
  const body = document.body;
  const repo = body.dataset.repo || '';
  const here = repo ? SITE + repo + '/' : location.href;

  const FALLBACK = [
    { repo: 'a-que-suena', emoji: '🎧', name: '¿A qué suena?', desc: 'Adivina paisajes sonoros de Ecuador' },
    { repo: 'foto-lista', emoji: '🖼️', name: 'Foto Lista', desc: 'Recorta fotos para IG en segundos' },
    { repo: 'portada-express', emoji: '✨', name: 'Portada Express', desc: 'Diseña portadas y posts' },
    { repo: 'reto-en-15', emoji: '🎬', name: 'Reto en 15', desc: 'Guiones de reels al instante' },
    { repo: 'paleta-pro', emoji: '🎨', name: 'Paleta Pro', desc: 'Paletas con contraste real' },
    { repo: 'qr-directo', emoji: '🔳', name: 'QR Directo', desc: 'QR con estilo y tu logo' },
    { repo: 'memoria-relampago', emoji: '⚡', name: 'Memoria Relámpago', desc: '¿Hasta qué nivel llegas?' },
    { repo: 'foco-25', emoji: '⏱️', name: 'Foco 25', desc: 'Pomodoro con ruido ambiente' },
    { repo: 'divide-la-cuenta', emoji: '🧾', name: 'Divide la Cuenta', desc: 'Cuentas claras al centavo' },
    { repo: 'mini-catalogo', emoji: '🛍️', name: 'Mini Catálogo', desc: 'Tu tienda en un HTML' },
    { repo: 'glowfold-studio', emoji: '🪽', name: 'Glowfold Studio', desc: 'Efectos con tus manos' }
  ];

  const icon = {
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    gh: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"/></svg>',
    star: '★'
  };

  /* ---------- cabecera ---------- */
  const top = document.createElement('header');
  top.className = 'jl-top';
  top.innerHTML =
    '<div class="wrap"><a class="jl-brand" href="' + HUB + '"><span class="jl-logo">JL</span><span>Juano Labs<small>un proyecto nuevo cada día</small></span></a>' +
    '<nav class="jl-nav">' +
    (repo ? '<a class="jl-gh" href="https://github.com/' + GH_USER + '/' + repo + '" target="_blank" rel="noopener">' + icon.gh + '<span>Estrella</span></a>' : '') +
    '<a class="jl-ig" href="' + IG + '" target="_blank" rel="noopener">' + icon.ig + '@' + HANDLE + '</a></nav></div>';
  body.prepend(top);

  /* ---------- pie ---------- */
  const foot = document.createElement('footer');
  foot.className = 'wrap';
  foot.innerHTML =
    '<section class="jl-cta" aria-labelledby="jl-cta-t">' +
    '<h3 id="jl-cta-t">¿Te sirvió? Hay uno nuevo cada día.</h3>' +
    '<p>Sígueme en Instagram para ver cada proyecto nuevo, retos y trucos. Si haces algo con esta herramienta, etiquétame en tu historia: <b>@' + HANDLE + '</b> y la comparto.</p>' +
    '<div class="row"><a class="btn big jl-ig" href="' + IG + '" target="_blank" rel="noopener">' + icon.ig + ' Seguir a @' + HANDLE + '</a>' +
    (repo ? '<a class="btn big ghost" href="https://github.com/' + GH_USER + '/' + repo + '" target="_blank" rel="noopener">' + icon.star + ' Dar estrella en GitHub</a>' : '') +
    '<button class="btn big ghost" type="button" data-jl-share>Compartir</button></div></section>' +
    '<div class="jl-more"><h4>Más proyectos de Juano Labs</h4><div class="jl-rail"></div></div>' +
    '<div class="jl-foot"><span>Hecho por <a href="' + IG + '" target="_blank" rel="noopener">@' + HANDLE + '</a> · Código abierto en <a href="https://github.com/' + GH_USER + '" target="_blank" rel="noopener">GitHub</a></span>' +
    '<span>Todo se procesa en tu navegador. Nada se sube.</span></div>';
  body.append(foot);
  foot.querySelector('[data-jl-share]').addEventListener('click', () =>
    JL.share({ title: document.title, text: 'Mira esta herramienta gratis de @' + HANDLE, url: here }));

  function renderRail(list) {
    const rail = foot.querySelector('.jl-rail');
    rail.replaceChildren(...list.filter(p => p.repo !== repo).map(p => {
      const a = document.createElement('a');
      a.href = p.url || SITE + p.repo + '/';
      const em = document.createElement('em'); em.textContent = p.emoji || '✨';
      const b = document.createElement('b'); b.textContent = p.name;
      const s = document.createElement('span'); s.textContent = p.desc || '';
      a.append(em, b, s);
      return a;
    }));
  }
  if (body.dataset.rail === 'off') foot.querySelector('.jl-more').remove();
  else renderRail(FALLBACK);
  if (body.dataset.rail !== 'off' && location.hostname.endsWith('github.io')) fetch(HUB + 'projects.json', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : Promise.reject()))
    .then(d => { if (Array.isArray(d.projects) && d.projects.length) renderRail(d.projects); })
    .catch(() => {});

  /* ---------- utilidades ---------- */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'jl-toast'; toastEl.setAttribute('role', 'status'); body.append(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2600);
  }

  function confetti(n = 140) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas');
    c.className = 'jl-confetti';
    const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    body.append(c);
    const ctx = c.getContext('2d');
    const colors = ['#ff3d81', '#ffa53b', '#8b5cff', '#2de2e6', '#b8ff5c', '#ffd76a'];
    const ps = Array.from({ length: n }, () => ({
      x: c.width / 2 + (Math.random() - .5) * c.width * .3, y: c.height * .35,
      vx: (Math.random() - .5) * 26 * dpr, vy: (Math.random() * -22 - 6) * dpr,
      s: (6 + Math.random() * 8) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .4,
      c: colors[(Math.random() * colors.length) | 0]
    }));
    let f = 0;
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of ps) {
        p.vy += .7 * dpr; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      }
      if (++f < 160) requestAnimationFrame(tick); else c.remove();
    })();
  }

  async function copy(text, okMsg = 'Copiado ✓') {
    try { await navigator.clipboard.writeText(text); toast(okMsg); return true; }
    catch {
      const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      body.append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch {}
      t.remove(); toast(ok ? okMsg : 'No se pudo copiar'); return ok;
    }
  }

  async function share({ title, text, url }) {
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    copy([text, url].filter(Boolean).join('\n'), 'Enlace copiado, pégalo donde quieras ✓');
  }

  function toBlob(canvas, type = 'image/png', q = .95) {
    return new Promise((res, rej) => canvas.toBlob(b => (b ? res(b) : rej(new Error('blob'))), type, q));
  }

  async function download(src, name) {
    const blob = src instanceof Blob ? src : await toBlob(src, name.endsWith('.jpg') ? 'image/jpeg' : 'image/png');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Descargado: ' + name);
  }

  async function shareImage(canvas, name, text) {
    const blob = await toBlob(canvas);
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: (text || '') + ' @' + HANDLE }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    download(blob, name);
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrapText(ctx, text, x, y, maxW, lh, maxLines = 4) {
    const words = String(text).split(/\s+/); let line = '', lines = [];
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    lines = lines.slice(0, maxLines);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    return lines.length * lh;
  }

  /* Tarjeta 1080x1920 lista para historia de IG, con tu @ siempre visible. */
  function storyCard(o = {}) {
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'); const F = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    ctx.fillStyle = '#09080f'; ctx.fillRect(0, 0, W, H);
    const blob = (x, y, r, col) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    blob(150, 200, 900, o.c1 || 'rgba(139,92,255,.55)'); blob(1000, 600, 800, o.c2 || 'rgba(255,61,129,.45)'); blob(600, 1900, 1000, o.c3 || 'rgba(255,165,59,.35)');
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    let y = o.draw ? 240 : 420;
    if (o.kicker) { ctx.font = '700 40px ' + F; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText(o.kicker.toUpperCase(), W / 2, y); y += 70; }
    if (o.emoji) { ctx.font = '220px ' + F; ctx.fillText(o.emoji, W / 2, y + 220); y += 300; }
    if (o.title) { ctx.fillStyle = '#fff'; ctx.font = '900 92px ' + F; y += wrapText(ctx, o.title, W / 2, y + 60, 920, 100, 3) + 30; }
    if (o.draw) { const box = { x: 90, y: y + 20, w: 900, h: o.drawH || 700 }; ctx.save(); o.draw(ctx, box, { rr, wrapText, F }); ctx.restore(); y = box.y + box.h + 40; }
    if (o.value) {
      const g = ctx.createLinearGradient(200, 0, 880, 0); g.addColorStop(0, '#ff3d81'); g.addColorStop(.6, '#ffa53b'); g.addColorStop(1, '#ffd76a');
      ctx.fillStyle = g; ctx.font = '900 ' + (o.valueSize || 230) + 'px ' + F; ctx.fillText(o.value, W / 2, y + (o.valueSize || 230)); y += (o.valueSize || 230) + 60;
    }
    if (o.sub) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '600 50px ' + F; wrapText(ctx, o.sub, W / 2, y + 40, 900, 64, 4); }
    // pie con tu @
    const pw = 640, ph = 120, px = (W - pw) / 2, py = H - 300;
    const ig = ctx.createLinearGradient(px, 0, px + pw, 0); ig.addColorStop(0, '#f9ce34'); ig.addColorStop(.45, '#ee2a7b'); ig.addColorStop(1, '#6228d7');
    ctx.fillStyle = ig; rr(ctx, px, py, pw, ph, 60); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 54px ' + F; ctx.fillText('@' + HANDLE, W / 2, py + 78);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.font = '600 38px ' + F;
    ctx.fillText(o.cta || 'Pruébalo gratis: ' + here.replace('https://', ''), W / 2, py + 200);
    return c;
  }

  window.JL = { HANDLE, IG, HUB, here, toast, confetti, copy, share, download, shareImage, storyCard, rr, wrapText };
})();
