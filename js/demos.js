/* ══════════════════════════════════════════════
   Demos interactivas: caso real (pestañas) y "Hablá con tu empresa" (chat).
   Todo es ilustrativo, con datos ficticios.
   Con prefers-reduced-motion se muestran los estados finales, sin rotación automática.
   ══════════════════════════════════════════════ */
(function () {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // Corre fn solo mientras el elemento está en pantalla y la pestaña visible
  function whenVisible(el, onIn, onOut) {
    let seen = false;
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      seen && !document.hidden ? onIn() : onOut();
    }, { threshold: .35 }).observe(el);
    document.addEventListener('visibilitychange', () => (document.hidden || !seen ? onOut() : onIn()));
  }

  /* ── CASO REAL ── */
  const cs = $('#cs');
  if (cs) {
    document.documentElement.classList.add('js-cs');
    const tabs = $$('.cs-tab', cs);
    const panels = $$('.cs-p', cs);
    const DUR = 7000;
    let cur = 0, t0 = 0, raf = 0, running = false, paused = false, run = 0;

    const scripts = [
      null,
      async (p, id) => { // pagos: cada paso se completa en orden
        const steps = $$('.cs-steps li', p);
        steps.forEach(s => s.classList.remove('ok'));
        for (const s of steps) { await wait(550); if (id !== run) return; s.classList.add('ok'); }
      },
      async (p, id) => { // agente: escribe el pedido, propone, confirma
        const type = $('.cs-type', p), reply = $('.cs-reply', p), done = $('.cs-done', p), yes = $('.cs-yes', p);
        const txt = type.dataset.text;
        reply.classList.remove('show'); done.classList.remove('show'); yes.classList.remove('press');
        type.textContent = ''; type.classList.add('typing');
        for (let i = 1; i <= txt.length; i++) { if (id !== run) return; type.textContent = txt.slice(0, i); await wait(28); }
        type.classList.remove('typing');
        await wait(450); if (id !== run) return; reply.classList.add('show');
        await wait(1500); if (id !== run) return; yes.classList.add('press');
        await wait(350); if (id !== run) return; yes.classList.remove('press'); done.classList.add('show');
      },
      null,
    ];

    const finalState = p => {
      $$('.cs-steps li', p).forEach(s => s.classList.add('ok'));
      const type = $('.cs-type', p);
      if (type) { type.textContent = type.dataset.text; $('.cs-reply', p).classList.add('show'); $('.cs-done', p).classList.add('show'); }
    };

    function show(i, focus) {
      cur = (i + tabs.length) % tabs.length;
      run++;
      tabs.forEach((t, k) => {
        const on = k === cur;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        t.style.setProperty('--p', 0);
        panels[k].classList.toggle('on', on);
        panels[k].hidden = !on;
      });
      if (focus) tabs[cur].focus();
      const bar = tabs[cur].parentElement; // en mobile las pestañas son un carrusel horizontal
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: tabs[cur].offsetLeft - bar.offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
      const p = panels[cur];
      if (reduced) finalState(p);
      else if (scripts[cur]) scripts[cur](p, run);
      else { p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); } // reinicia animaciones CSS
      t0 = performance.now();
    }

    function tick(now) {
      if (!running) return;
      if (paused) t0 = now - (parseFloat(tabs[cur].style.getPropertyValue('--p')) || 0) * DUR;
      const prog = Math.min((now - t0) / DUR, 1);
      tabs[cur].style.setProperty('--p', prog);
      if (prog >= 1) show(cur + 1);
      raf = requestAnimationFrame(tick);
    }

    tabs.forEach((t, k) => {
      t.addEventListener('click', () => show(k));
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); show(cur + d, true); }
      });
    });
    cs.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') paused = true; });
    cs.addEventListener('pointerleave', () => { paused = false; });
    cs.addEventListener('focusin', () => { paused = true; });
    cs.addEventListener('focusout', () => { paused = false; });

    show(0);
    if (!reduced) {
      whenVisible(cs, () => {
        if (running) return;
        running = true; show(cur); raf = requestAnimationFrame(tick);
      }, () => { running = false; cancelAnimationFrame(raf); });
    }
  }

  /* ── HABLÁ CON TU EMPRESA ── */
  const body = $('#cvBody');
  const qs = $$('.cv-q button');
  if (body && qs.length) {
    const bars = (hs, cls = []) => '<span class="cv-chart" aria-hidden="true">' +
      hs.map((h, i) => `<i class="${cls[i] || ''}" style="--h:${h}"></i>`).join('') + '</span>';
    const icon = id => `<svg class="i"><use href="#${id}" /></svg>`;
    const CONV = [
      { q: '¿Cómo venimos este mes?',
        a: 'Diciembre va <b>12% arriba</b> de noviembre: $ 48,2 M facturados contra $ 43,0 M. Margen del 31%. Lo que más creció: fletes internacionales.' +
          bars([52, 61, 58, 70, 66, 84], ['', '', '', '', '', 'hi']) },
      { q: '¿Qué fue el gasto de $ 380.000 del martes?',
        a: 'Es la factura 0004-2210 de <b>Transportes Ruta 5</b>: flete Rosario–Buenos Aires de la operación 508. La aprobó Ana el martes a las 10:42.' +
          `<span class="cv-ref">${icon('i-folder')} Factura 0004-2210.pdf · Operación 508</span>` },
      { q: '¿En qué está la operación 508?',
        a: 'Está <b>en aduana</b>. Tenemos 3 de 4 documentos; falta el certificado de origen y ya se lo pedí al despachante. Arribo estimado: 23/12.' +
          `<span class="cv-ref">${icon('i-steps')} Embarque → Tránsito → <b>Aduana</b> → Entrega</span>` },
      { q: 'Si seguimos así, ¿cómo cerramos el trimestre?',
        a: 'Al ritmo actual, el trimestre cerraría en <b>$ 141 M</b>, un 9% más que el anterior. Es una proyección con los datos de hoy: si querés, la recalculo con otro escenario.' +
          bars([58, 63, 60, 68, 72, 76, 80], ['hi', 'hi', 'hi', 'hi', 'pr', 'pr', 'pr']) +
          '<span class="cv-legend" aria-hidden="true"><span>Real</span><span>Proyección</span></span>' },
      { q: '¿Cuánto cobra cada persona del equipo?', deny: true,
        a: 'Esa información <b>no está habilitada para tu rol</b>. Si la necesitás, la puede autorizar Dirección. Dejé registrada la consulta.' },
    ];
    const status = $('#cvStatus');
    let run = 0, auto = true, timer = 0, idx = 0, playing = false, vis = false;

    const msg = (cls, html) => {
      const d = document.createElement('div');
      d.className = 'cv-msg ' + cls + (reduced ? '' : ' pop');
      d.innerHTML = html;
      return d;
    };
    const trim = () => { while (body.children.length > 7) body.children[1].remove(); };

    async function play(i) {
      const id = ++run; idx = i;
      qs.forEach((b, k) => b.classList.toggle('on', k === i));
      const c = CONV[i];
      if (reduced) {
        body.replaceChildren(body.firstElementChild, msg('me', c.q), msg('bot' + (c.deny ? ' deny' : ''), c.a));
        return;
      }
      playing = true;
      body.append(msg('me', c.q)); trim();
      await wait(500); if (id !== run) return;
      status.textContent = 'escribiendo…';
      const typing = document.createElement('div');
      typing.className = 'cv-typing'; typing.innerHTML = '<i></i><i></i><i></i>';
      body.append(typing);
      await wait(1200); typing.remove(); if (id !== run) return;
      status.textContent = 'en línea';
      body.append(msg('bot' + (c.deny ? ' deny' : ''), c.a)); trim();
      playing = false;
      if (auto && vis) { clearTimeout(timer); timer = setTimeout(() => auto && play((idx + 1) % CONV.length), 5200); }
    }

    qs.forEach((b, k) => b.addEventListener('click', () => {
      auto = false; clearTimeout(timer);
      $$('.cv-typing', body).forEach(t => t.remove());
      status.textContent = 'en línea';
      play(k);
    }));

    if (!reduced) {
      // El primer intercambio ya está en el HTML; la rotación arranca al verlo
      whenVisible(body, () => {
        vis = true;
        if (!auto || timer || playing) return;
        timer = setTimeout(() => auto && play((idx + 1) % CONV.length), 3500);
      }, () => { vis = false; clearTimeout(timer); timer = 0; });
    }
  }

  /* ── CONTINUIDAD: los pasos se tildan ── */
  const kn = $('#knCard');
  if (kn) {
    const steps = $$('.kn-ans li', kn);
    if (reduced) steps.forEach(s => s.classList.add('ok'));
    else {
      let done = false;
      new IntersectionObserver(async ([e], o) => {
        if (!e.isIntersecting || done) return;
        done = true; o.disconnect();
        for (const s of steps) { await wait(700); s.classList.add('ok'); }
      }, { threshold: .5 }).observe(kn);
    }
  }
})();
