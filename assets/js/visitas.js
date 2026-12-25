/* visitas.js — EL CONTADOR DE VISITAS (25-12-2026)
   Cuenta cuánta gente entra, desde dónde llega y qué plantas mira. Sin cookies y sin datos personales:
   no guarda nada en el navegador, no manda ningún identificador y el servidor solo suma números por día.
   No cuenta: recargas, el paso de una página a otra de la web, los navegadores que piden no ser seguidos
   y los dispositivos de la banda que hayan entrado una vez con «?contar=no» (se deshace con «?contar=si»). */
(() => {
  const DESTINO = 'https://europe-west1-idoctormusicband.cloudfunctions.net/webVisit', BANDA = 'esdd', AQUI = /(^|\.)elsotanodeldoctor\.com$/;
  const n = navigator, q = new URLSearchParams(location.search), de = (q.get('de') || '').toLowerCase(), contar = q.get('contar');
  const casa = h => h.replace(/^www\./, '');

  /* «?contar=no»: este dispositivo deja de contar (para los de la banda). Es lo único que se guarda, y solo si se pide. */
  let fuera = false;
  try { if (contar === 'no') localStorage.setItem('esdd.nocontar', '1'); if (contar === 'si') localStorage.removeItem('esdd.nocontar'); fuera = localStorage.getItem('esdd.nocontar') === '1'; } catch (e) {}
  if (contar === 'no' || contar === 'si'){
    const c = document.createElement('div'); c.setAttribute('role', 'status');
    c.textContent = fuera ? 'Hecho: las visitas desde este dispositivo ya no se cuentan.' : 'Hecho: las visitas desde este dispositivo vuelven a contarse.';
    c.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;max-width:88vw;padding:12px 18px;border-radius:12px;background:#111;color:#f4ecdc;font:500 14px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.6);text-align:center';
    const pon = () => { document.body.appendChild(c); setTimeout(() => c.remove(), 6000); };
    document.body ? pon() : addEventListener('DOMContentLoaded', pon);
  }
  /* La etiqueta del enlace («?de=ig») y la de contar no se quedan en la barra: así no viajan si alguien copia la dirección */
  if (q.has('de') || q.has('contar')){ q.delete('de'); q.delete('contar'); const s = q.toString(); try { history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {} }

  if (fuera || n.webdriver || n.doNotTrack === '1' || n.globalPrivacyControl === true || !AQUI.test(location.hostname)) return;

  /* De dónde llega: la etiqueta del enlace, la página anterior o, si no hay, el navegador de dentro de cada red */
  let ref = ''; try { ref = casa(new URL(document.referrer).hostname); } catch (e) {}
  const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type;
  if (ref === casa(location.hostname) || nav === 'reload' || nav === 'back_forward') return;   // no es una visita nueva
  const ETIQUETA = { ig: 'instagram', fb: 'facebook', tt: 'tiktok', yt: 'youtube', wa: 'whatsapp', x: 'x', qr: 'qr', kit: 'kit', correo: 'correo', app: 'app' };
  const ua = n.userAgent || '';
  const porPagina = h => !h ? '' : /(^|\.)instagram\.com$/.test(h) ? 'instagram' : /(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/.test(h) ? 'facebook' : /(^|\.)tiktok\.com$/.test(h) ? 'tiktok'
    : /(^|\.)(youtube\.com|youtu\.be)$/.test(h) ? 'youtube' : /(^|\.)(whatsapp\.com|wa\.me)$/.test(h) ? 'whatsapp' : /^(t\.co|x\.com|twitter\.com)$/.test(h) ? 'x'
    : /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org|yandex\.[a-z]+|search\.brave\.com|qwant\.com)$/.test(h) ? 'buscador' : /idoctormusicband\.web\.app$/.test(h) ? 'app' : 'otra';
  const porNavegador = () => /Instagram/.test(ua) ? 'instagram' : /FBAN|FBAV|FB_IAB/.test(ua) ? 'facebook' : /musical_ly|BytedanceWebview|TikTok/i.test(ua) ? 'tiktok' : /WhatsApp/.test(ua) ? 'whatsapp' : 'directo';
  const origen = ETIQUETA[de] || porPagina(ref) || porNavegador();
  const aparato = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820 ? 'movil' : 'ordenador';
  const pagina = /^\/(index\.html)?$/.test(location.pathname) ? 'inicio' : /privacidad/.test(location.pathname) ? 'privacidad' : /enlaces/.test(location.pathname) ? 'enlaces' : 'otra';

  const manda = o => { const t = JSON.stringify({ b: BANDA, ...o });
    try { if (n.sendBeacon && n.sendBeacon(DESTINO, new Blob([t], { type: 'text/plain;charset=UTF-8' }))) return; } catch (e) {}
    try { fetch(DESTINO, { method: 'POST', body: t, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=UTF-8' } }).catch(() => {}); } catch (e) {} };

  /* La visita: una vez, cuando la página se ve de verdad (no al precargarla en segundo plano) */
  let contada = false;
  const visita = () => { if (contada || document.visibilityState !== 'visible') return; contada = true; manda({ v: 1, o: origen, d: aparato, p: pagina }); };
  visita(); document.addEventListener('visibilitychange', visita);

  /* Plantas vistas y cosas hechas: cada una se manda una sola vez por visita, en tandas */
  const hechas = new Set(), cola = { s: [], a: [] }; let reloj = 0;
  const suelta = () => { clearTimeout(reloj); reloj = 0; if (!cola.s.length && !cola.a.length) return; const o = {}; if (cola.s.length) o.s = cola.s.splice(0); if (cola.a.length) o.a = cola.a.splice(0); manda(o); };
  const apunta = (tipo, k) => { if (!k || hechas.has(tipo + k)) return; hechas.add(tipo + k); cola[tipo].push(k); if (!reloj) reloj = setTimeout(suelta, 12000); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') suelta(); });
  addEventListener('pagehide', suelta);
  window.esddCuenta = k => apunta('a', k);   // la propia web avisa de los formularios enviados

  const listo = () => {
    /* Una planta cuenta como vista si se queda un segundo en mitad de la pantalla */
    if ('IntersectionObserver' in window){
      const espera = {};
      const ojo = new IntersectionObserver(es => es.forEach(e => { const id = e.target.id; clearTimeout(espera[id]); if (e.isIntersecting) espera[id] = setTimeout(() => apunta('s', id), 1000); }), { rootMargin: '-40% 0px -40% 0px' });
      document.querySelectorAll('#descenso, .planta[id]').forEach(s => ojo.observe(s));
    }
    /* Ventanas que se abren */
    const VENTANA = { trescientos: 'escenario360', fototeca: 'fototeca', galeria: 'galeria', 'qr-dlg': 'qr' };
    if ('MutationObserver' in window) for (const id in VENTANA){ const d = document.getElementById(id); if (d) new MutationObserver(() => { if (d.open) apunta('a', VENTANA[id]); }).observe(d, { attributes: true, attributeFilter: ['open'] }); }
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', listo) : listo();

  /* Toques: redes, correo, el kit, la entrada y la bajada */
  document.addEventListener('click', ev => {
    const t = ev.target instanceof Element ? ev.target : null; if (!t) return;
    if (t.closest('#bajar')) apunta('a', 'bajar');
    if (t.closest('#e-comparte, #e-guarda')) apunta('a', 'entrada');
    const a = t.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href') || '';
    if (/^mailto:/i.test(h)) return apunta('a', 'correo');
    if (/\.pdf($|[?#])/i.test(h)) return apunta('a', 'kit');
    let host = ''; try { host = casa(new URL(a.href).hostname); } catch (e) {}
    if (!host || host === casa(location.hostname)) return;
    apunta('a', /instagram\.com$/.test(host) ? 'red-instagram' : /facebook\.com$/.test(host) ? 'red-facebook' : /(youtube\.com|youtu\.be)$/.test(host) ? 'red-youtube' : /tiktok\.com$/.test(host) ? 'red-tiktok'
      : /spotify\.com$/.test(host) ? 'red-spotify' : /^(x\.com|twitter\.com)$/.test(host) ? 'red-x' : /(whatsapp\.com|wa\.me)$/.test(host) ? 'red-whatsapp' : /idoctormusicband\.web\.app$/.test(host) ? 'interactivo' : a.closest('[data-redes]') ? 'red-otra' : '');
  }, true);

  /* Vídeos que alguien pone a propósito (los de fondo, mudos, no cuentan) */
  document.addEventListener('play', ev => { const v = ev.target; if (v && v.tagName === 'VIDEO' && (v.controls || !v.muted)) apunta('a', 'video'); }, true);
})();
