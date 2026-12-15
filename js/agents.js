/* ══════════════════════════════════════════════
   Landing v2: oficina de agentes, niveles, mockups y confianza.
   Todos los datos son de una empresa ficticia ("Importadora del Sur").
   ══════════════════════════════════════════════ */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Corre fn solo mientras el elemento está en pantalla y la pestaña visible */
  function whileVisible(el, start, stop, threshold = .25) {
    if (!el) return;
    let inView = false;
    let running = false;
    const sync = () => {
      const should = inView && !document.hidden;
      if (should && !running) { running = true; start(); }
      if (!should && running) { running = false; stop(); }
    };
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold }).observe(el);
    document.addEventListener('visibilitychange', sync);
  }

  /* ── OFICINA DE AGENTES (hero) ── */
  const office = $('#tilt.office');
  const logEl = $('#officeLog');
  const card = $('#approveCard');
  const clockEl = $('#officeClock');

  if (office && logEl) {
    const agents = Object.fromEntries($$('.agent', office).map(a => [a.dataset.agent, a]));
    const names = { mail: 'Lector de mails', docs: 'Documentación', pay: 'Gastos y pagos', board: 'Tablero' };

    // Estados y eventos de cada agente, en orden
    const script = {
      mail: [
        { st: 'leyendo 3 mails', w: 60, ev: 'leyó la factura A-0098' },
        { st: 'clasificando 2 adjuntos', w: 80, ev: 'detectó un B/L de la operación #214' },
        { st: 'esperando mails nuevos', w: 100, ev: 'derivó un reclamo a Lucía' },
        { st: 'leyendo 5 mails', w: 30, ev: 'leyó el aviso de arribo de la #217' },
      ],
      docs: [
        { st: 'armando carpeta de operación #214', w: 57, ev: 'archivó el B/L en la #214' },
        { st: 'pidiendo el certificado de origen', w: 71, ev: 'pidió el certificado al proveedor' },
        { st: 'carpeta #214 completa', w: 100, ev: 'marcó la #214 en verde' },
        { st: 'abriendo carpeta de operación #217', w: 14, ev: 'creó la carpeta de la #217' },
      ],
      board: [
        { st: 'actualizado hace 1 min', w: 100, ev: 'sumó 3 cobros del banco' },
        { st: 'conciliando el banco', w: 45, ev: 'concilió 12 movimientos' },
        { st: 'actualizando facturación', w: 70, ev: 'actualizó la facturación del mes' },
      ],
      pay: [
        { st: 'validando 2 comprobantes', w: 40, ev: 'validó un ticket de Martín' },
        { st: 'cargando el gasto de combustible', w: 65, ev: 'cargó un gasto de $ 38.500' },
      ],
    };
    const idx = { mail: 0, docs: 0, board: 0, pay: 0 };

    let h = 14, m = 32;
    const now = () => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const tick = () => {
      if (++m === 60) { m = 0; h++; }
      if (clockEl) clockEl.textContent = now();
    };

    function setAgent(key, st, w, wait = false) {
      const a = agents[key];
      if (!a) return;
      const txt = $('.agent-txt', a);
      a.classList.toggle('wait', wait);
      txt.classList.add('swap');
      setTimeout(() => { txt.textContent = st; txt.classList.remove('swap'); }, 260);
      $('.agent-bar i', a).style.width = w + '%';
    }

    function log(key, html, appr = false) {
      const li = document.createElement('li');
      li.dataset.a = key;
      if (appr) li.className = 'appr';
      li.innerHTML = `<time>${now()}</time><span>${html}</span>`;
      logEl.prepend(li);
      while (logEl.children.length > 6) logEl.lastElementChild.remove();
    }

    function step(key) {
      const list = script[key];
      const s = list[idx[key]++ % list.length];
      setAgent(key, s.st, s.w);
      log(key, `<b>${names[key]}</b> ${s.ev}`);
    }

    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    function approval() {
      setAgent('pay', 'esperando aprobación de Ana', 90, true);
      log('pay', `<b>${names.pay}</b> propuso la orden de pago #OP-1182`);
      card.classList.remove('press', 'done');
      later(() => card.classList.add('show'), 500);
      later(() => card.classList.add('press'), 2300);
      later(() => {
        card.classList.add('done');
        tick();
        log('pay', '<b>Ana</b> aprobó la orden #OP-1182', true);
        setAgent('pay', 'emitiendo la orden #OP-1182', 100);
      }, 2800);
      later(() => card.classList.remove('show'), 5200);
    }

    // Ciclo: tres pasos de agentes y una aprobación humana
    const order = ['mail', 'docs', 'board', 'pay', 'mail', 'docs', 'APPROVAL', 'board', 'mail', 'docs', 'pay', 'APPROVAL'];
    let k = 0, loop = null;

    function beat() {
      const what = order[k++ % order.length];
      if (Math.random() < .55) tick();
      if (what === 'APPROVAL') approval();
      else step(what);
    }

    if (reduced) {
      // Estado fijo y completo: la aprobación ya confirmada
      card.classList.add('show', 'done');
    } else {
      const start = () => { loop = setInterval(beat, 2800); later(beat, 900); };
      const stop = () => { clearInterval(loop); timers.splice(0).forEach(clearTimeout); };
      // Arranca después de la carga, para no competir con el primer render
      const boot = () => whileVisible(office, start, stop, .2);
      if (document.readyState === 'complete') setTimeout(boot, 600);
      else addEventListener('load', () => setTimeout(boot, 600), { once: true });
    }
  }

  /* ── NIVELES DE AUTONOMÍA ── */
  const lvl = $('#lvl');
  if (lvl) {
    const tabs = $$('[role="tab"]', lvl);
    const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const fill = $('#lvlFill');

    function select(i, focus) {
      tabs.forEach((t, j) => {
        const on = j === i;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const p = panels[j];
        p.hidden = !on;
        p.classList.toggle('on', on);
        p.classList.remove('is-play');
      });
      void panels[i].offsetWidth; // reinicia las animaciones de la escena
      panels[i].classList.add('is-play');
      if (fill) fill.style.width = ((i + .5) / tabs.length * 100) + '%';
      if (focus) {
        tabs[i].focus();
        tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      }
    }

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', e => {
        const n = tabs.length;
        let to = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % n;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + n) % n;
        if (e.key === 'Home') to = 0;
        if (e.key === 'End') to = n - 1;
        if (to !== null) { e.preventDefault(); select(to, true); }
      });
    });

    // La escena del nivel inicial se reproduce cuando la sección entra en pantalla
    panels[0].classList.remove('is-play');
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const cur = tabs.findIndex(t => t.classList.contains('on'));
      select(cur < 0 ? 0 : cur);
    }, { threshold: .35 }).observe(lvl);
  }

  /* ── MOCKUPS EN LOOP: solo se animan en pantalla ── */
  if (!reduced) {
    $$('.viz.loop').forEach(v => whileVisible(v,
      () => v.classList.add('playing'),
      () => v.classList.remove('playing'), .3));
  }

  /* ── REGISTRO DE AUDITORÍA ── */
  const auditBody = $('#auditBody');
  let auditH = 14, auditM = 32;
  const auditNow = () => {
    if (++auditM === 60) { auditM = 0; auditH++; }
    return `${auditH}:${String(auditM).padStart(2, '0')}`;
  };
  function auditRow(who, isAgent, what, appr, cls) {
    if (!auditBody) return;
    const initials = isAgent ? 'ag' : who.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const row = document.createElement('div');
    row.className = 'audit-row' + (reduced ? '' : ' new');
    row.setAttribute('role', 'row');
    row.innerHTML = `<span role="cell">${auditNow()}</span>
      <span role="cell"><i class="who${isAgent ? ' ag' : ''}">${initials}</i>${who}</span>
      <span role="cell">${what}</span>
      <span role="cell" class="${cls}">${appr}</span>`;
    auditBody.prepend(row);
    while (auditBody.children.length > 4) auditBody.lastElementChild.remove();
  }

  if (auditBody && !reduced) {
    const feed = [
      ['Agente de mails', true, 'Leyó 4 mails y archivó 3 adjuntos', 'automático', 'dim'],
      ['Agente de pagos', true, 'Propuso pagar $ 312.000 a Logística Río', 'Martín G. ✓', 'ok'],
      ['Ana R.', false, 'Cambió el vencimiento de la factura B-1203', '—', 'dim'],
      ['Agente de documentos', true, 'Pidió el certificado de origen de la #214', 'automático', 'dim'],
      ['Agente de pagos', true, 'Generó la orden de pago #OP-1183', 'Ana R. ✓', 'ok'],
      ['Lucía M.', false, 'Subió el despacho de la operación #217', '—', 'dim'],
    ];
    let fi = 0, auditTimer = null;
    whileVisible($('.audit'),
      () => { auditTimer = setInterval(() => auditRow(...feed[fi++ % feed.length]), 3800); },
      () => clearInterval(auditTimer), .3);
  }

  /* ── HUMANO EN EL MEDIO (interactivo) ── */
  const hitl = $('#hitl');
  if (hitl) {
    const what = $('#hitlWhat');
    const btns = $('#hitlBtns');
    const res = $('#hitlRes');
    const proposals = [
      { html: 'Pagar <b>$ 1.240.000</b> a Transportes Andinos (factura A-0098)', act: 'Pagar $ 1.240.000 a Transportes Andinos', reason: 'falta la factura firmada' },
      { html: 'Enviar al despachante los <b>3 documentos</b> de la operación #214', act: 'Enviar 3 documentos de la #214 al despachante', reason: 'falta el certificado de origen' },
      { html: 'Reclamar a Embalajes Sur una diferencia de <b>$ 46.000</b>', act: 'Reclamar diferencia de $ 46.000 a Embalajes Sur', reason: 'ya se habló por teléfono' },
    ];
    let pi = 0;

    function show(i) {
      const p = proposals[i];
      what.innerHTML = p.html;
      btns.hidden = false;
      res.hidden = true;
    }

    btns.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const p = proposals[pi];
      const yes = b.dataset.d === 'yes';
      btns.hidden = true;
      res.hidden = false;
      res.className = 'hitl-res ' + (yes ? 'ok' : 'no');
      res.innerHTML = (yes
        ? '✓ Aprobado por vos. Quedó en el registro.'
        : `✕ Rechazado: ${p.reason}. Quedó en el registro.`)
        + '<button type="button" class="again">Probar con otra</button>';
      auditRow('Vos', false, p.act, yes ? 'Aprobado ✓' : 'Rechazado ✕', yes ? 'ok' : 'no');
      $('.again', res).focus();
    });

    res.addEventListener('click', e => {
      if (!e.target.closest('.again')) return;
      pi = (pi + 1) % proposals.length;
      show(pi);
      $('button', btns).focus();
    });
  }

  /* ── VIDEOS LIVIANOS: el iframe de YouTube se carga recién al hacer clic ── */
  $$('.yt').forEach(box => {
    const id = (box.dataset.yt || '').trim();
    if (!id) return; // sin link todavía: queda el placeholder
    box.classList.add('ready');
    box.style.setProperty('--thumb', `url(https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg)`);
    box.setAttribute('role', 'button');
    box.tabIndex = 0;
    box.setAttribute('aria-label', 'Reproducir video: ' + (box.dataset.title || ''));
    const load = () => {
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0"
        title="${box.dataset.title || 'Video'}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
      box.classList.remove('ready');
      box.removeAttribute('role');
      box.removeAttribute('tabindex');
    };
    box.addEventListener('click', load, { once: true });
    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); load(); }
    });
  });
})();
