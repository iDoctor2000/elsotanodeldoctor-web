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

/* ───────── Piezas que comparten los demás ambientes ───────── */
const TAU = Math.PI * 2, fuerza = nivel => [0, .45, 1, 1.8][nivel] * (movil ? .55 : 1);
const svg = t => 'url("data:image/svg+xml,' + encodeURIComponent(t) + '")', tira = (w, h, dentro) => [`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${dentro}</svg>`, w, h];
const loma = (c, al, am, sem, alto) => `<path fill="${c}" d="M0 ${alto}${Array.from({ length: 61 }, (_, k) => `L${k * 20} ${(al - am * (.55 * Math.sin(TAU * k / 60 + sem) + .3 * Math.sin(TAU * k / 20 + sem * 2) + .15 * Math.sin(TAU * k * 7 / 60))).toFixed(1)}`).join('')}L1200 ${alto}Z"/>`;
/* Viste las plantas (una tira al pie y, si hay, otra arriba) y tiñe el logotipo */
const ropa = (tema, pie, cima, logo) => { const t = cima ? [cima, pie] : [pie], e = document.createElement('style'); document.body.classList.add(tema);
  e.textContent = `body.${tema} .planta{background-color:rgba(14,12,17,.5);background-image:${t.map(q => svg(q[0])).join(',')};background-repeat:repeat-x;background-position:${cima ? 'top,' : ''}bottom;background-size:${t.map(q => q[1] + 'px ' + q[2] + 'px').join(',')}}.${tema} .neon{filter:${logo.map((c, i) => `drop-shadow(0 0 ${[5, 22, 70][i]}px ${c})`).join(' ')}}`; document.head.append(e); };
/* Un dibujo guardado en su lienzo: q es el pincel, con el origen arriba a la izquierda */
const dibuja = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.lineCap = q.lineJoin = 'round'; f(q, w, h); return c; };
const bola = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); };
const luz = c => mota(48, [0, '#fff'], [.16, c], [.34, c + '66'], [1, c + '00']);
/* Motas en profundidad por la escalera: caen (v > 0), suben (v < 0), giran o titilan */
const polvo = (n, D3, { v = .1, osc = .05, tam = 2.6, base = .7, max = 9, suma, gira, titila } = {}) => {
  const T = Array.from({ length: Math.round(n) }, (_, i) => ({ x: azar(i) * 2 - 1, y: azar(i + 900) * 2, z: azar(i + 1800) * 24, v: v * (.6 + azar(i + 2700)), f: azar(i + 3600) * 6.28, g: azar(i + 4500) - .5, d: D3[i % D3.length] }));
  return (x, { W, H, cx, cy, ancho, viaje, D: d, ms }) => { const t = ms / 1000; x.save(); if (suma) x.globalCompositeOperation = 'lighter';
    for (const q of T) { const z = (((q.z - viaje) % 24) + 24) % 24 + .3, s = 1.5 / z; if (s > 4) continue; const y = ((((q.y + t * q.v) % 2) + 2) % 2) - 1, r = Math.min(max, tam * s + base) * d, px = cx + (q.x + Math.sin(t * .7 + q.f) * osc) * W * ancho * s, py = cy + y * H * .42 * s;
      x.globalAlpha = Math.min(1, z / 1.4) * (1 - z / 25) * (titila ? .5 + .5 * Math.sin(ms / 380 + q.f) : .9);
      if (gira) { x.save(); x.translate(px, py); x.rotate(q.f + t * q.g * gira); x.scale(1, .3 + .7 * Math.abs(Math.cos(t * 1.6 + q.f))); x.drawImage(q.d, -r, -r, r * 2, r * 2); x.restore(); } else x.drawImage(q.d, px - r, py - r, r * 2, r * 2); }
    x.restore(); }; };
/* Lo mismo, en plano, para la foto de la portada y el fondo de las plantas */
const lluvia = (D2, cuanto, { v = 1, tam = 1, gira, suma } = {}, extra) => c => {
  const x = c.getContext('2d'); let W = 0, H = 0, F = [];
  const mide = () => { const w = Math.round(c.clientWidth * D), h = Math.round(c.clientHeight * D); if (!w || (w === W && h === H)) return; W = c.width = w; H = c.height = h;
    F = Array.from({ length: Math.round(W * H / (D * D) / 5200 * cuanto) }, (_, i) => { const l = azar(i + 77); return { x: azar(i) * W, y: azar(i + 5e3) * H, l: .35 + l * l * 1.5, f: azar(i + 9e3) * 6.28, g: azar(i + 7e3) - .5, d: D2[i % D2.length] }; }); };
  addEventListener('resize', mide);
  return (ms, dt) => { mide(); if (!W) return; x.clearRect(0, 0, W, H); if (suma) x.globalCompositeOperation = 'lighter'; const t = ms / 1000;
    for (const q of F) { q.y += (22 + 46 * q.l) * v * D * dt; q.x += (viento * q.l + Math.sin(ms / 1400 + q.f) * 13) * D * dt; const r = (1.1 + 2.3 * q.l) * D * tam;
      if (q.y > H + r) { q.y = -r; q.x = Math.random() * W; } else if (q.y < -r) { q.y = H + r; q.x = Math.random() * W; } if (q.x > W + r) q.x = -r; else if (q.x < -r) q.x = W + r;
      x.globalAlpha = Math.min(.95, .32 + q.l * .36); if (gira) { x.save(); x.translate(q.x, q.y); x.rotate(q.f + t * q.g * gira); x.scale(1, .3 + .7 * Math.abs(Math.cos(t * 1.6 + q.f))); x.drawImage(q.d, -r, -r, r * 2, r * 2); x.restore(); } else x.drawImage(q.d, q.x - r, q.y - r, r * 2, r * 2); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (extra) extra(x, W, H, ms); };
};
/* Cosas posadas en los peldaños, a los lados para no tapar el paso */
const posa = (cosas, tam, { sitios = [-.8, .8], cada = 1, baja = 0, vive } = {}) => (x, q) => { const { i, w, h, cx, cy, a, ms } = q; if (i % cada) return; const y = cy + h * (.82 + baja); x.save();
  sitios.forEach((lado, k) => { const n = i * 7 + k, d = cosas[Math.floor(azar(n + 11) * cosas.length)], al = h * tam * (.8 + .4 * azar(n)), an = al * d.width / d.height, px = cx + w * (lado + .1 * (azar(n + 80) - .5)); x.globalAlpha = Math.min(1, a * 1.15); x.drawImage(d, px - an / 2, y - al, an, al); if (vive) vive(x, px, y, an, al, ms, n, a); }); x.restore(); };
const canto = (c, g = .024) => (x, { w, h, cx, cy, a }) => { x.save(); x.globalAlpha = Math.min(1, a); x.fillStyle = c; x.fillRect(cx - w, cy + h * (.82 - g / 2), w * 2, h * g); x.restore(); };
const rotulo = (x, t, { w, h, cx, cy, a }, c, tam = .15) => { x.save(); x.globalAlpha = Math.min(1, a * 1.3); x.font = `400 ${h * tam}px Anton, Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.shadowColor = c; x.shadowBlur = h * .04; x.fillText(t, cx, cy - h * .87, w * 1.8); x.restore(); };
const letrero = t => { const e = document.createElement('span'); e.className = 'aviso-web'; e.textContent = t; document.querySelector('.lema').prepend(e); return e; };
const confeti = L => L.map(c => dibuja(24, 24, q => { q.fillStyle = c; q.fillRect(2, 6, 20, 12); }));
const globo = c => dibuja(120, 260, q => { q.strokeStyle = 'rgba(255,255,255,.45)'; q.lineWidth = 2; q.beginPath(); q.moveTo(60, 142); q.bezierCurveTo(40, 180, 82, 210, 60, 260); q.stroke(); const g = q.createRadialGradient(42, 44, 4, 60, 70, 78); g.addColorStop(0, '#fff'); g.addColorStop(.22, c); g.addColorStop(1, '#1a0a10'); q.fillStyle = g; q.beginPath(); q.ellipse(60, 70, 52, 66, 0, 0, TAU); q.fill(); q.fillStyle = c; q.beginPath(); q.moveTo(52, 146); q.lineTo(68, 146); q.lineTo(60, 132); q.fill(); });
/* Fuegos artificiales: suben, estallan y caen */
const fuegos = (cuantos, L) => { const M = L.map(luz); return (x, W, H, ms) => { x.save(); x.globalCompositeOperation = 'lighter';
  for (let k = 0; k < cuantos; k++) { const per = 2.8 + azar(k + 5) * 1.6, T = ms / 1000 + k * 1.37, n = Math.floor(T / per), t = T - n * per, q = n * 13 + k, px = W * (.08 + .84 * azar(q)), py = H * (.07 + .26 * azar(q + 50)), m = M[Math.floor(azar(q + 90) * M.length)], R = Math.min(W, H) * (.09 + .1 * azar(q + 70));
    if (t < .6) { const u = t / .6; x.globalAlpha = .8; const yy = H * .62 + (py - H * .62) * (1 - (1 - u) ** 2); for (let j = 0; j < 5; j++) { const r = (3.4 - j * .5) * D; x.drawImage(m, px - r, yy + j * 9 * D - r, r * 2, r * 2); } continue; }
    const u = t - .6, vive = Math.max(0, 1 - u / 1.9); if (!vive) continue;
    for (let j = 0; j < 64; j++) { const an = j * 2.39996 + azar(q), l = R * 1.35 * Math.sqrt(.12 + .88 * azar(q * 3 + j)), cae = u * u * 30 * D;   // chispas de largo desigual, con su estela
      for (let c = 0; c < 4; c++) { const rr = l * (1 - Math.exp(-Math.max(0, u - c * .045) * 3.2)), r = (3.6 - c * .7) * (.5 + .5 * vive) * D; x.globalAlpha = vive * (.95 - c * .22) * (u > .9 ? .5 + .5 * Math.sin(ms / 40 + j * 9) : 1); x.drawImage(m, px + Math.cos(an) * rr - r, py + Math.sin(an) * rr + cae - r, r * 2, r * 2); } } }
  x.restore(); }; };
/* La silueta de Murcia, con la torre de la catedral */
const MURCIA = (c, luces) => { let t = ''; for (let k = 0, px = 0; px < 1200; k++) { const w = 34 + azar(k + 21) * 52, al = 18 + azar(k + 61) * 34; if (px < 520 || px > 640) { t += `<rect x="${px.toFixed(0)}" y="${(96 - al).toFixed(0)}" width="${(w + 1).toFixed(0)}" height="${al.toFixed(0)}" fill="${c}"/>`; for (let j = 0; j < 4; j++) if (azar(k * 9 + j) > .45) t += `<rect x="${(px + 6 + j * w / 5).toFixed(0)}" y="${(102 - al + azar(k + j) * 12).toFixed(0)}" width="3" height="4" fill="${luces}" opacity=".8"/>`; } px += w; }
  return t + `<path fill="${c}" d="M505 96V72H556V46H560V34H564V24H569V15Q577 4 585 15V24H590V34H594V46H598V66H648V96Z"/><path fill="${c}" d="M576 9V0H578V9Z"/><rect x="573" y="50" width="8" height="12" rx="4" fill="${luces}" opacity=".9"/><rect x="574" y="28" width="6" height="7" rx="3" fill="${luces}" opacity=".9"/>`; };
const corre = (dib, alto, { cuantos = 1, sep = 150, vel = 26, bote = 1, desde = 0 } = {}) => (x, W, H, ms) => { if (movil) return; const al = alto * D, an = al * dib.width / dib.height, largo = (cuantos * sep + 100) * D, ax = ((ms / 1000 * vel * D) % (W + largo)) - largo; for (let k = 0; k < cuantos; k++) { const px = ax + k * sep * D; x.globalAlpha = desde ? Math.max(0, Math.min(1, (px / W - desde) * 12)) : 1; x.drawImage(dib, px, H - 46 * D - al + Math.sin(ms / 260 + k * 2) * bote * D, an, al); } x.globalAlpha = 1; };

/* Nochevieja: la cuenta atrás en los marcos, el reloj al fondo que llega a las doce, fuegos y confeti */
function nochevieja(nivel) {
  const n = fuerza(nivel), C = confeti(['#ffd98a', '#fff3cf', '#c9d6ff', '#f3b84e']), oro = luz('#ffc860');
  ropa('nochevieja', tira(1200, 96, MURCIA('#1b1a33', '#ffd98a')), null, ['#fff6d8', '#ffb43a', '#6b5bff']);
  const copa = dibuja(90, 240, q => { const g = q.createLinearGradient(0, 20, 0, 140); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(.22, '#ffe7a0'); g.addColorStop(1, '#e9a22e'); q.fillStyle = g; q.beginPath(); q.moveTo(20, 10); q.bezierCurveTo(14, 90, 26, 140, 45, 146); q.bezierCurveTo(64, 140, 76, 90, 70, 10); q.fill(); q.strokeStyle = 'rgba(255,255,255,.85)'; q.lineWidth = 4; q.stroke(); q.beginPath(); q.moveTo(45, 146); q.lineTo(45, 226); q.moveTo(16, 232); q.lineTo(74, 232); q.stroke(); for (let k = 0; k < 12; k++) bola(q, 32 + azar(k) * 26, 40 + azar(k + 9) * 90, 2 + azar(k + 4) * 2, 'rgba(255,255,255,.8)'); });
  const copas = posa([copa], .3, { sitios: [-.84, .84], cada: 2 }), borde = canto('rgba(255,206,110,.55)'), motas = polvo(210 * n, C, { v: .16, tam: 4, max: 13, gira: 5 });
  const hoy = new Date(), nuevo = hoy.getMonth() === 0 && hoy.getDate() < 7 ? hoy.getFullYear() : hoy.getFullYear() + 1, e = letrero(''), dos = v => String(v).padStart(2, '0');
  const tic = () => { let s = Math.ceil((new Date(nuevo, 0, 1) - Date.now()) / 1000); if (s <= 0) { e.textContent = `¡Feliz ${nuevo}!`; return; } const d = Math.floor(s / 86400); s %= 86400; e.textContent = `Faltan ${d ? d + (d > 1 ? ' días y ' : ' día y ') : ''}${dos(Math.floor(s / 3600))}:${dos(Math.floor(s % 3600 / 60))}:${dos(s % 60)} para ${nuevo}`; setTimeout(tic, 1000); }; e.style.fontVariantNumeric = 'tabular-nums'; tic();
  const F = fuegos(Math.round(2 + 2 * n), ['#ffd98a', '#ff5a7a', '#8fb4ff', '#8dffc8', '#ffffff']);
  escena(lluvia(C, .55 * n, { tam: 1.7, gira: 5 }, F), lluvia(C, .3 * n, { tam: 1.6, gira: 5 }));
  return { aro: (x, q) => { borde(x, q); copas(x, q); const k = 15 - q.i; if (k > 0 && k < 13) rotulo(x, String(k), q, '#ffd98a'); },
    aire: (x, q) => { motas(x, q); const { W, H, cx, cy, viaje, ms } = q, u = Math.min(1, viaje / 18), R = Math.min(W, H) * (.03 + .035 * u), py = cy - H * (.25 + .02 * u); x.save(); x.translate(cx, py); x.globalAlpha = .9; const r = R * 2.6; x.globalCompositeOperation = 'lighter'; x.drawImage(oro, -r, -r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; bola(x, 0, 0, R, '#120d1c'); x.strokeStyle = '#ffd98a'; x.lineWidth = R * .09; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke();
      for (let k = 0; k < 12; k++) { x.save(); x.rotate(k * TAU / 12); x.fillStyle = '#ffd98a'; x.fillRect(-R * .03, -R * .86, R * .06, R * (k % 3 ? .1 : .2)); x.restore(); }
      const m = -12 * (1 - u); for (const [giro, l, g] of [[m / 60 * TAU, .74, .06], [m / 720 * TAU, .48, .09]]) { x.save(); x.rotate(giro); x.fillStyle = '#fff6d8'; x.fillRect(-R * g / 2, -R * l, R * g, R * l); x.restore(); } x.restore(); } };
}

/* San Valentín: corazones que suben y neones en los marcos */
const CORAZON = 'M50 90C18 64 4 46 4 28C4 12 16 4 28 4C38 4 46 10 50 19C54 10 62 4 72 4C84 4 96 12 96 28C96 46 82 64 50 90Z';
function valentin(nivel) {
  const n = fuerza(nivel), cor = new Path2D(CORAZON), hace = c => dibuja(100, 100, q => { const g = q.createRadialGradient(34, 26, 4, 50, 46, 60); g.addColorStop(0, '#ffd3de'); g.addColorStop(.3, c); g.addColorStop(1, '#5a0820'); q.fillStyle = g; q.fill(cor); }), L = ['#ff3b66', '#ff7aa0', '#e01e4d'].map(hace);
  const petalo = dibuja(48, 48, q => { q.fillStyle = '#d3173f'; q.beginPath(); q.moveTo(24, 4); q.bezierCurveTo(46, 10, 44, 40, 24, 45); q.bezierCurveTo(4, 40, 2, 10, 24, 4); q.fill(); });
  ropa('valentin', tira(1200, 70, loma('#3b0716', 34, 14, 1, 70) + Array.from({ length: 16 }, (_, k) => `<path fill="${['#ff3b66', '#b3173c', '#ff7aa0'][k % 3]}" transform="translate(${k * 75 + azar(k) * 30} ${22 + azar(k + 8) * 22}) rotate(${azar(k + 3) * 40 - 20}) scale(${.18 + azar(k + 5) * .2})" d="${CORAZON}"/>`).join('')), null, ['#ffe3ea', '#ff3b66', '#ff1f5a']);
  const suelo = posa([petalo], .07, { sitios: [-.86, -.6, -.3, .28, .55, .82], baja: .03 }), borde = canto('rgba(255,70,110,.4)'), motas = polvo(150 * n, L, { v: -.13, tam: 5, max: 20, base: 1 });
  escena(lluvia(L, .34 * n, { v: -.8, tam: 3 }), lluvia(L, .16 * n, { v: -.6, tam: 2.8 }));
  return { aro: (x, q) => { borde(x, q); suelo(x, q); if (q.i % 2) return; const { cx, cy, h, a, ms, i } = q, e = h * .0022; x.save(); x.globalAlpha = Math.min(1, a * 1.2) * (.75 + .25 * Math.sin(ms / 500 + i)); x.translate(cx - 50 * e, cy - h * .98); x.scale(e, e); x.strokeStyle = '#ff5a80'; x.lineWidth = 7; x.shadowColor = '#ff1f5a'; x.shadowBlur = 18; x.stroke(cor); x.restore(); }, aire: motas };
}

/* Fiestas de Primavera: flores en los peldaños, azahar en el aire y la huerta al pie */
const flor = (c, m, n = 5) => dibuja(120, 120, q => { q.translate(60, 60); for (let k = 0; k < n; k++) { q.save(); q.rotate(k * TAU / n); const g = q.createLinearGradient(0, 0, 0, -56); g.addColorStop(0, m); g.addColorStop(.35, c); g.addColorStop(1, c); q.fillStyle = g; q.strokeStyle = 'rgba(0,0,0,.16)'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(-34, -18, -26, -58, 0, -56); q.bezierCurveTo(26, -58, 34, -18, 0, 0); q.fill(); q.stroke(); q.restore(); } bola(q, 0, 0, 11, m); });
const PALMERA = c => `<g fill="none" stroke="${c}" stroke-linecap="round"><path stroke-width="5" d="M0 0Q5 -26 0 -52"/><path stroke-width="4" d="M0 -52Q-14 -66 -30 -50M0 -52Q-18 -58 -26 -38M0 -52Q-6 -72 -22 -70M0 -52Q14 -66 30 -50M0 -52Q18 -58 26 -38M0 -52Q6 -72 22 -70"/></g>`;
function primavera(nivel) {
  const n = fuerza(nivel), F = [flor('#ff5c8a', '#ffd35c'), flor('#fff6ee', '#ffc22e'), flor('#ffb02e', '#a8421a', 8), flor('#c65bff', '#ffe27a'), flor('#ff3b3b', '#2a0d0d', 6)];
  const P = ['#fff4ea', '#ffc4d6', '#fff'].map(c => dibuja(48, 48, q => { q.fillStyle = c; q.beginPath(); q.moveTo(24, 3); q.bezierCurveTo(44, 14, 40, 40, 24, 45); q.bezierCurveTo(8, 40, 4, 14, 24, 3); q.fill(); }));
  const barraca = (px, e) => `<g transform="translate(${px} 92) scale(${e})"><path fill="#6b4a22" d="M-34 -26L0 -72L34 -26Z"/><path fill="#8a6330" d="M-34 -26L0 -72L-4 -72L-42 -24Z"/><rect x="-26" y="-28" width="52" height="28" fill="#e9dcc2"/><rect x="-7" y="-20" width="14" height="20" fill="#2f5c8a"/><path stroke="#3a2812" stroke-width="3" d="M0 -84V-70M-6 -79H6"/></g>`;
  const naranjo = (px, e) => `<g transform="translate(${px} 92) scale(${e})"><rect x="-3" y="-20" width="6" height="20" fill="#4a3018"/><circle cy="-34" r="22" fill="#1f5a33"/>${[[-10, -40], [6, -46], [12, -30], [-4, -28], [-14, -26]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.6" fill="#ff9d2e"/>`).join('')}</g>`;
  ropa('primavera', tira(1200, 96, loma('#123a24', 70, 14, 1, 96) + barraca(190, .8) + barraca(820, .7) + [60, 330, 380, 560, 690, 980, 1040].map((q, k) => naranjo(q, .75 + azar(k) * .35)).join('') + [265, 480, 910, 1130].map((q, k) => `<g transform="translate(${q} 92) scale(${.8 + azar(k + 2) * .4})">${PALMERA('#2f7a48')}</g>`).join('') + loma('#0c2417', 88, 8, 3, 96)), null, ['#fff1f5', '#ff6b9a', '#35c26a']);
  const macetas = posa(F, .17, { sitios: [-.88, -.7, .7, .88], baja: .02 }), verde = canto('rgba(70,170,95,.55)', .03), motas = polvo(210 * n, P, { v: .09, tam: 4, max: 13, gira: 2 });
  const banda = (x, x0, x1, y, caida, ondas, r, a, ms) => { const an = (x1 - x0) / ondas; x.save(); x.globalAlpha = a; x.strokeStyle = '#2c7a45'; x.lineWidth = r * .5; x.beginPath(); x.moveTo(x0, y); for (let o = 0; o < ondas; o++) x.quadraticCurveTo(x0 + an * (o + .5), y + caida * 2, x0 + an * (o + 1), y); x.stroke(); for (let k = 0, N = ondas * 7; k <= N; k++) { const f = (k / 7) % 1, R = r * (.8 + .5 * azar(k)); x.save(); x.translate(x0 + an * k / 7, y + caida * 4 * f * (1 - f)); x.rotate(azar(k + 3) * 6 + Math.sin(ms / 1500 + k) * .12); x.drawImage(F[k % 5], -R, -R, R * 2, R * 2); x.restore(); } x.restore(); };
  escena(lluvia(P, .5 * n, { tam: 2, gira: 2 }, (x, W, H, ms) => banda(x, -10 * D, W + 10 * D, -4 * D, (movil ? 26 : 40) * D, movil ? 2 : 4, (movil ? 11 : 17) * D, 1, ms)), lluvia(P, .22 * n, { tam: 1.9, gira: 2 }));
  return { aro: (x, q) => { verde(x, q); macetas(x, q); if (q.i % 2 === 0 && q.s < 3) banda(x, q.cx - q.w, q.cx + q.w, q.cy - q.h, q.h * .11, 3, Math.max(1.4, q.h * .035), Math.min(1, q.a * 1.2), q.ms); }, aire: motas };
}

/* Entierro de la Sardina: antorchas en la bajada, pavesas que suben y la sardina camino de la hoguera */
const SARDINA = 'M4 40C40 8 120 2 176 34L212 10C208 30 208 50 212 70L176 46C120 78 40 72 4 40Z';
const llama = (x, px, y, an, al, ms, n) => { const o = Math.sin(ms / 130 + n) * .12 + Math.sin(ms / 71 + n * 3) * .08; for (const [e, c] of [[1, 'rgba(255,70,20,.75)'], [.7, 'rgba(255,150,30,.9)'], [.38, 'rgba(255,240,180,.95)']]) { const w = an * e * .5, h = al * e * (1 + o); x.fillStyle = c; x.beginPath(); x.moveTo(px - w, y); x.bezierCurveTo(px - w * 1.3, y - h * .5, px - w * .2 + an * o, y - h * .6, px + an * o * 1.4, y - h); x.bezierCurveTo(px + w * .3 + an * o, y - h * .6, px + w * 1.3, y - h * .5, px + w, y); x.quadraticCurveTo(px, y + h * .16, px - w, y); x.fill(); } };
function sardina(nivel) {
  const n = fuerza(nivel), P = ['#ff7a1f', '#ffb52e', '#ff3b1f'].map(luz), forma = new Path2D(SARDINA);
  const pez = dibuja(440, 160, q => { q.scale(2, 2); const g = q.createLinearGradient(0, 6, 0, 76); g.addColorStop(0, '#5b7fa8'); g.addColorStop(.45, '#dfe9f2'); g.addColorStop(1, '#8fa5b8'); q.fillStyle = g; q.fill(forma); q.strokeStyle = 'rgba(20,34,54,.5)'; q.lineWidth = 1.6; for (let k = 0; k < 7; k++) { q.beginPath(); q.arc(48 + k * 18, 40, 13, -1.1, 1.1); q.stroke(); } bola(q, 26, 34, 6, '#fff'); bola(q, 27, 34, 3.2, '#111'); q.strokeStyle = '#33475e'; q.beginPath(); q.moveTo(8, 44); q.quadraticCurveTo(16, 50, 24, 46); q.stroke(); });
  const fuego = (c, al, sem) => `<path fill="${c}" d="M0 96${Array.from({ length: 60 }, (_, k) => { const q = k * 20, h = al * (.5 + .5 * azar(k + sem)); return `Q${q + 2} ${(96 - h * .5).toFixed(0)} ${q + 10 + azar(k + sem + 9) * 6 - 3} ${(96 - h).toFixed(0)}Q${q + 16} ${(96 - h * .5).toFixed(0)} ${q + 20} 90`; }).join('')}L1200 96Z"/>`;
  ropa('sardina', tira(1200, 96, fuego('#7a1408', 84, 3) + [210, 800].map(q => `<path fill="#c9d8e6" transform="translate(${q} 14) scale(.62)" d="${SARDINA}"/><circle cx="${q + 16}" cy="35" r="3" fill="#111"/>`).join('') + fuego('#d6410f', 56, 40) + fuego('#ffb02e', 32, 80)), null, ['#fff0c8', '#ff7a1f', '#ff2a10']);
  const palo = dibuja(40, 200, q => { q.fillStyle = '#6a4322'; q.fillRect(14, 20, 12, 180); q.fillStyle = '#c9912f'; q.fillRect(8, 12, 24, 26); });
  const halo = luz('#ff8a2a'), antorchas = posa([palo], .34, { sitios: [-.88, .88], vive: (x, px, y, an, al, ms, m, a) => { x.save(); x.globalCompositeOperation = 'lighter'; const r = al * .75; x.globalAlpha = a * .5; x.drawImage(halo, px - r, y - al * 1.2 - r, r * 2, r * 2); x.restore(); llama(x, px, y - al * .9, al * .26, al * .55, ms, m); } });
  const borde = canto('rgba(255,110,30,.5)'), motas = polvo(260 * n, P, { v: -.26, tam: 2.4, max: 8, suma: 1, titila: 1 }), cruza = corre(pez, 74, { vel: 34, bote: 5, desde: .34 });
  escena(lluvia(P, .7 * n, { v: -1.6, tam: 1.3, suma: 1 }, (x, W, H, ms) => { cruza(x, W, H, ms); const y = H - (movil ? 0 : 42 * D), N = Math.round(W / D / 34); for (let k = 0; k <= N; k++) llama(x, W * k / N, y, 46 * D, (16 + 20 * azar(k)) * D * (.7 + .3 * n), ms + k * 97, k * 5); }), lluvia(P, .4 * n, { v: -1.2, suma: 1 }));
  return { aro: (x, q) => { borde(x, q); antorchas(x, q); }, aire: (x, q) => { motas(x, q); const { W, H, cx, cy, viaje, ms } = q, u = Math.min(1, viaje / 18), an = Math.min(W, H) * (.1 + .16 * u); x.save(); x.translate(cx, cy - H * (.25 + .015 * u)); x.rotate(Math.sin(ms / 700) * .07); x.drawImage(pez, -an / 2, -an * .18, an, an * .364); x.restore(); } };
}

/* Verano: la escalera entra en la piscina, flotadores en los peldaños y el mar al pie */
function verano(nivel) {
  const n = fuerza(nivel), B = [dibuja(48, 48, q => { q.strokeStyle = 'rgba(210,250,255,.9)'; q.lineWidth = 2.6; q.beginPath(); q.arc(24, 24, 19, 0, TAU); q.stroke(); bola(q, 17, 16, 4, 'rgba(255,255,255,.95)'); })], sol = mota(256, [0, '#fff6cf'], [.2, '#ffd36b'], [.24, 'rgba(255,150,80,.55)'], [.55, 'rgba(255,90,120,.18)'], [1, 'rgba(255,80,140,0)']);
  const flota = (a, b) => dibuja(200, 110, q => { q.translate(100, 58); q.scale(1, .5); for (let k = 0; k < 8; k++) { q.strokeStyle = k % 2 ? a : b; q.lineWidth = 40; q.lineCap = 'butt'; q.beginPath(); q.arc(0, 0, 72, k * TAU / 8, (k + 1) * TAU / 8 + .01); q.stroke(); } q.strokeStyle = 'rgba(255,255,255,.4)'; q.lineWidth = 6; q.beginPath(); q.arc(0, -6, 78, 3.5, 5.6); q.stroke(); });
  const pelota = dibuja(130, 130, q => { ['#ff4d6d', '#fff', '#ffc42e', '#fff', '#2ea8ff', '#fff'].forEach((c, k) => { q.fillStyle = c; q.beginPath(); q.moveTo(58, 50); q.arc(65, 65, 60, k * TAU / 6, (k + 1) * TAU / 6 + .02); q.fill(); }); const g = q.createRadialGradient(46, 40, 6, 65, 65, 64); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(0,20,50,.45)'); bola(q, 65, 65, 60, g); });
  const O = [flota('#ff4d6d', '#fff'), flota('#ffc42e', '#fff'), pelota];
  ropa('verano', tira(1200, 96, `<circle cx="600" cy="62" r="34" fill="#ff8a5c" opacity=".55"/>` + [120, 170, 1040].map((q, k) => `<g transform="translate(${q} 80) scale(${1 + azar(k) * .3})">${PALMERA('#0f5f6b')}</g>`).join('') + loma('#0b4a66', 62, 10, 1, 96) + loma('#0f7d99', 74, 9, 3, 96) + loma('#25b7c4', 86, 7, 5, 96)), null, ['#eaffff', '#19d3e6', '#ff4fa0']);
  const cosas = posa(O, .17, { sitios: [-.76, .76], cada: 2, baja: .05 }), motas = polvo(190 * n, B, { v: -.16, tam: 3.4, max: 13 });
  const agua = (x, q) => { const { i, w, h, cx, cy, a, ms, s } = q, y = cy + h * .82, N = s > .4 ? 26 : 10; x.save(); x.globalAlpha = Math.min(1, a) * .85; const g = x.createLinearGradient(0, y - h * .03, 0, y + h * .18); g.addColorStop(0, 'rgba(150,245,255,.9)'); g.addColorStop(.16, 'rgba(25,185,215,.6)'); g.addColorStop(1, 'rgba(0,80,130,.15)'); x.fillStyle = g; x.beginPath(); x.moveTo(cx - w, y + h * .18); for (let k = 0; k <= N; k++) x.lineTo(cx - w + 2 * w * k / N, y - h * .012 * Math.sin(k * .9 + ms / 480 + i * 2)); x.lineTo(cx + w, y + h * .18); x.fill();
    if (s > .12) { x.strokeStyle = 'rgba(215,255,255,.4)'; x.lineWidth = Math.max(.6, h * .006); for (let f = 1; f < 3; f++) { x.beginPath(); for (let k = 0; k <= N; k++) x.lineTo(cx - w + 2 * w * k / N, y + h * .055 * f + h * .014 * Math.sin(k * 1.7 + ms / 620 * (f % 2 ? 1 : -1) + i)); x.stroke(); } } x.restore(); };
  const hoja = (x, px, py, l, giro, ms) => { x.save(); x.translate(px, py); x.rotate(giro + Math.sin(ms / 1700 + giro * 4) * .035); x.strokeStyle = x.fillStyle = '#062b2c'; x.lineWidth = l * .014; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .55, -l * .16, l, l * .12); x.stroke(); for (let k = 1; k < 17; k++) { const u = k / 17, bx = l * (1.1 * u * (1 - u) + u * u), by = l * (-.32 * u * (1 - u) + .12 * u * u), e = l * .3 * Math.sin(Math.PI * (.18 + u * .78)); for (const m of [-1, 1]) { x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + e * .3, by + m * e * .55, bx + e * .55, by + (m > 0 ? e : -e * .55)); x.quadraticCurveTo(bx + e * .1, by + m * e * .4, bx - l * .028, by); x.fill(); } } x.restore(); };
  const portada = (x, W, H, ms) => { const l = Math.min(W, H) * (movil ? .4 : .46); x.save(); x.globalCompositeOperation = 'lighter'; const R = Math.min(W, H) * (movil ? .24 : .34); x.globalAlpha = .75; x.drawImage(sol, W * (movil ? .12 : .1) - R, H * (movil ? .1 : .3) - R, R * 2, R * 2); x.restore(); [.25, .75, 1.3].forEach(g => hoja(x, -l * .06, -l * .05, l, g, ms)); [2.0, 2.5, 2.95].forEach(g => hoja(x, W + l * .06, -l * .05, l * .8, g, ms));
    if (movil) return; const s = H - 44 * D; for (const [c, al, v, f] of [['rgba(10,90,130,.6)', 34, 900, 0], ['rgba(25,170,200,.6)', 22, 640, 2]]) { if (f) { const px = (ms / 1000 * 18 * D) % (W + 200 * D) - 120 * D; x.save(); x.translate(px, s - al * D + Math.sin(ms / 700) * 5 * D); x.rotate(Math.sin(ms / 900) * .08); x.drawImage(O[0], -55 * D, -42 * D, 110 * D, 60 * D); x.restore(); } x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let k = 0; k <= 60; k++) x.lineTo(W * k / 60, s - al * D - Math.sin(k * .55 + ms / v + f) * 6 * D); x.lineTo(W, H); x.fill(); } };
  escena(lluvia(B, .26 * n, { v: -.7, tam: 1.9 }, portada), lluvia(B, .3 * n, { v: -.6, tam: 1.9 }));
  return { aro: (x, q) => { agua(x, q); cosas(x, q); }, aire: (x, q) => { const { W, H, cx, cy, viaje } = q, u = Math.min(1, viaje / 18), R = Math.min(W, H) * (.1 + .13 * u); x.save(); x.globalCompositeOperation = 'lighter'; x.drawImage(sol, cx - R, cy - H * .25 - R, R * 2, R * 2); x.restore(); motas(x, q); } };
}

/* Halloween: calabazas encendidas, ojos en la oscuridad, murciélagos y luna llena */
const MURCIELAGO = 'M50 20L54 10L58 16C72 6 88 8 99 22C90 20 84 24 82 32C76 26 70 27 66 34C60 30 54 34 50 44C46 34 40 30 34 34C30 27 24 26 18 32C16 24 10 20 1 22C12 8 28 6 42 16L46 10Z';
function halloween(nivel) {
  const n = fuerza(nivel), ala = new Path2D(MURCIELAGO), luna = mota(256, [0, '#fff4d2'], [.3, '#ffdf9a'], [.34, 'rgba(255,170,70,.4)'], [.6, 'rgba(255,120,40,.12)'], [1, 'rgba(255,110,30,0)']), pavesa = [luz('#ff9a2e'), luz('#9dff5c')];
  const cala = m => dibuja(200, 180, q => { q.fillStyle = '#3f6b22'; q.fillRect(92, 4, 14, 30); for (const [px, w, c] of [[52, 46, '#b34a0a'], [148, 46, '#b34a0a'], [76, 46, '#dd6512'], [124, 46, '#dd6512'], [100, 40, '#ff8420']]) { q.fillStyle = c; q.beginPath(); q.ellipse(px, 102, w, 72, 0, 0, TAU); q.fill(); } q.fillStyle = '#ffe27a'; q.shadowColor = '#ffb52e'; q.shadowBlur = 18; q.beginPath(); if (m) { q.moveTo(50, 92); q.lineTo(82, 80); q.lineTo(80, 100); q.closePath(); q.moveTo(150, 92); q.lineTo(118, 80); q.lineTo(120, 100); q.closePath(); } else { q.moveTo(52, 98); q.lineTo(68, 70); q.lineTo(84, 98); q.closePath(); q.moveTo(116, 98); q.lineTo(132, 70); q.lineTo(148, 98); q.closePath(); } q.moveTo(44, 116); [[62, 124], [72, 116], [84, 128], [100, 118], [116, 128], [128, 116], [138, 124], [156, 116]].forEach(([a, b]) => q.lineTo(a, b)); q.quadraticCurveTo(100, 176, 44, 116); q.fill(); });
  const C = [cala(0), cala(1)], arbol = (px, e) => `<path transform="translate(${px} 96) scale(${e})" fill="none" stroke="#4b2f66" stroke-width="6" stroke-linecap="round" d="M0 0Q4 -30 -2 -56M0 -28Q-18 -40 -26 -58M-14 -40Q-28 -42 -36 -50M0 -36Q18 -48 24 -68M12 -46Q28 -48 34 -58M-2 -56Q-8 -68 -4 -80"/>`, lapida = (px, e) => `<g transform="translate(${px} 92) scale(${e})"><path fill="#54406b" d="M-14 0V-28Q-14 -42 0 -42Q14 -42 14 -28V0Z"/><path stroke="#8d78a6" stroke-width="3" d="M0 -34V-16M-6 -28H6"/></g>`;
  ropa('halloween', tira(1200, 96, [80, 470, 900].map((q, k) => arbol(q, .9 + azar(k) * .25)).join('') + [180, 250, 620, 690, 1060].map((q, k) => lapida(q, .8 + azar(k + 4) * .4)).join('') + [330, 780, 1130].map(q => `<g transform="translate(${q} 72)"><ellipse rx="17" ry="13" fill="#ff8420"/><ellipse cx="-9" rx="8" ry="12" fill="#dd6512"/><ellipse cx="9" rx="8" ry="12" fill="#dd6512"/><path fill="#ffe27a" d="M-9 -1L-5 -7L-2 -1ZM2 -1L5 -7L9 -1ZM-9 4Q0 12 9 4Q0 7 -9 4Z"/></g>`).join('') + [140, 420, 560, 1000].map((q, k) => `<path fill="#120b18" transform="translate(${q} ${6 + azar(k) * 18}) scale(.4)" stroke="#9a6fc0" stroke-width="3" d="${MURCIELAGO}"/>`).join('') + loma('#2a1a38', 84, 8, 2, 96)), null, ['#ffeccb', '#ff7a1a', '#7a2bff']);
  const calabazas = posa(C, .24, { sitios: [-.8, .8], vive: (x, px, y, an, al, ms, m, a) => { x.save(); x.globalCompositeOperation = 'lighter'; const r = al * 1.15; x.globalAlpha = a * (.22 + .12 * Math.sin(ms / 110 + m) + .06 * Math.sin(ms / 47 + m)); x.drawImage(pavesa[0], px - r, y - al * .45 - r, r * 2, r * 2); x.restore(); } }), borde = canto('rgba(150,70,220,.4)'), motas = polvo(110 * n, pavesa, { v: -.06, tam: 1.9, max: 7, suma: 1, titila: 1 });
  const vuelo = (x, px, py, l, ms, f, c = '#08050c') => { const b = .35 + .65 * Math.abs(Math.sin(ms / 95 + f)); x.save(); x.translate(px, py); x.scale(l / 100, l / 100 * b); x.translate(-50, -24); x.fillStyle = c; x.fill(ala); x.strokeStyle = 'rgba(190,120,255,.5)'; x.lineWidth = 1.6; x.stroke(ala); x.restore(); };
  const tela = (x, W, l, lado) => { x.save(); x.translate(lado < 0 ? 0 : W, 0); x.scale(-lado, 1); x.strokeStyle = 'rgba(225,215,240,.42)'; x.lineWidth = 1.1 * D; const R = [0, .4, .8, 1.2, 1.57]; x.beginPath(); R.forEach(g => { x.moveTo(0, 0); x.lineTo(Math.cos(g) * l, Math.sin(g) * l); }); for (let k = 1; k < 6; k++) { const r = l * k / 6; R.forEach((g, j) => { if (!j) { x.moveTo(r, 0); return; } const m = (g + R[j - 1]) / 2; x.quadraticCurveTo(Math.cos(m) * r * .84, Math.sin(m) * r * .84, Math.cos(g) * r, Math.sin(g) * r); }); } x.stroke(); x.restore(); };
  const bandada = Math.round(4 + 5 * n);
  escena(lluvia(pavesa, .16 * n, { v: -.5, suma: 1 }, (x, W, H, ms) => { const R = Math.min(W, H) * (movil ? .2 : .27), lx = W * (movil ? .16 : .13), ly = H * (movil ? .12 : .24); x.save(); x.globalCompositeOperation = 'lighter'; x.drawImage(luna, lx - R, ly - R, R * 2, R * 2); x.restore(); tela(x, W, Math.min(W, H) * .26, -1); tela(x, W, Math.min(W, H) * .2, 1);
    for (let k = 0; k < bandada; k++) { const t = ms / 1000 * (.035 + .03 * azar(k)) + azar(k + 20), u = t % 1; vuelo(x, W * (1.1 - 1.2 * u), H * (.1 + .3 * azar(k + 40)) + Math.sin(ms / 600 + k) * 16 * D, (26 + 40 * azar(k + 60)) * D, ms, k * 2); } }), lluvia(pavesa, .2 * n, { v: -.4, suma: 1 }));
  return { aro: (x, q) => { borde(x, q); calabazas(x, q); const { i, w, h, cx, cy, a, ms } = q; if (i % 3 === 1 && Math.sin(ms / 1900 + i * 2) > -.75) { const lado = azar(i) > .5 ? 1 : -1, px = cx + lado * w * .72, py = cy - h * (.1 + .4 * azar(i + 5)), r = h * .022; x.save(); x.globalAlpha = Math.min(1, a * 1.3); x.shadowColor = '#ffd23b'; x.shadowBlur = r * 3; for (const m of [-1, 1]) { x.fillStyle = '#ffe45c'; x.beginPath(); x.ellipse(px + m * r * 1.7, py, r, r * .62, m * .3, 0, TAU); x.fill(); } x.shadowBlur = 0; for (const m of [-1, 1]) { x.fillStyle = '#120808'; x.beginPath(); x.ellipse(px + m * r * 1.7, py, r * .2, r * .55, 0, 0, TAU); x.fill(); } x.restore(); } },
    aire: (x, q) => { const { W, H, cx, cy, viaje, ms } = q, u = Math.min(1, viaje / 18), R = Math.min(W, H) * (.09 + .1 * u); x.save(); x.globalCompositeOperation = 'lighter'; x.drawImage(luna, cx - R, cy - H * .26 - R, R * 2, R * 2); x.restore(); motas(x, q); for (let k = 0; k < bandada; k++) { const t = (ms / 1000 * .13 + azar(k) + viaje * .05) % 1, e = t * t; vuelo(x, cx + (azar(k + 9) * 2 - 1) * W * (.06 + .5 * e), cy - H * (.2 + .18 * azar(k + 3)) * (.5 + e), Math.min(W, H) * (.012 + .11 * e), ms, k * 3); } } };
}

/* Santa Cecilia, patrona de la música: los peldaños son teclas y las notas suben */
function musica(nivel) {
  const n = fuerza(nivel), L = ['#ffc478', '#ff5a7a', '#9bd0ff', '#ece6d8'], nota = (c, t) => dibuja(80, 80, q => { q.fillStyle = q.strokeStyle = c; q.lineWidth = 6; const cab = (a, b) => { q.save(); q.translate(a, b); q.rotate(-.35); q.beginPath(); q.ellipse(0, 0, 12, 9, 0, 0, TAU); q.fill(); q.restore(); }; if (t) { cab(18, 62); cab(56, 54); q.beginPath(); q.moveTo(28, 60); q.lineTo(28, 16); q.lineTo(66, 8); q.lineTo(66, 52); q.stroke(); q.lineWidth = 11; q.beginPath(); q.moveTo(28, 20); q.lineTo(66, 12); q.stroke(); } else { cab(30, 62); q.beginPath(); q.moveTo(40, 60); q.lineTo(40, 10); q.quadraticCurveTo(44, 26, 60, 34); q.stroke(); } }), N = L.flatMap(c => [nota(c, 0), nota(c, 1)]);
  const teclas = Array.from({ length: 28 }, (_, k) => `<rect x="${k * 30 + 1}" y="24" width="28" height="50" rx="3" fill="#e6dfd0"/>`).join('') + Array.from({ length: 28 }, (_, k) => [0, 1, 3, 4, 5].includes(k % 7) ? `<rect x="${k * 30 + 21}" y="24" width="18" height="30" rx="2" fill="#0b090d"/>` : '').join('');
  ropa('musica', tira(840, 64, `<g transform="translate(0 -8)">${teclas}</g>`), null, ['#fff3dc', '#ffb45a', '#ff3355']);
  const motas = polvo(100 * n, N, { v: -.12, tam: 6, max: 22, base: 1.2 });
  const teclado = (x, { i, w, h, cx, cy, a, ms, s }) => { const y = cy + h * .82, T = 14, an = 2 * w / T, al = h * .15, toca = Math.floor(ms / 236); x.save(); x.globalAlpha = Math.min(1, a * 1.1); for (let k = 0; k < T; k++) { const on = azar(i * 17 + k + Math.floor((toca + i) / 2) * 31) > .9; x.fillStyle = on ? L[(k + i) % 3] : '#d9d2c4'; x.fillRect(cx - w + an * k + an * .03, y + (on ? h * .008 : 0), an * .94, al); } if (s > .08) { x.fillStyle = '#08070a'; for (let k = 0; k < T - 1; k++) if ([0, 1, 3, 4, 5].includes(k % 7)) x.fillRect(cx - w + an * (k + .7), y, an * .6, al * .6); } x.restore(); };
  const ecualiza = (x, W, H, ms) => { if (movil) return; const B = 72, an = W / B, s = H - 45 * D; x.save(); for (let k = 0; k < B; k++) { const v = Math.abs(Math.sin(ms / 236 * Math.PI / 2 + k * .7)) * .5 + Math.abs(Math.sin(ms / 170 + k * 1.9)) * .5, al = (5 + 34 * v * (.4 + .6 * azar(k))) * D; x.globalAlpha = .45; x.fillStyle = L[k % 3]; x.fillRect(an * k + 1, s - al, an - 3 * D, al); } x.restore(); };
  escena(lluvia(N, .22 * n, { v: -.8, tam: 4 }, ecualiza), lluvia(N, .12 * n, { v: -.6, tam: 3.6 }));
  return { aro: teclado, aire: motas };
}

/* Noche de concierto: focos que barren, peldaños que laten y el público al pie */
function concierto(nivel) {
  const n = fuerza(nivel), L = ['#ff3355', '#3f8cff', '#ffc478', '#c04dff'], M = L.map(luz); letrero('Esta noche, en directo');
  const gente = (c, sem, al) => Array.from({ length: 34 }, (_, k) => { const px = k * 36 + azar(k + sem) * 14, y = 96 - al - azar(k + sem + 3) * 14, br = azar(k + sem + 7); return `<circle cx="${px.toFixed(0)}" cy="${y.toFixed(0)}" r="9"/><path d="M${(px - 17).toFixed(0)} 96Q${(px - 16).toFixed(0)} ${(y + 12).toFixed(0)} ${px.toFixed(0)} ${(y + 11).toFixed(0)}Q${(px + 16).toFixed(0)} ${(y + 12).toFixed(0)} ${(px + 17).toFixed(0)} 96Z"/>` + (br > .4 ? `<path fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" d="M${(px - 13).toFixed(0)} ${(y + 18).toFixed(0)}L${(px - 17).toFixed(0)} ${(y - 2).toFixed(0)}L${(px - 13).toFixed(0)} ${(y - 22).toFixed(0)}${br > .7 ? `M${(px + 13).toFixed(0)} ${(y + 18).toFixed(0)}L${(px + 18).toFixed(0)} ${(y - 2).toFixed(0)}L${(px + 14).toFixed(0)} ${(y - 20).toFixed(0)}` : ''}"/>` : ''); }).join('');
  ropa('concierto', tira(1224, 96, `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#ff3355" stop-opacity="0"/><stop offset="1" stop-color="#ff3355" stop-opacity=".45"/></linearGradient></defs><rect width="1224" height="96" fill="url(#g)"/><g fill="#3a1030">${gente('#3a1030', 5, 40)}</g><g fill="#0b070d">${gente('#0b070d', 90, 22)}</g>`), null, ['#fff', '#ff3355', '#ff3355']);
  const golpe = ms => Math.pow(1 - (ms / 472 % 1), 2), foco = (x, px, py, l, g, ab, c, a) => { x.save(); x.translate(px, py); x.rotate(g); const q = x.createLinearGradient(0, 0, 0, l); q.addColorStop(0, c + 'cc'); q.addColorStop(.35, c + '44'); q.addColorStop(1, c + '00'); x.globalAlpha = a; x.fillStyle = q; x.beginPath(); x.moveTo(-l * .006, 0); x.lineTo(l * .006, 0); x.lineTo(l * ab, l); x.lineTo(-l * ab, l); x.fill(); x.restore(); };
  const motas = polvo(150 * n, M, { v: -.04, tam: 1.7, max: 6, suma: 1, titila: 1 });
  const focos = (x, W, H, ms) => { const N = movil ? 4 : 7; x.save(); x.globalCompositeOperation = 'lighter'; for (let k = 0; k < N; k++) { const px = W * (k + .5) / N; foco(x, px, -8 * D, H * .95, Math.sin(ms / 1500 + k * 1.3) * .5, .085, L[(k + Math.floor(ms / 3776)) % 4], .34 + .3 * golpe(ms + k * 60)); const r = 26 * D; x.globalAlpha = .9; x.drawImage(M[(k + Math.floor(ms / 3776)) % 4], px - r, -r * .8, r * 2, r * 2); } x.restore(); };
  escena(lluvia(M, .3 * n, { v: -.4, tam: .9, suma: 1 }, focos), lluvia(M, .3 * n, { v: -.4, tam: .9, suma: 1 }));
  return { aro: (x, { i, w, h, cx, cy, a, ms, s }) => { const c = L[i % 4], y = cy + h * .82, T = 18, an = 2 * w / T; x.save(); x.globalAlpha = Math.min(1, a * 1.2) * (.45 + .55 * golpe(ms + i * 118)); x.fillStyle = c; x.fillRect(cx - w, y - h * .012, w * 2, h * .024); if (s > .07) for (let k = 0; k < T; k++) { const v = Math.abs(Math.sin(ms / 236 + k * 1.3 + i)) * (.4 + .6 * azar(k + i * 3)); x.globalAlpha = Math.min(1, a) * .55; x.fillRect(cx - w + an * k + an * .15, y + h * .165 - h * .13 * v, an * .7, h * .13 * v); } x.globalCompositeOperation = 'lighter'; if (i % 2 === 0) for (const m of [-1, 1]) foco(x, cx + m * w * .96, cy - h, h * 1.7, m * (.3 + .22 * Math.sin(ms / 1300 + i)), .1, c, Math.min(1, a) * .5); x.restore(); }, aire: motas };
}

/* Aniversario: cada marco es un año y se baja hasta el primero, con globos y confeti */
const PRIMERO = 2010;   // el año de las fotos más antiguas del archivo
function aniversario(nivel) {
  const n = fuerza(nivel), L = ['#ff3355', '#ffc478', '#ece6d8', '#9bd0ff'], C = confeti(L), G = L.map(globo), anio = new Date().getFullYear();
  ropa('aniversario', tira(1200, 96, loma('#2a0d18', 74, 10, 2, 96) + Array.from({ length: 22 }, (_, k) => { const px = 26 + k * 54 + azar(k) * 16, y = 26 + azar(k + 6) * 22; return `<path fill="none" stroke="#fff" stroke-opacity=".35" d="M${px.toFixed(0)} ${(y + 17).toFixed(0)}Q${(px - 6).toFixed(0)} ${(y + 34).toFixed(0)} ${px.toFixed(0)} 96"/><ellipse cx="${px.toFixed(0)}" cy="${y.toFixed(0)}" rx="13" ry="16.5" fill="${L[k % 4]}"/><ellipse cx="${(px - 4).toFixed(0)}" cy="${(y - 6).toFixed(0)}" rx="3" ry="5" fill="#fff" opacity=".6"/>`; }).join('')), null, ['#fff3cf', '#ffb43a', '#ff3355']);
  const globos = posa(G, .42, { sitios: [-.88, .88] }), borde = canto('rgba(255,196,120,.55)'), motas = polvo(210 * n, C, { v: .14, tam: 4, max: 13, gira: 5 });
  escena(lluvia(C, .6 * n, { tam: 1.7, gira: 5 }, (x, W, H, ms) => { const N = movil ? 5 : 11; for (let k = 0; k < N; k++) { const al = (movil ? 90 : 150) * D * (.7 + .5 * azar(k)), u = (ms / 1000 * (.02 + .02 * azar(k + 4)) + azar(k + 8)) % 1, an = al * 120 / 260; x.globalAlpha = .85; x.drawImage(G[k % 4], W * ((k + .5) / N) + Math.sin(ms / 1600 + k) * 20 * D - an / 2, H * (1 - u * 1.35), an, al); } x.globalAlpha = 1; }), lluvia(C, .3 * n, { tam: 1.6, gira: 5 }));
  return { aro: (x, q) => { borde(x, q); globos(x, q); const a = anio + 1 - q.i; if (q.i > 0 && a >= PRIMERO) rotulo(x, String(a), q, a === PRIMERO ? '#ff5a7a' : '#ffd98a'); }, aire: motas };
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

const TEMAS = { navidad, reyes, nochevieja, valentin, primavera, sardina, verano, halloween, musica, concierto, aniversario };
export const pon = (tema, nivel) => TEMAS[tema] ? TEMAS[tema](nivel) : null;
