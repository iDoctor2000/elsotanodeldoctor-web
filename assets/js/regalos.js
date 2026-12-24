/* Los regalos de Reyes. La página solo carga este fichero con el ambiente «reyes» encendido (5 y 6 de enero) o en su vista previa.
   regalos(lista, todas): `lista` son las sorpresas que la banda guarda en MusicBand ({ titulo, texto, enlace, dia }); si hay alguna, mandan esas.
   Sin ninguna salen los tres de serie: fondos para el móvil, la ovación y la carta. `todas` abre también las que esperan a su día (vista previa). */
const RAIZ = new URL('../../', import.meta.url).href, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const crea = (t, cls, txt, mas) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return Object.assign(e, mas); };
const pinta = (cls, dentro) => { const e = crea('span', cls); e.innerHTML = dentro; return e; };   // solo para dibujos propios, nunca para textos de la banda
const espera = ms => new Promise(r => setTimeout(r, ms));

const CARTA = { video: 'assets/video/reyes-carta.mp4', cartel: 'assets/img/reyes-carta.jpg' }, TONO = 'assets/audio/ovacion-tono.m4a';
const FONDOS = [['estrella', 'La estrella', 'El escenario estalla en luz dorada ante el público, como la estrella de Oriente'], ['abrazo', 'El abrazo', 'La banda abrazada, de espaldas, ante la plaza llena; en el horizonte, la caravana de los Reyes Magos'], ['haces', 'La luz', 'La banda y el público entre haces de luz roja y dorada'], ['guitarras', 'La mañana de Reyes', 'Guitarras colgadas en la pared sobre tres regalos envueltos'], ['magos', 'A contraluz', 'Siluetas de la banda entre humo violeta, bajo la estrella de Oriente'], ['banda', 'Toda la banda', 'La banda al completo con la sala llena detrás, bajo la estrella de Oriente']];
const ONDA = [74, 90, 93, 93, 95, 93, 100, 95, 96, 96, 99, 100, 97, 94, 95, 96, 98, 97, 96, 92, 94, 94, 96, 94, 92, 96, 96, 94, 91, 90, 96, 88, 94, 91, 93, 92, 91, 90, 89, 84, 81, 77, 75, 73, 64, 62, 55, 51, 47, 40, 37, 30, 23, 16, 10, 6];   // el volumen real de la grabación
const DE_SERIE = [{ tipo: fondos, titulo: 'Fondos para tu móvil' }, { tipo: tono, titulo: 'La ovación en tu bolsillo' }, { tipo: carta, titulo: 'La carta' }];

/* ───────── El paquete ───────── */
const PAPEL = [['#b3203a', '#ffd98a'], ['#1f6b4a', '#ffe7b8'], ['#2a4a9e', '#ffd98a'], ['#c98a20', '#8e1a30'], ['#5b2a86', '#ffe7b8']];
const paquete = i => { const [p, l] = PAPEL[i % 5]; return `<svg viewBox="0 0 160 176" aria-hidden="true"><defs><pattern id="rg-p${i}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><path d="M6 1.5L7 5L10.5 6L7 7L6 10.500L5 7L1.500 6L5 5ZM17 13.500L17.700 16.300L20.500 17L17.700 17.700L17 20.500L16.300 17.700L13.500 17L16.300 16.300Z" fill="${l}" opacity=".42"/></pattern>
  <linearGradient id="rg-s${i}"><stop stop-color="#fff" stop-opacity=".22"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".42"/></linearGradient><linearGradient id="rg-c${i}"><stop stop-color="${l}"/><stop offset=".5" stop-color="${i % 5 === 3 ? '#d0425c' : '#fffbe9'}"/><stop offset="1" stop-color="${l}"/></linearGradient>
  <linearGradient id="rg-l${i}" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff3cf" stop-opacity=".95"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></linearGradient></defs>
  <path class="rg-luz" d="M24 78L-14 -30H174L136 78Z" fill="url(#rg-l${i})"/>
  <g><rect x="16" y="72" width="128" height="96" rx="3" fill="${p}"/><rect x="16" y="72" width="128" height="96" fill="url(#rg-p${i})"/><rect x="16" y="72" width="128" height="96" rx="3" fill="url(#rg-s${i})"/><rect class="rg-boca" x="18" y="72" width="124" height="9" fill="#fff3cf"/></g>
  <rect class="rg-cinta" x="70" y="72" width="20" height="96" fill="url(#rg-c${i})"/>
  <g class="rg-tapa"><rect x="8" y="54" width="144" height="25" rx="3" fill="${p}"/><rect x="8" y="54" width="144" height="25" fill="url(#rg-p${i})"/><rect x="8" y="54" width="144" height="7" rx="3" fill="#fff" opacity=".16"/><rect x="8" y="76" width="144" height="3" opacity=".3"/><rect x="8" y="54" width="144" height="25" rx="3" fill="url(#rg-s${i})"/><rect class="rg-cinta2" x="70" y="54" width="20" height="25" fill="url(#rg-c${i})"/></g>
  <g class="rg-lazo rg-li"><path d="M80 54C70 20 26 14 28 36C30 52 62 56 80 54Z" fill="${l}"/><path d="M73 50C64 31 38 26 39 37C41 46 60 50 73 50Z" fill="${p}" opacity=".7"/><path d="M78 54L52 70L62 72L60 80L82 58Z" fill="${l}"/></g>
  <g class="rg-lazo rg-ld"><path d="M80 54C90 20 134 14 132 36C130 52 98 56 80 54Z" fill="${l}"/><path d="M87 50C96 31 122 26 121 37C119 46 100 50 87 50Z" fill="${p}" opacity=".7"/><path d="M82 54L108 70L98 72L100 80L78 58Z" fill="${l}"/></g>
  <ellipse class="rg-nudo" cx="80" cy="52" rx="10" ry="9" fill="url(#rg-c${i})"/></svg>`; };
/* Tiembla, se suelta el lazo, sale la luz y vuela la tapa */
async function desenvuelve(b, i, polvo) {
  const q = s => b.querySelector(s), va = (e, f, duration, delay = 0, easing = 'cubic-bezier(.3,.7,.3,1)') => e.animate(f, { duration, delay, easing, fill: 'both' }), A = [];
  A.push(va(q('svg'), [0, -3, 3, -4, 4, -2, 0].map(r => ({ transform: `rotate(${r}deg)` })), 460, 0, 'ease-in-out'));
  A.push(va(q('.rg-li'), [{ transform: 'none' }, { transform: 'translate(-8px,-8px) rotate(-14deg)', offset: .3 }, { transform: 'translate(-46px,56px) rotate(-96deg) scale(.55)', opacity: 0 }], 620, 400), va(q('.rg-ld'), [{ transform: 'none' }, { transform: 'translate(8px,-8px) rotate(14deg)', offset: .3 }, { transform: 'translate(46px,56px) rotate(96deg) scale(.55)', opacity: 0 }], 620, 400));
  A.push(va(q('.rg-nudo'), [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], 260, 420), va(q('.rg-cinta2'), [{ opacity: 1 }, { opacity: 0 }], 220, 640), va(q('.rg-cinta'), [{ transform: 'none' }, { transform: 'scaleY(0)' }], 420, 560));
  A.push(va(q('.rg-luz'), [{ opacity: 0, transform: 'scaleY(.1)' }, { opacity: 1, transform: 'none' }], 620, 860), va(q('.rg-boca'), [{ opacity: 0 }, { opacity: 1 }], 260, 820));
  A.push(va(q('.rg-tapa'), [{ transform: 'none' }, { transform: 'translate(0,5px)', offset: .16 }, { transform: 'translate(44px,-84px) rotate(38deg)', opacity: 1, offset: .7 }, { transform: 'translate(70px,-40px) rotate(74deg)', opacity: 0 }], 900, 760));
  await espera(900); polvo.estalla(b.querySelector('svg'), PAPEL[i % 5]); await espera(640); return A; }

/* ───────── El polvo de oro ───────── */
function polvoDeOro(d) {
  const c = crea('canvas', 'rg-polvo'); c.setAttribute('aria-hidden', 'true'); d.append(c); const x = c.getContext('2d'), D = Math.min(devicePixelRatio || 1, 2); let P = [], antes = 0, vivo = 0;
  const m = document.createElement('canvas'); m.width = m.height = 32; const y = m.getContext('2d'), g = y.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fffbe6'); g.addColorStop(.3, 'rgba(255,208,110,.95)'); g.addColorStop(1, 'rgba(255,170,50,0)'); y.fillStyle = g; y.fillRect(0, 0, 32, 32);
  const talla = () => { const w = Math.round(d.clientWidth * D), h = Math.round(d.clientHeight * D); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } };
  const paso = ms => { talla(); const dt = Math.min(.04, (ms - antes) / 1000 || .016); antes = ms; x.clearRect(0, 0, c.width, c.height); P = P.filter(q => (q.t += dt) < q.vida);
    for (const q of P) { if (q.t < 0) continue; const k = q.t / q.vida, roce = Math.exp(-dt * q.roce); q.vx *= roce; q.vy = q.vy * roce + q.peso * dt; q.x += (q.vx + Math.sin(q.t * 3 + q.f) * 16) * dt; q.y += q.vy * dt; x.globalAlpha = Math.min(1, (1 - k) * 2.2) * (q.c ? 1 : .55 + .45 * Math.sin(q.t * 11 + q.f));
      if (q.c) { x.save(); x.translate(q.x * D, q.y * D); x.rotate(q.f + q.t * q.giro); x.scale(1, Math.cos(q.t * q.giro * 1.7 + q.f)); x.fillStyle = q.c; x.fillRect(-q.r * D, -q.r * .6 * D, q.r * 2 * D, q.r * 1.2 * D); x.restore(); } else { x.globalCompositeOperation = 'lighter'; const r = q.r * D; x.drawImage(m, q.x * D - r, q.y * D - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; } }
    x.globalAlpha = 1; vivo = P.length && d.open ? requestAnimationFrame(paso) : (P = [], x.clearRect(0, 0, c.width, c.height), 0); };
  const echa = (n, f) => { if (quieto) return; for (let k = 0; k < n; k++) P.push(f(k)); if (!vivo) { antes = performance.now(); vivo = requestAnimationFrame(paso); } }, r = Math.random;
  const centro = e => { const a = e.getBoundingClientRect(), b = d.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height * .42, a.width]; };
  return { estalla: (e, [p, l]) => { const [cx, cy, w] = centro(e); echa(190, k => { const an = -Math.PI / 2 + (r() - .5) * 1.5, v = 160 + 620 * r(), papel = k % 5 === 0; return { x: cx + (r() - .5) * w * .7, y: cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: -r() * .35, vida: 1.6 + r() * 1.9, roce: papel ? 2 : 1.7, peso: papel ? 330 : 120, r: papel ? 3 + r() * 5 : 1.5 + r() ** 3 * 9, f: r() * 6.3, giro: 3 + r() * 6, c: papel ? (k % 2 ? p : l) : '' }; }); },
    llueve: n => echa(n, () => ({ x: r() * d.clientWidth, y: -10, vx: 0, vy: 40 + r() * 70, t: -r() * 5, vida: 4 + r() * 3, roce: .2, peso: 14, r: 1.5 + r() ** 3 * 7, f: r() * 6.3 })), para: () => { P = []; } }; }

/* ───────── Lo que hay dentro ───────── */
const baja = (ruta, nombre, texto) => crea('a', 'btn dorado', texto, { href: RAIZ + ruta, download: nombre });
/* Fondos: se ven puestos en un móvil, con tu hora. La imagen grande solo se pide al elegirla */
function fondos(a) {
  const caja = crea('div', 'rg-fondos'), movil = crea('div', 'rg-movil'), im = crea('img', '', '', { width: 1290, height: 2796, decoding: 'async' }), hora = crea('div', 'rg-hora'), h = new Date(), lado = crea('div', 'rg-lado'), nombre = crea('p', 'rg-nombre'), tira = crea('div', 'rg-tira'); hora.setAttribute('aria-hidden', 'true'); nombre.setAttribute('aria-live', 'polite'); tira.setAttribute('role', 'group'); tira.setAttribute('aria-label', 'Elige un fondo');
  hora.append(crea('small', '', h.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')), crea('b', '', h.toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit' }))); movil.append(im, hora);
  const guarda = baja('', '', 'Descargar'), ruta = n => 'assets/img/reyes/' + n; let act = 0;
  const pon = k => { act = (k + FONDOS.length) % FONDOS.length; const [n, t, alt] = FONDOS[act]; movil.style.backgroundImage = `url("${RAIZ + ruta(n)}-m.jpg")`; im.classList.remove('lista'); im.src = RAIZ + ruta(n) + '.jpg'; im.alt = alt; nombre.textContent = t; guarda.href = RAIZ + ruta(n) + '.jpg'; guarda.download = 'el-sotano-del-doctor-' + n + '.jpg'; guarda.setAttribute('aria-label', 'Descargar el fondo «' + t + '»'); [...tira.children].forEach((b, i) => b.setAttribute('aria-pressed', i === act)); };
  im.onload = () => im.classList.add('lista');
  FONDOS.forEach(([n, t], i) => { const b = crea('button', '', '', { type: 'button', onclick: () => pon(i) }); b.setAttribute('aria-label', t); b.append(crea('img', '', '', { src: RAIZ + ruta(n) + '-m.jpg', alt: '', width: 430, height: 932 })); tira.append(b); });
  let x0 = null; movil.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true }); movil.addEventListener('touchend', e => { const q = x0 === null ? 0 : e.changedTouches[0].clientX - x0; if (Math.abs(q) > 45) pon(act + (q < 0 ? 1 : -1)); }, { passive: true });
  lado.append(crea('p', '', 'Seis imágenes nuestras para llevarlas encima todo el año.'), nombre, tira, guarda, crea('small', 'rg-nota', 'En iPhone, mantén pulsada la imagen grande para guardarla en Fotos. En Android, descárgala y elígela como fondo.')); caja.append(movil, lado); a.append(caja); pon(0); }
/* La ovación: el aplauso de verdad, para oírlo y para el teléfono */
function tono(a, polvo) {
  const s = crea('audio', '', '', { src: RAIZ + TONO, preload: 'auto' }), caja = crea('div', 'rg-tono'), b = crea('button', 'rg-toca', '', { type: 'button' }), barras = ONDA.map((v, i) => `<rect x="${i * 10 + 2}" y="${50 - v / 2}" width="6" height="${v}" rx="3"/>`).join(''), onda = pinta('rg-onda', ['', 'rg-va'].map(k => `<svg class="${k}" viewBox="0 0 560 100" preserveAspectRatio="none" aria-hidden="true">${barras}</svg>`).join('')), aviso = crea('p', 'rg-aviso'); aviso.setAttribute('role', 'status');
  const cara = () => { const on = !s.paused && !s.ended; caja.classList.toggle('suena', on); b.innerHTML = on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500v17L21 12z"/></svg>'; b.setAttribute('aria-label', on ? 'Parar la ovación' : 'Escuchar la ovación'); };
  const mide = () => { onda.style.setProperty('--va', (s.duration ? s.currentTime / s.duration * 100 : 0) + '%'); if (!s.paused && s.isConnected) requestAnimationFrame(mide); };
  b.onclick = () => { if (!s.paused) return s.pause(); if (s.error) s.load(); aviso.textContent = ''; s.play().then(() => { polvo.llueve(70); mide(); }, e => { if (e.name !== 'AbortError') aviso.textContent = 'No se ha podido cargar. Prueba otra vez.'; }); };
  s.onplay = s.onpause = cara; s.onended = () => { s.currentTime = 0; cara(); mide(); }; cara();
  caja.append(b, onda, s); a.append(crea('p', '', 'Ocho segundos de aplausos de verdad, grabados en nuestros conciertos. Para que cada llamada suene a noche grande.'), caja, aviso, baja(TONO, 'la-ovacion-el-sotano-del-doctor.m4a', 'Descargar el tono'), crea('small', 'rg-nota', 'En Android, descárgalo y elígelo en los ajustes de sonido. En iPhone se pone como tono con GarageBand.')); }
/* La carta: el vídeo vertical, con su lacre */
function carta(a) {
  const marco = crea('div', 'rg-carta'), v = crea('video', '', '', { src: RAIZ + CARTA.video, preload: 'metadata', playsInline: true }), cartel = crea('img', '', '', { src: RAIZ + CARTA.cartel, alt: '' }), b = crea('button', 'rg-lacre', '', { type: 'button' }), aviso = crea('p', 'rg-aviso'), t = crea('span', '', 'Abrir la carta'); aviso.setAttribute('role', 'status'); v.setAttribute('aria-label', 'La carta de la banda a los Reyes Magos'); cartel.onerror = () => cartel.remove();
  b.append(pinta('rg-sello', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.500v15L20 12z"/></svg>'), t); const tapa = si => { marco.classList.toggle('rueda', !si); v.controls = !si; };
  b.onclick = () => { aviso.textContent = ''; if (v.error) v.load(); v.play().then(() => { tapa(false); v.focus({ preventScroll: true }); }, e => { if (e.name !== 'AbortError') aviso.textContent = 'La carta aún viene de camino. Prueba otra vez dentro de un rato.'; }); };
  v.onended = () => { if (document.fullscreenElement) document.exitFullscreen(); tapa(true); t.textContent = 'Verla otra vez'; b.focus({ preventScroll: true }); };
  marco.append(v, cartel, b); a.append(crea('p', '', 'Este año también hemos escrito a los Reyes Magos. Ábrela con sonido.'), marco, aviso); }
/* Lo que la banda escribe en MusicBand: título, mensaje y enlace; los de YouTube se ven aquí mismo */
function propio(a, _, q) {
  if (q.texto) a.append(crea('p', '', q.texto)); let u = null; try { u = new URL(q.enlace); if (u.protocol !== 'https:') u = null; } catch (e) {} if (!u) return;
  const y = /(^|\.)youtube\.com$/.test(u.hostname) ? u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/) || [])[1] : u.hostname === 'youtu.be' ? u.pathname.slice(1) : '';
  if (/^[\w-]{11}$/.test(y || '')) { const f = crea('iframe', '', '', { src: 'https://www.youtube-nocookie.com/embed/' + y + '?rel=0&playsinline=1', title: q.titulo || 'Vídeo sorpresa', allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture' }); f.allowFullscreen = true; if (/\/shorts\//.test(u.pathname)) f.className = 'alto'; a.append(f); }
  else a.append(crea('a', 'btn', 'Descubrirlo', { href: u.href, target: '_blank', rel: 'noopener' })); }

/* ───────── La sala de los regalos ───────── */
export function regalos(lista, todas) {
  const h = new Date(), hoy = String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0'), suyos = (Array.isArray(lista) ? lista : []).slice(0, 8).filter(q => q && (q.titulo || q.texto || q.enlace));
  let L = suyos.length ? suyos : DE_SERIE;
  const d = crea('dialog', 'regalos'); d.setAttribute('aria-labelledby', 'rg-t'); const cab = crea('header'), cierra = crea('button', '', 'Cerrar ✕', { type: 'button', onclick: () => d.close() }); cab.append(crea('span', '', 'Reyes Magos'), cierra);
  const cuerpo = crea('div', 'rg-cuerpo'), t = crea('h3', '', '', { id: 'rg-t' }), sale = crea('div', 'rg-sale'), caja = crea('div', 'cajas'); cuerpo.append(t, crea('p', 'rg-lema', h.getMonth() === 0 && h.getDate() === 6 ? 'Feliz día de Reyes, de parte de toda la banda' : 'Feliz noche de Reyes, de parte de toda la banda'), sale, caja); d.append(cab, cuerpo);
  const polvo = polvoDeOro(d); let ocupado = false, abierto = null, turno = 0;
  const envuelve = foco => { const b = abierto; abierto = null; turno++; ocupado = false; sale.querySelectorAll('audio,video').forEach(m => m.pause()); sale.replaceChildren(); d.classList.remove('rg-dentro'); caja.querySelectorAll('.regalo').forEach(e => { e.getAnimations({ subtree: true }).forEach(q => q.cancel()); e.classList.remove('rg-vacio'); e.removeAttribute('aria-disabled'); }); if (foco && b) b.focus(); };
  const abre = async (q, i, b) => { if (ocupado) return; envuelve(); ocupado = true; const yo = turno; b.setAttribute('aria-disabled', 'true'); b.scrollIntoView({ block: 'nearest' });
    if (!quieto) await desenvuelve(b, i, polvo); if (yo !== turno || !d.open) return;
    const a = crea('article', 'rg-abierto', '', { tabIndex: -1 }), titulo = q.titulo || 'Tu regalo', deNuevo = crea('button', 'rg-otra', 'Envolverlo otra vez', { type: 'button', onclick: () => envuelve(true) }); a.setAttribute('aria-label', titulo); a.append(crea('h4', '', titulo)); (q.tipo || propio)(a, polvo, q); a.append(deNuevo);
    abierto = b; b.classList.add('rg-vacio'); b.lastChild.textContent = titulo; d.classList.add('rg-dentro'); sale.replaceChildren(a); cuerpo.scrollTo({ top: 0, behavior: 'instant' }); a.focus({ preventScroll: true }); ocupado = false; };
  const monta = () => { t.textContent = L.length > 1 ? 'Han dejado esto para ti' : 'Han dejado algo para ti'; caja.replaceChildren(...L.map((q, i) => { const cerrado = !todas && q.dia && q.dia > hoy, b = crea('button', 'regalo', '', { type: 'button', disabled: !!cerrado }), dice = cerrado ? 'Se abre el ' + +q.dia.slice(3) + ' de enero' : 'Abrir'; b.append(pinta('rg-caja', paquete(i)), crea('span', 'rg-dice', dice)); if (!cerrado) b.setAttribute('aria-label', 'Regalo ' + (i + 1) + ' de ' + L.length + ': abrir'); b.onclick = () => abre(q, i, b); return b; })); };
  monta();
  if (L === DE_SERIE) fetch(RAIZ + CARTA.video, { method: 'HEAD' }).then(r => { if (r.ok) return; L = L.filter(q => q.tipo !== carta); if (!abierto && !ocupado) monta(); }).catch(() => {});   // sin el vídeo no se enseña un regalo vacío
  document.body.append(d); const boton = crea('button', 'btn dorado', L.length > 1 ? 'Abre tus regalos' : 'Abre tu regalo', { type: 'button', onclick: () => { d.showModal(); polvo.llueve(60); } });
  d.addEventListener('close', () => { envuelve(); polvo.para(); monta(); boton.focus({ preventScroll: true }); }); d.onclick = e => { if (e.target === d) d.close(); }; document.querySelector('#llegada .btns').prepend(boton);
}
