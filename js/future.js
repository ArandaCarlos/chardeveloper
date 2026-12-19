/* ══════════════════════════════════════════════
   Landing v3: centro de control de agentes (hero en canvas),
   contadores con fuente, texto que se decodifica y nav sobre fondos oscuros.
   Datos del hero: empresa ficticia ("Importadora del Sur").
   ══════════════════════════════════════════════ */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  // Lo pesado arranca cuando la página ya cargó y el navegador está libre
  const afterLoad = fn => { const go = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200)); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); };

  /* ── NAV: cambia de tono sobre secciones oscuras ── */
  const nav = $('#nav');
  const darkSecs = $$('main > section.dark');
  let navTick = false;
  const navTone = () => {
    navTick = false;
    const y = 40;
    const onDark = darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    nav.classList.toggle('on-dark', onDark);
  };
  addEventListener('scroll', () => { if (!navTick) { navTick = true; requestAnimationFrame(navTone); } }, { passive: true });
  navTone();

  /* ── CONTADORES ── */
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target;
      el.closest('.stat')?.classList.add('counted');
      if (reduced) return;
      const end = +el.dataset.count;
      const t0 = performance.now();
      const dur = 1500;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0';
      requestAnimationFrame(tick);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ── PUNTOS: N de cada 100 ── */
  $$('.stat-dots').forEach(el => {
    const on = +el.style.getPropertyValue('--on') || 0;
    el.innerHTML = Array.from({ length: 100 }, (_, i) =>
      `<i${i < on ? ' class="on"' : ''} style="transition-delay:${reduced ? 0 : i * 14}ms"></i>`).join('');
  });

  /* ── EYEBROWS QUE SE DECODIFICAN ── */
  if (!reduced) {
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_#';
    const scramble = el => {
      const final = el.textContent;
      el.setAttribute('aria-label', final);
      let frame = 0;
      const total = 22;
      const run = () => {
        frame++;
        el.textContent = [...final].map((ch, i) => {
          if (ch === ' ') return ' ';
          return i < (frame / total) * final.length ? ch : glyphs[(Math.random() * glyphs.length) | 0];
        }).join('');
        if (frame < total) requestAnimationFrame(run);
        else { el.textContent = final; el.removeAttribute('aria-label'); }
      };
      run();
    };
    const sIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { sIO.unobserve(e.target); setTimeout(() => scramble(e.target), 150); } });
    }, { threshold: 1 });
    $$('main .eyebrow').forEach(el => sIO.observe(el));
  }

  /* ══════════════ HERO: CENTRO DE CONTROL ══════════════ */
  const hero = $('#hero');
  const canvas = $('#hxCanvas');
  const stage = $('#hxStage');
  if (!hero || !canvas || !stage) return;

  const ctx = canvas.getContext('2d');
  const list = $('#hxTraceList');
  const approveEl = $('#hxApprove');

  const AG = {
    mail: { label: 'Mails', color: '#1a8fd6' },
    docs: { label: 'Documentos', color: '#7b4dff' },
    pay: { label: 'Pagos', color: '#e08a00' },
    board: { label: 'Tablero', color: '#0e9f62' },
    erp: { label: 'ERP', color: '#3f55dd' },
    wa: { label: 'WhatsApp', color: '#1fa463' },
  };
  const keys = Object.keys(AG);
  keys.forEach((k, i) => { AG[k].phase = (i / keys.length) * Math.PI * 2; });

  let W = 0, H = 0, dpr = 1;
  let cx = 0, cy = 0, rx = 200, ry = 80, humanPos = { x: 0, y: 0 };
  let rot = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, px: -999, py: -999 };
  const dust = [];
  const packets = [];
  let humanPulse = 0, humanState = 'idle'; // idle | wait | ok
  const corePulse = { v: 0 };

  function layout() {
    const hr = hero.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, finePointer ? 2 : 1.5); // en celulares, menos píxeles para el canvas
    W = hr.width; H = hr.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const core = $('.hx-core', stage).getBoundingClientRect();
    const tx = parseFloat(getComputedStyle(stage).getPropertyValue('--cx')) || 0;
    const ty = parseFloat(getComputedStyle(stage).getPropertyValue('--cy')) || 0;
    cx = core.left - hr.left + core.width / 2 - tx;
    cy = core.top - hr.top + core.height / 2 - ty;
    rx = Math.min(sr.width * (W < 700 ? .4 : .44), 270);
    ry = rx * .4;
    humanPos = { x: cx - rx * .82, y: cy - ry - Math.min(64, sr.height * .13) };
    if (!dust.length) {
      const n = W < 700 ? 30 : 60;
      for (let i = 0; i < n; i++) dust.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, r: Math.random() * 1.3 + .3 });
    }
  }

  function agentPos(k) {
    const a = AG[k].phase + rot;
    const z = Math.sin(a); // -1 atrás, 1 adelante
    return { x: cx + Math.cos(a) * rx + mouse.x * (6 + z * 6), y: cy + z * ry + mouse.y * (6 + z * 6), z };
  }
  const corePos = () => ({ x: cx + mouse.x * 4, y: cy + mouse.y * 4, z: 0 });
  const humanP = () => ({ x: humanPos.x + mouse.x * 10, y: humanPos.y + mouse.y * 10, z: 1 });
  const P = id => id === 'core' ? corePos() : id === 'human' ? humanP() : agentPos(id);

  function bez(a, b, t) {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - Math.hypot(b.x - a.x, b.y - a.y) * .25;
    const u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y };
  }

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }

  function drawFrame(time) {
    ctx.clearRect(0, 0, W, H);
    mouse.x += (mouse.tx - mouse.x) * .05;
    mouse.y += (mouse.ty - mouse.y) * .05;

    // polvo de datos
    for (const d of dust) {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0) d.x = W; if (d.x > W) d.x = 0; if (d.y < 0) d.y = H; if (d.y > H) d.y = 0;
      const near = Math.hypot(d.x - mouse.px, d.y - mouse.py) < 140;
      ctx.fillStyle = near ? 'rgba(123,77,255,.55)' : 'rgba(63,85,221,.16)';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * (near ? 1.6 : 1), 0, 7); ctx.fill();
    }
    ctx.lineWidth = .6;
    for (let i = 0; i < dust.length; i++) {
      const a = dust[i];
      if (Math.hypot(a.x - mouse.px, a.y - mouse.py) > 170) continue;
      for (let j = i + 1; j < dust.length; j++) {
        const b = dust[j]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 110) { ctx.strokeStyle = `rgba(123,77,255,${.22 * (1 - d / 110)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }

    const c = corePos();
    // órbita
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.strokeStyle = 'rgba(20,26,61,.16)';
    ctx.setLineDash([2, 6]);
    ctx.lineDashOffset = -time * .01;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,26,61,.07)';
    ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.28, ry * 1.28, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // nodos ordenados por profundidad
    const nodes = keys.map(k => ({ k, ...agentPos(k) })).sort((a, b) => a.z - b.z);

    // conexiones al orquestador
    for (const n of nodes) {
      const g = ctx.createLinearGradient(c.x, c.y, n.x, n.y);
      g.addColorStop(0, 'rgba(123,77,255,.06)');
      g.addColorStop(1, hexA(AG[n.k].color, .3 + n.z * .1));
      ctx.strokeStyle = g; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(n.x, n.y); ctx.stroke();
    }
    // conexión a la persona
    const h = humanP();
    ctx.strokeStyle = humanState === 'wait' ? 'rgba(224,138,0,.6)' : humanState === 'ok' ? 'rgba(14,159,98,.55)' : 'rgba(224,138,0,.22)';
    ctx.setLineDash([4, 5]); ctx.lineDashOffset = -time * .02;
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(h.x, h.y); ctx.stroke(); ctx.setLineDash([]);

    // paquetes (detrás de los nodos frontales queda bien igual)
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t = Math.min(1, p.t + p.speed);
      const a = P(p.from), b = P(p.to);
      for (let s = 0; s < 14; s++) {
        const tt = Math.max(0, p.t - s * .018);
        const q = bez(a, b, tt);
        ctx.fillStyle = hexA(p.color, (1 - s / 14) * .45);
        ctx.beginPath(); ctx.arc(q.x, q.y, 3.2 * (1 - s / 16), 0, 7); ctx.fill();
      }
      const q = bez(a, b, p.t);
      const glow = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 18);
      glow.addColorStop(0, hexA(p.color, .45)); glow.addColorStop(1, hexA(p.color, 0));
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(q.x, q.y, 18, 0, 7); ctx.fill();
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(q.x, q.y, 3, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q.x, q.y, 1.3, 0, 7); ctx.fill();
      if (p.t >= 1) { packets.splice(i, 1); p.done && p.done(); if (p.to === 'core') corePulse.v = 1; }
    }

    // agentes
    for (const n of nodes) {
      const col = AG[n.k].color;
      const s = .78 + (n.z + 1) * .16;
      const alpha = .55 + (n.z + 1) * .22;
      const halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 30 * s);
      halo.addColorStop(0, hexA(col, .16 * alpha)); halo.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(n.x, n.y, 30 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = hexA(col, alpha);
      ctx.lineWidth = 1.5;
      ctx.shadowColor = 'rgba(20,26,61,.14)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.beginPath(); ctx.arc(n.x, n.y, 11 * s, 0, 7); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.stroke();
      ctx.fillStyle = hexA(col, alpha);
      ctx.beginPath(); ctx.arc(n.x, n.y, 4 * s, 0, 7); ctx.fill();
      ctx.font = `500 ${Math.round(11 * s)}px "Geist Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(20,26,61,${alpha * .85})`;
      ctx.fillText(AG[n.k].label, n.x, n.y + 26 * s);
    }

    // persona que aprueba
    humanPulse += .05;
    const hc = humanState === 'ok' ? '#0e9f62' : '#e08a00';
    const hr = 14 + (humanState === 'wait' ? Math.sin(humanPulse * 2) * 3 + 3 : 0);
    if (humanState === 'wait') {
      ctx.strokeStyle = hexA(hc, .35 - (humanPulse % 1) * .35);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(h.x, h.y, 14 + (humanPulse % 1) * 26, 0, 7); ctx.stroke();
    }
    const hh = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 40);
    hh.addColorStop(0, hexA(hc, .18)); hh.addColorStop(1, hexA(hc, 0));
    ctx.fillStyle = hh; ctx.beginPath(); ctx.arc(h.x, h.y, 40, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = hc; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(h.x, h.y, hr, 0, 7); ctx.fill(); ctx.stroke();
    // icono de persona
    ctx.fillStyle = hc;
    ctx.beginPath(); ctx.arc(h.x, h.y - 3, 3.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(h.x, h.y + 7, 6.5, Math.PI, 0); ctx.fill();
    ctx.font = '600 11px "Geist Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = hexA(hc, .95);
    ctx.fillText(humanState === 'ok' ? 'Ana · aprobó' : humanState === 'wait' ? 'Ana · revisando' : 'Ana · aprueba', h.x, h.y - 26);

    // pulso del núcleo (el núcleo se dibuja en el DOM; acá solo la onda)
    if (corePulse.v > 0) {
      ctx.strokeStyle = `rgba(123,77,255,${corePulse.v * .45})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, 40 + (1 - corePulse.v) * 70, 0, 7); ctx.stroke();
      corePulse.v = Math.max(0, corePulse.v - .025);
    }
    stage.style.setProperty('--cx', `${mouse.x * 4}px`);
    stage.style.setProperty('--cy', `${mouse.y * 4}px`);
  }

  /* ── Guion: cada escenario dispara paquetes y líneas del registro ── */
  const SCEN = [
    [
      { from: 'mail', to: 'core', who: 'mails', cls: 'a-mail', txt: 'leyó la factura A-0098 de Transportes Andinos' },
      { from: 'core', to: 'pay', who: 'orquestador', cls: 'a-core', txt: 'asignó la tarea a pagos' },
      { from: 'pay', to: 'human', who: 'pagos', cls: 'a-pay', txt: 'propuso la OP-1182 · $ 1.240.000', approval: true },
      { from: 'human', to: 'erp', who: 'Ana', cls: 'a-ok', txt: '✓ aprobó la OP-1182' },
      { from: 'erp', to: 'board', who: 'erp', cls: 'a-erp', txt: 'registró el pago y el asiento' },
      { who: 'registro', cls: 'a-log', txt: 'evento guardado · #8f3a2c' },
    ],
    [
      { from: 'mail', to: 'core', who: 'mails', cls: 'a-mail', txt: 'llegó el B/L del embarque 214' },
      { from: 'core', to: 'docs', who: 'orquestador', cls: 'a-core', txt: 'asignó la tarea a documentos' },
      { from: 'docs', to: 'erp', who: 'documentos', cls: 'a-docs', txt: 'archivó B/L, factura y packing list en la #214' },
      { from: 'erp', to: 'board', who: 'tablero', cls: 'a-board', txt: 'operación #214: documentación completa' },
      { who: 'registro', cls: 'a-log', txt: 'evento guardado · #8f3a2d' },
    ],
    [
      { from: 'wa', to: 'core', who: 'whatsapp', cls: 'a-wa', txt: 'un cliente pregunta por su embarque' },
      { from: 'core', to: 'erp', who: 'orquestador', cls: 'a-core', txt: 'consultó el estado en el ERP' },
      { from: 'erp', to: 'wa', who: 'whatsapp', cls: 'a-wa', txt: 'respondió: "sale el jueves desde Shanghái"' },
      { who: 'registro', cls: 'a-log', txt: 'conversación guardada · #8f3a2e' },
    ],
  ];

  let clock = 14 * 3600 + 32 * 60 + 4;
  const fmt = s => [s / 3600 | 0, (s / 60 | 0) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');

  function addLine(step, instant) {
    clock += 1 + (Math.random() * 2 | 0);
    const li = document.createElement('li');
    li.innerHTML = `<time>${fmt(clock)}</time><b class="${step.cls}">${step.who}</b><span>${step.txt}</span>`;
    if (!instant) li.classList.add('new');
    list.appendChild(li);
    while (list.children.length > 6) list.firstElementChild.remove();
  }

  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  let scen = 0, stepIdx = 0, running = false, raf = 0;

  function next() {
    if (!running) return;
    const steps = SCEN[scen];
    const st = steps[stepIdx];
    const go = () => {
      stepIdx++;
      if (stepIdx >= steps.length) { stepIdx = 0; scen = (scen + 1) % SCEN.length; later(next, 2200); }
      else later(next, 650);
    };
    if (!st.from) { addLine(st); go(); return; }
    packets.push({
      from: st.from, to: st.to, t: 0, speed: .016,
      color: st.to === 'human' ? '#e08a00' : st.from === 'human' ? '#0e9f62' : AG[st.from]?.color || '#7b4dff',
      done: () => {
        addLine(st);
        if (st.approval) {
          humanState = 'wait';
          approveEl.classList.remove('done', 'press');
          approveEl.classList.add('show');
          later(() => approveEl.classList.add('press'), 1700);
          later(() => { approveEl.classList.add('done'); humanState = 'ok'; go(); }, 2200);
          later(() => { approveEl.classList.remove('show'); }, 5200);
          later(() => { humanState = 'idle'; }, 6500);
        } else go();
      },
    });
  }

  let odd = false;
  function loop(t) {
    raf = requestAnimationFrame(loop);
    odd = !odd;
    if (!finePointer && odd) return; // en celulares alcanza con 30 cuadros por segundo
    rot += finePointer ? .0016 : .0032;
    drawFrame(t);
  }

  const startLayout = () => { layout(); new ResizeObserver(() => { layout(); if (reduced) drawFrame(0); }).observe(hero); };

  if (reduced) {
    startLayout();
    humanState = 'ok';
    addLine(SCEN[0][3], true); addLine(SCEN[0][4], true); addLine(SCEN[0][5], true);
    approveEl.classList.add('show', 'done');
    const once = () => drawFrame(0);
    document.fonts ? document.fonts.ready.then(once) : once();
    return;
  }

  if (finePointer) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mouse.px = e.clientX - r.left; mouse.py = e.clientY - r.top;
      mouse.tx = (mouse.px / r.width - .5) * 2;
      mouse.ty = (mouse.py / r.height - .5) * 2;
    });
    hero.addEventListener('pointerleave', () => { mouse.tx = mouse.ty = 0; mouse.px = mouse.py = -999; });
  }

  let inView = false;
  const sync = () => {
    const should = inView && !document.hidden;
    if (should && !running) { running = true; raf = requestAnimationFrame(loop); later(next, 700); }
    if (!should && running) { running = false; cancelAnimationFrame(raf); timers.splice(0).forEach(clearTimeout); packets.length = 0; }
  };
  afterLoad(() => {
    startLayout();
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: .05 }).observe(hero);
    document.addEventListener('visibilitychange', sync);
  });
})();
