'use strict';
/* Divide la Cuenta · Juano Labs · @diegx_xd_gl — cálculos en centavos enteros (BigInt). */
const $ = id => document.getElementById(id);
const AV = ['🦊', '🐼', '🐸', '🦁', '🐙', '🐵', '🐯', '🐨', '🦄', '🐧', '🐶', '🐱'];
const COL = ['#ffa53b', '#2de2e6', '#3ef0a1', '#ffd76a', '#ff9be3', '#8b5cff', '#ff3d81', '#b8ff5c'];
let modo = 'igual', propina = 0, sigId = 1;
const personas = [], items = [];

function nuevaPersona(nombre) {
  const id = sigId++; const i = personas.length;
  personas.push({ id, nombre: nombre || '', partes: 1, av: AV[i % AV.length], c: COL[i % COL.length] });
  items.forEach(it => it.quien.add(id));
}
function nuevoItem(nombre = '', precio = '') { items.push({ id: sigId++, nombre, precio, quien: new Set(personas.map(p => p.id)) }); }

/* ---------- dinero ---------- */
function centavos(v, campo, opcional) {
  const s = String(v).trim().replace(/\s/g, '');
  if (!s) { if (opcional) return 0n; throw new Error(campo + ': escribe un monto.'); }
  if (!/^\d{1,9}(?:[.,]\d{1,2})?$/.test(s)) throw new Error(campo + ': usa números con hasta 2 decimales (ej. 12.50).');
  const [e, d = ''] = s.split(/[.,]/); return BigInt(e) * 100n + BigInt(d.padEnd(2, '0'));
}
function pct(v, campo) {
  const s = String(v).trim().replace(',', '.'); if (!s) return 0;
  const n = Number(s); if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error(campo + ': entre 0 y 100.'); return Math.round(n * 100);
}
/* reparte `total` según pesos con el método del mayor residuo: la suma cuadra exacto */
function repartir(total, pesos) {
  const W = pesos.reduce((a, b) => a + b, 0n); if (W === 0n) return pesos.map(() => 0n);
  const base = pesos.map(w => (total * w) / W), resto = pesos.map((w, i) => (total * w) - base[i] * W);
  let falta = total - base.reduce((a, b) => a + b, 0n);
  const orden = resto.map((r, i) => [r, i]).sort((a, b) => (b[0] > a[0] ? 1 : b[0] < a[0] ? -1 : a[1] - b[1]));
  for (let k = 0; falta > 0n; k++, falta--) base[orden[k % orden.length][1]]++;
  return base;
}
const fmt = c => new Intl.NumberFormat('es', { style: 'currency', currency: $('moneda').value, minimumFractionDigits: $('moneda').value === 'CLP' ? 0 : 2 }).format(Number(c) / 100);

/* ---------- cálculo ---------- */
let ultimo = null;
function calcular() {
  $('error').hidden = true;
  try {
    if (!personas.length) throw new Error('Añade al menos una persona.');
    const ivaB = BigInt(pct($('iva').value, 'IVA')), servB = BigInt(pct($('servicio').value, 'Servicio')), propB = BigInt(propina * 100);
    let porPersona, sub;
    if (modo === 'igual') {
      sub = centavos($('subtotal').value, 'Subtotal');
      porPersona = repartir(sub, personas.map(p => BigInt(Math.max(0, p.partes | 0))));
    } else {
      porPersona = personas.map(() => 0n); sub = 0n;
      items.forEach((it, k) => {
        const precio = centavos(it.precio, it.nombre || 'Ítem ' + (k + 1), true); sub += precio;
        const quien = personas.map(p => (it.quien.has(p.id) ? 1n : 0n));
        if (precio && !quien.some(Boolean)) throw new Error('“' + (it.nombre || 'Ítem ' + (k + 1)) + '” no tiene a nadie asignado.');
        repartir(precio, quien).forEach((v, i) => (porPersona[i] += v));
      });
      if (!sub) throw new Error('Añade al menos un ítem con precio.');
    }
    // extras redondeados sobre el subtotal y repartidos proporcionalmente (cuadra al centavo)
    const extra = (sub * (ivaB + servB + propB) + 5000n) / 10000n;
    // partes iguales: se reparte el total final por partes (lo más parejo posible);
    // por consumo: los extras se reparten en proporción a lo que consumió cada uno.
    const finales = modo === 'igual'
      ? repartir(sub + extra, personas.map(p => BigInt(Math.max(0, p.partes | 0))))
      : (() => { const ex = repartir(extra, porPersona); return porPersona.map((v, i) => v + ex[i]); })();
    ultimo = { sub, extra, total: sub + extra, finales };
    $('tSub').textContent = fmt(sub); $('tExt').textContent = fmt(extra); $('tTot').textContent = fmt(sub + extra);
    $('resultado').replaceChildren(...personas.map((p, i) => {
      const r = document.createElement('div'); r.className = 'r';
      const n = document.createElement('span'); n.className = 'n';
      const av = document.createElement('span'); av.className = 'av'; av.style.setProperty('--c', p.c); av.textContent = p.av;
      n.append(av, document.createTextNode(p.nombre || 'Persona ' + (i + 1)));
      const b = document.createElement('b'); b.textContent = fmt(finales[i]); r.append(n, b); return r;
    }));
  } catch (e) { ultimo = null; $('error').textContent = e.message; $('error').hidden = false; $('resultado').replaceChildren(); ['tSub', 'tExt', 'tTot'].forEach(id => ($(id).textContent = '—')); }
}

/* ---------- UI ---------- */
function pintarPersonas() {
  $('personas').replaceChildren(...personas.map((p, i) => {
    const d = document.createElement('div'); d.className = 'person';
    const av = document.createElement('button'); av.type = 'button'; av.className = 'av'; av.style.setProperty('--c', p.c); av.textContent = p.av; av.setAttribute('aria-label', 'Cambiar avatar');
    av.onclick = () => { p.av = AV[(AV.indexOf(p.av) + 1) % AV.length]; pintarTodo(); };
    const n = document.createElement('input'); n.value = p.nombre; n.placeholder = 'Persona ' + (i + 1); n.maxLength = 24; n.setAttribute('aria-label', 'Nombre');
    n.oninput = () => { p.nombre = n.value; pintarItems(); calcular(); };
    const s = document.createElement('input'); s.className = 'sh'; s.type = 'number'; s.min = 1; s.max = 20; s.value = p.partes; s.setAttribute('aria-label', 'Partes de ' + (p.nombre || 'persona ' + (i + 1)));
    s.hidden = modo !== 'igual'; s.oninput = () => { p.partes = Math.max(1, Math.min(20, Number(s.value) || 1)); calcular(); };
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Quitar');
    x.onclick = () => { if (personas.length > 1) { personas.splice(personas.indexOf(p), 1); items.forEach(it => it.quien.delete(p.id)); pintarTodo(); } };
    d.append(av, n, s, x); return d;
  }));
}
function pintarItems() {
  $('items').replaceChildren(...items.map((it, k) => {
    const d = document.createElement('div'); d.className = 'item';
    const n = document.createElement('input'); n.className = 'in'; n.placeholder = 'Ítem ' + (k + 1); n.value = it.nombre; n.maxLength = 30; n.setAttribute('aria-label', 'Nombre del ítem');
    n.oninput = () => { it.nombre = n.value; calcular(); };
    const p = document.createElement('input'); p.className = 'in'; p.placeholder = '0.00'; p.inputMode = 'decimal'; p.value = it.precio; p.setAttribute('aria-label', 'Precio');
    p.oninput = () => { it.precio = p.value; calcular(); };
    const x = document.createElement('button'); x.type = 'button'; x.className = 'btn sm ghost'; x.textContent = '✕'; x.setAttribute('aria-label', 'Quitar ítem');
    x.onclick = () => { items.splice(items.indexOf(it), 1); pintarItems(); calcular(); };
    const w = document.createElement('div'); w.className = 'who';
    personas.forEach((pe, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', pe.c); b.textContent = pe.av + ' ' + (pe.nombre || 'P' + (i + 1));
      b.setAttribute('aria-pressed', String(it.quien.has(pe.id)));
      b.onclick = () => { it.quien.has(pe.id) ? it.quien.delete(pe.id) : it.quien.add(pe.id); b.setAttribute('aria-pressed', String(it.quien.has(pe.id))); calcular(); };
      w.append(b);
    });
    d.append(n, p, x, w); return d;
  }));
}
function pintarTodo() { pintarPersonas(); pintarItems(); calcular(); }

$('modos').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; modo = b.dataset.m;
  $('modos').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  $('boxTotal').hidden = modo !== 'igual'; $('boxItems').hidden = modo === 'igual'; $('ayudaPartes').hidden = modo !== 'igual';
  if (modo === 'consumo' && !items.length) { nuevoItem('Pizza', '18.00'); nuevoItem('Bebidas', '9.50'); }
  pintarTodo();
});
$('addPersona').onclick = () => { if (personas.length < 30) { nuevaPersona(); pintarTodo(); $('personas').lastElementChild.querySelector('input').focus(); } };
$('addItem').onclick = () => { nuevoItem(); pintarItems(); $('items').lastElementChild.querySelector('input').focus(); };
['subtotal', 'iva', 'servicio', 'moneda'].forEach(id => $(id).addEventListener('input', calcular));
$('propinas').replaceChildren(...[0, 5, 10, 15, 20].map(v => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = v ? '+' + v + '%' : 'Sin propina'; b.setAttribute('aria-pressed', String(v === propina));
  b.onclick = () => { propina = v; $('propinas').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); calcular(); }; return b;
}));

function texto() {
  if (!ultimo) return '';
  return '🧾 *Cuenta dividida*\n' + personas.map((p, i) => p.av + ' ' + (p.nombre || 'Persona ' + (i + 1)) + ': *' + fmt(ultimo.finales[i]) + '*').join('\n') +
    '\n\nTotal: ' + fmt(ultimo.total) + ' (incluye ' + fmt(ultimo.extra) + ' de impuestos/servicio/propina)\n\nCalculado con Divide la Cuenta 👉 ' + JL.here;
}
$('copiar').onclick = () => (ultimo ? JL.copy(texto(), 'Resumen copiado ✓') : JL.toast('Revisa los datos primero'));
$('whatsapp').onclick = () => { if (!ultimo) return JL.toast('Revisa los datos primero'); window.open('https://wa.me/?text=' + encodeURIComponent(texto()), '_blank', 'noopener'); };
$('historia').onclick = () => {
  if (!ultimo) return JL.toast('Revisa los datos primero');
  const c = JL.storyCard({
    kicker: 'Cuentas claras', emoji: '🧾', title: personas.length + ' amigos · ' + fmt(ultimo.total), drawH: Math.min(700, personas.length * 96),
    draw(g, box, { rr }) {
      personas.slice(0, 7).forEach((p, i) => {
        const y = box.y + i * 96; g.fillStyle = 'rgba(255,255,255,.1)'; rr(g, box.x, y, box.w, 80, 24); g.fill();
        g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = '700 42px system-ui,sans-serif'; g.fillText(p.av + '  ' + (p.nombre || 'Persona ' + (i + 1)), box.x + 30, y + 54);
        g.textAlign = 'right'; g.font = '900 44px system-ui,sans-serif'; g.fillText(fmt(ultimo.finales[i]), box.x + box.w - 30, y + 54);
      });
    }, sub: 'Nadie pagó de más 😎'
  });
  JL.shareImage(c, 'cuenta.png', 'Cuenta dividida');
};

['Ana', 'Leo', 'Sofi'].forEach(n => nuevaPersona(n));
pintarTodo();
