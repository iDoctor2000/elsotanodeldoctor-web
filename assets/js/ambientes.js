/* Ambientes de la web. La página solo carga este fichero cuando hay uno encendido.
   pon(tema, nivel) devuelve { aro, aire } para la escalera de la portada; el resto se monta solo. */
const azar = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const movil = innerWidth < 700, D = Math.min(devicePixelRatio || 1, 1.5);

/* Una mota de luz ya dibujada: es más ligero que pintar círculos con brillo cada vez */
const mota = (lado, ...paradas) => { const c = document.createElement('canvas'); c.width = c.height = lado; const q = c.getContext('2d'), g = q.createRadialGradient(lado / 2, lado / 2, 0, lado / 2, lado / 2, lado / 2); paradas.forEach(([k, v]) => g.addColorStop(k, v)); q.fillStyle = g; q.fillRect(0, 0, lado, lado); return c; };
const lienzo = (cls, padre, antes) => { const c = document.createElement('canvas'); c.className = cls; c.setAttribute('aria-hidden', 'true'); padre.insertBefore(c, antes || null); return c; };

/* Los dos lienzos: uno sobre la foto de la portada (debajo de los textos) y otro detrás de las plantas. Paran con la pestaña oculta o un diálogo abierto */
let viento = 0, meta = 0;
function escena(haceFoto, haceFondo) {
  const llegada = document.querySelector('#llegada'), foto = haceFoto(lienzo('amb-foto', llegada, llegada.querySelector('.duo').nextSibling)), fondo = haceFondo(lienzo('amb-fondo', document.body, document.body.firstChild));
  addEventListener('pointermove', e => { meta = (e.clientX / innerWidth - .5) * 70; }, { passive: true }); let antes = 0;
  const bucle = ms => { const dt = Math.min(.05, (ms - antes) / 1000); antes = ms; viento += (meta - viento) * .02;
    if (!document.hidden && !document.querySelector('dialog[open]')) { if (!document.body.classList.contains('fuera') && llegada.style.opacity > 0) foto(ms, dt); if (llegada.getBoundingClientRect().bottom < innerHeight) fondo(ms, dt); }
    requestAnimationFrame(bucle); };
  requestAnimationFrame(bucle);
}
/* Algo que cae (nieve, polvo de oro) y, si hace falta, algo más que pintar encima */
const cae = (mota, cuanto, densidad, extra) => c => {
  const x = c.getContext('2d'); let W = 0, H = 0, F = [];
  const mide = () => { const w = Math.round(c.clientWidth * D), h = Math.round(c.clientHeight * D); if (!w || (w === W && h === H)) return; W = c.width = w; H = c.height = h;
    F = Array.from({ length: Math.round(W * H / (D * D) / 5200 * densidad * cuanto) }, (_, i) => { const l = azar(i + 77); return { x: azar(i) * W, y: azar(i + 5e3) * H, l: .35 + l * l * 1.5, f: azar(i + 9e3) * 6.28 }; }); };
  addEventListener('resize', mide);
  return (ms, dt) => { mide(); if (!W) return; x.clearRect(0, 0, W, H);
    for (const q of F) { q.y += (22 + 46 * q.l) * D * dt; q.x += (viento * q.l + Math.sin(ms / 1400 + q.f) * 13) * D * dt; const r = (1.1 + 2.3 * q.l) * D;
      if (q.y > H + r) { q.y = -r; q.x = Math.random() * W; } if (q.x > W + r) q.x = -r; else if (q.x < -r) q.x = W + r;
      x.globalAlpha = Math.min(.95, .32 + q.l * .36); x.drawImage(mota, q.x - r, q.y - r, r * 2, r * 2); }
    x.globalAlpha = 1; if (extra) extra(x, W, H, ms); };
};

function navidad(nivel) {
  const cuanto = [0, .45, 1, 2][nivel] * (movil ? .55 : 1), LUZ = ['#ff3355', '#ffc478', '#bfe4ff', '#46d98a'];
  document.body.classList.add('navidad'); if (nivel > 1) document.body.classList.add('con-luces');

  const copo = mota(32, [0, '#fff'], [.35, 'rgba(245,250,255,.9)'], [1, 'rgba(225,238,255,0)']);
  const brillo = LUZ.map(c => mota(48, [0, '#fff'], [.16, c], [.34, c + '66'], [1, c + '00']));

  /* Una guirnalda: ondas entre dos puntos, con bombillas que respiran */
  const guirnalda = (x, x0, x1, y, caida, ondas, porOnda, r, a, ms, sem) => {
    const an = (x1 - x0) / ondas; x.strokeStyle = `rgba(20,46,34,${a})`; x.lineWidth = Math.max(1, r * .28); x.beginPath(); x.moveTo(x0, y);
    for (let o = 0; o < ondas; o++) x.quadraticCurveTo(x0 + an * (o + .5), y + caida * 2, x0 + an * (o + 1), y);
    x.stroke(); x.save(); x.globalCompositeOperation = 'lighter';
    for (let k = 0, n = ondas * porOnda; k <= n; k++) { const u = k / porOnda, f = u % 1, by = y + caida * 4 * f * (1 - f) + r * .5, on = .55 + .45 * Math.sin(ms / 620 + azar(sem + k) * 6.28);
      x.globalAlpha = Math.min(1, a * on); const R = r * 3.4; x.drawImage(brillo[(k + sem) % 4], x0 + an * u - R, by - R, R * 2, R * 2); }
    x.restore();
  };

  /* 1 · La escalera: nieve posada en cada peldaño, guirnaldas en los marcos y copos en profundidad */
  const T = Array.from({ length: Math.round(320 * cuanto) }, (_, i) => ({ x: azar(i) * 2 - 1, y: azar(i + 900) * 2, z: azar(i + 1800) * 24, v: .1 + azar(i + 2700) * .16, f: azar(i + 3600) * 6.28 }));
  const aro = (x, { i, s, w, h, cx, cy, a, D: d, ms }) => {
    const y = cy + h * .82, n = s > .4 ? 40 : 14, f = azar(i * 31) * 6.28; x.fillStyle = `rgba(232,241,253,${Math.min(.92, a * 1.05)})`; x.beginPath(); x.moveTo(cx - w, y + h * .035);
    for (let k = 0; k <= n; k++) x.lineTo(cx - w + 2 * w * k / n, y - h * (.036 + .015 * Math.sin(k / n * 11 + f) + .009 * Math.sin(k / n * 27 + f * 2)));
    x.lineTo(cx + w, y + h * .035); x.closePath(); x.fill();
    if (i % 2 === 0 && s < 3) guirnalda(x, cx - w, cx + w, cy - h, h * .13, 3, movil ? 4 : 6, Math.max(.8, Math.min(9, 3.1 * s)) * d, a, ms, i);
  };
  const aire = (x, { W, H, cx, cy, ancho, viaje, D: d, ms }) => {
    const t = ms / 1000; x.save();
    for (const q of T) { const z = (((q.z - viaje) % 24) + 24) % 24 + .3, s = 1.5 / z, a = Math.min(1, z / 1.4) * (1 - z / 25); if (s > 4) continue;
      const y = ((q.y + t * q.v) % 2) - 1, r = Math.min(9, 2.6 * s + .7) * d; x.globalAlpha = a * .9;
      x.drawImage(copo, cx + (q.x + Math.sin(t * .7 + q.f) * .05) * W * ancho * s - r, cy + y * H * .42 * s - r, r * 2, r * 2); }
    x.restore();
  };

  /* 2 · Nieve sobre la foto de la portada y detrás de las plantas */
  escena(cae(copo, cuanto, 1, (x, W, H, ms) => guirnalda(x, -10 * D, W + 10 * D, -6 * D, (movil ? 34 : 54) * D, movil ? 2 : 4, movil ? 8 : 10, (movil ? 4 : 5.5) * D, .95, ms, 3)), cae(copo, cuanto, .55));

  /* 3 · El logotipo nevado: se buscan los bordes de arriba de las letras y se les posa la nieve */
  const neon = document.querySelector('.neon'), nieva = () => { const w = 1000, h = Math.round(w * neon.naturalHeight / neon.naturalWidth), c = lienzo('neon amb-logo', neon.parentNode); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(neon, 0, 0, w, h); const p = x.getImageData(0, 0, w, h).data, lleno = (a, b) => b >= 0 && p[(b * w + a) * 4 + 3] > 120;
    x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff8c9c'); g.addColorStop(1, '#ff3355'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
    const vivos = [], T = []; const cierra = q => { if (q.length > 15) T.push(q); };   // cada tramo: un borde de arriba seguido, sin saltos
    for (let a = 0; a < w; a++) { const B = []; for (let b = 0, hueco = 20; b < h; b++) { if (!lleno(a, b)) hueco++; else { if (hueco > 11) B.push(b); hueco = 0; } }
      for (let k = vivos.length; k--;) { const q = vivos[k], u = q[q.length - 1][1], j = B.findIndex(b => Math.abs(b - u) < 4); if (j < 0) { cierra(q); vivos.splice(k, 1); } else q.push([a, B.splice(j, 1)[0]]); }
      B.forEach(b => vivos.push([[a, b]])); }
    vivos.forEach(cierra);
    const capa = (q, sube, baja) => { const n = q.length - 1, G = Math.min(13, 4 + n * .1) * (.6 + nivel * .2), t = k => G * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, k / n))), .6) * (.8 + .2 * Math.sin(k * .16 + q[0][0]));
      x.beginPath(); x.moveTo(q[0][0], q[0][1]); q.forEach(([a, b], k) => x.lineTo(a, b - t(k) * sube)); for (let k = n; k >= 0; k--) x.lineTo(q[k][0], q[k][1] + t(k) * baja * (.7 + .3 * Math.sin(k * .29))); x.closePath(); x.fill(); };
    x.fillStyle = 'rgba(96,130,190,.75)'; T.forEach(q => capa(q, .5, .95)); x.fillStyle = '#f6faff'; T.forEach(q => capa(q, .75, .6)); };
  if (neon.complete && neon.naturalWidth) nieva(); else neon.addEventListener('load', nieva, { once: true });
  return { aro, aire };
}

/* Reyes Magos: la estrella guía la bajada, hay un regalo en cada peldaño y la caravana cruza el pie de la portada */
const CAMELLO = 'M12 52C12 44 20 40 28 40C32 28 44 26 50 38C56 42 62 44 66 44C72 44 74 34 75 24C76 18 80 15 84 15L94 18C97 19 97 23 93 24L84 26C82 34 81 46 74 54C72 57 70 58 69 60L70 88L66 88L63 62L60 62L57 88L53 88L55 60C46 62 36 62 30 59L31 88L27 88L24 62L19 88L15 88L18 60C14 58 12 56 12 52ZM34 42C33 26 38 16 44 14C50 16 54 28 55 42ZM39.5 10A4.5 4.5 0 1 0 48.5 10A4.5 4.5 0 1 0 39.5 10ZM39 7L38 0L41.5 3.5L44 -1L46.5 3.5L50 0L49 7Z';
function reyes(nivel) {
  const cuanto = [0, .45, 1, 2][nivel] * (movil ? .55 : 1); document.body.classList.add('reyes');
  const oro = mota(32, [0, '#fffbe6'], [.3, 'rgba(255,208,110,.95)'], [1, 'rgba(255,170,50,0)']), halo = mota(256, [0, 'rgba(255,244,205,.95)'], [.08, 'rgba(255,220,140,.6)'], [.35, 'rgba(255,180,70,.16)'], [1, 'rgba(255,160,40,0)']);
  const PAPEL = [['#b3203a', '#ffd98a'], ['#1f6b4a', '#ffe7b8'], ['#24408f', '#ffd98a'], ['#d99a2b', '#8e1a30'], ['#5b2a86', '#ffe7b8']];
  /* La estrella de Oriente: ocho puntas que respiran y una cola */
  const estrella = (x, px, py, R, ms, a, cola) => { const v = 1 + .07 * Math.sin(ms / 430); x.save(); x.globalCompositeOperation = 'lighter'; x.translate(px, py); x.globalAlpha = a; x.drawImage(halo, -R * 3.4, -R * 3.4, R * 6.8, R * 6.8);
    if (cola) { x.save(); x.rotate(-2.62); const g = x.createLinearGradient(0, 0, cola, 0); g.addColorStop(0, 'rgba(255,226,150,.75)'); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; for (const [d, w] of [[0, .34], [.1, .2], [-.09, .16]]) { x.save(); x.rotate(d); x.beginPath(); x.moveTo(0, -R * w * .5); x.quadraticCurveTo(cola * .5, -R * w, cola * (1 - Math.abs(d) * 3), 0); x.quadraticCurveTo(cola * .5, R * w, 0, R * w * .5); x.fill(); x.restore(); } x.restore(); }
    x.fillStyle = '#fff6d8'; for (const [giro, l] of [[0, 1.35], [Math.PI / 4, .62]]) { x.save(); x.rotate(giro); x.beginPath(); for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4, q = k % 2 ? R * .1 : R * l * v; x.lineTo(Math.cos(t) * q, Math.sin(t) * q); } x.closePath(); x.fill(); x.restore(); } x.restore(); };
  const aro = (x, { i, s, w, h, cx, cy, a }) => { const y = cy + h * .82; x.save(); x.globalAlpha = Math.min(1, a * 1.1); x.fillStyle = 'rgba(255,196,110,.3)'; x.fillRect(cx - w, y - h * .012, w * 2, h * .024);
    for (let k = 0; k < 3; k++) { const q = i * 7 + k, lado = h * (.15 + .1 * azar(q)), alto = lado * (.65 + .6 * azar(q + 40)), bx = cx + w * ([-.8, .56, .8][k] + .1 * (azar(q + 80) - .5)) - lado / 2, by = y - alto, [p, l] = PAPEL[Math.floor(azar(q + 11) * 5)], z = lado * .16;
      x.fillStyle = p; x.fillRect(bx, by, lado, alto); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(bx + lado * .72, by, lado * .28, alto); x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(bx, by, lado, alto * .16);
      x.fillStyle = l; x.fillRect(bx + lado / 2 - z / 2, by, z, alto); x.strokeStyle = l; x.lineWidth = Math.max(.7, z * .55); x.beginPath(); x.ellipse(bx + lado * .34, by - lado * .1, lado * .17, lado * .1, .5, 0, 7); x.ellipse(bx + lado * .66, by - lado * .1, lado * .17, lado * .1, -.5, 0, 7); x.stroke(); }
    x.restore(); };
  const T = Array.from({ length: Math.round(230 * cuanto) }, (_, i) => ({ x: azar(i) * 2 - 1, y: azar(i + 900) * 2, z: azar(i + 1800) * 24, v: .05 + azar(i + 2700) * .08, f: azar(i + 3600) * 6.28 }));
  const aire = (x, { W, H, cx, cy, ancho, viaje, D: d, ms }) => { x.save(); x.globalCompositeOperation = 'lighter';
    for (const q of T) { const z = (((q.z - viaje) % 24) + 24) % 24 + .3, s = 1.5 / z; if (s > 4) continue; const r = Math.min(8, 2.4 * s + .8) * d; x.globalAlpha = Math.min(1, z / 1.4) * (1 - z / 25) * (.5 + .5 * Math.sin(ms / 380 + q.f));
      x.drawImage(oro, cx + (q.x + Math.sin(ms / 1500 + q.f) * .04) * W * ancho * s - r, cy + (((q.y + ms / 1000 * q.v) % 2) - 1) * H * .42 * s - r, r * 2, r * 2); }
    x.restore(); const k = Math.min(1, viaje / 19); estrella(x, cx, cy - H * (.235 + .02 * k), Math.min(W, H) * (.022 + .05 * k), ms, .8 + .2 * k, 0); };
  const camello = new Path2D(CAMELLO), cielo = Array.from({ length: movil ? 26 : 60 }, (_, i) => [azar(i + 3), azar(i + 303) ** 1.5 * .34, .5 + azar(i + 603), azar(i + 903) * 6.28]);
  const portada = (x, W, H, ms) => { x.save(); x.globalCompositeOperation = 'lighter'; for (const [a, b, l, f] of cielo) { x.globalAlpha = .25 + .6 * Math.max(0, Math.sin(ms / 900 + f)); const r = l * 2.2 * D; x.drawImage(oro, a * W - r, b * H - r, r * 2, r * 2); } x.restore();
    estrella(x, W * (movil ? .2 : .17), H * (movil ? .115 : .2), (movil ? 20 : 40) * D, ms, 1, (movil ? 120 : 330) * D);
    if (movil) return; const e = .5 * D, suelo = H - 47 * D, largo = 420 * D, ax = ((ms / 1000 * 26 * D) % (W + largo)) - largo;   // la caravana, a paso de camello
    for (let k = 0; k < 3; k++) { x.save(); x.translate(ax + k * 118 * D, suelo - 88 * e + Math.sin(ms / 260 + k * 2) * 1.1 * D); x.scale(e, e); x.fillStyle = ['#ffd98a', '#f3b84e', '#e09a35'][k]; x.fill(camello); x.restore(); } };
  escena(cae(oro, cuanto, .6, portada), cae(oro, cuanto, .4));
  return { aro, aire };
}

/* Los regalos: sorpresas que la banda deja en MusicBand. `todas` abre también las que esperan a su día (vista previa) */
export function regalos(lista, todas) {
  const h = new Date(), hoy = String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0'), crea = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const L = lista.slice(0, 8).filter(q => q && (q.titulo || q.texto || q.enlace)); if (!L.length) return;
  const d = crea('dialog', 'regalos'); d.setAttribute('aria-labelledby', 'rg-t'); const cab = crea('header', '', ''), cierra = crea('button', '', 'Cerrar ✕'); cierra.type = 'button'; cierra.onclick = () => d.close(); cab.append(crea('span', '', 'Reyes Magos'), cierra);
  const t = crea('h3', '', L.length > 1 ? 'Han dejado esto para ti' : 'Han dejado algo para ti'); t.id = 'rg-t'; const caja = crea('div', 'cajas'); d.append(cab, t, caja);
  L.forEach((q, i) => { const cerrado = !todas && q.dia && q.dia > hoy, b = crea('button', 'regalo r' + i % 5); b.type = 'button'; b.append(crea('i'), crea('span', '', cerrado ? 'Se abre el ' + +q.dia.slice(3) + ' de enero' : 'Abrir')); b.disabled = !!cerrado; caja.append(b);
    b.onclick = () => { const a = crea('article', 'abierto'); a.tabIndex = -1; if (q.titulo) a.append(crea('h4', '', q.titulo)); if (q.texto) a.append(crea('p', '', q.texto));
      let u = null; try { u = new URL(q.enlace); if (u.protocol !== 'https:') u = null; } catch (e) {}
      if (u) { const y = /(^|\.)youtube\.com$/.test(u.hostname) ? u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/) || [])[1] : u.hostname === 'youtu.be' ? u.pathname.slice(1) : '';
        if (/^[\w-]{11}$/.test(y || '')) { const f = crea('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + y + '?rel=0&playsinline=1'; f.title = q.titulo || 'Vídeo sorpresa'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; a.append(f); }
        else { const e = crea('a', 'btn', 'Descubrirlo'); e.href = u.href; e.target = '_blank'; e.rel = 'noopener'; a.append(e); } }
      b.replaceWith(a); a.focus({ preventScroll: true }); }; });
  document.body.append(d); d.addEventListener('close', () => { d.querySelectorAll('iframe').forEach(f => { f.src = f.src; }); abre.focus({ preventScroll: true }); }); d.onclick = e => { if (e.target === d) d.close(); };
  const abre = crea('button', 'btn dorado', L.length > 1 ? 'Abre tus regalos' : 'Abre tu regalo'); abre.type = 'button'; abre.onclick = () => d.showModal(); document.querySelector('#llegada .btns').prepend(abre);
}

const TEMAS = { navidad, reyes };
export const pon = (tema, nivel) => TEMAS[tema] ? TEMAS[tema](nivel) : null;
