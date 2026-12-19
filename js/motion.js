/* ══════════════════════════════════════════════
   Movimiento: scroll suave (Lenis) + animaciones al scrollear (GSAP).
   Sobrio a propósito: revelar, acompañar y guiar la lectura.
   Con prefers-reduced-motion no corre nada y queda el contenido quieto.
   ══════════════════════════════════════════════ */
(function () {
  'use strict';

  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const { gsap, ScrollTrigger, SplitText } = window;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const fine = window.matchMedia('(pointer: fine)').matches;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  document.documentElement.classList.add('has-motion');

  /* ── SCROLL SUAVE (solo en computadora) ── */
  let lenis = null;
  if (fine && window.Lenis) {
    document.documentElement.style.scrollBehavior = 'auto';
    lenis = new window.Lenis({
      lerp: .085,
      anchors: true,
      prevent: node => !!node.closest?.('.modal, .mob, [data-lenis-prevent]'),
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // Cuando un modal o el menú bloquean el scroll, Lenis también se frena
    new MutationObserver(() => {
      document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ['style'] });
  }

  /* ── TÍTULOS: entran línea por línea, con máscara ── */
  const headings = $$('main section:not(.hero) h2');
  headings.forEach(h => h.classList.remove('rv'));
  gsap.set(headings, { autoAlpha: 0 });
  const splitHeadings = () => headings.forEach(h => {
    gsap.set(h, { autoAlpha: 1 });
    SplitText.create(h, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'ln',
      autoSplit: true,
      onSplit: self => gsap.from(self.lines, {
        yPercent: 105,
        duration: 1.15,
        ease: 'expo.out',
        stagger: .09,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true },
      }),
    });
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(splitHeadings);

  /* ── TARJETAS: aparecen en grupo, escalonadas ── */
  const cardSel = '.prob, .card, .stat, .caps-list li, .case-c, .stp, .fit-col, .quote, .work, .faq details';
  const cards = $$(cardSel).filter(el => !el.closest('.hero'));
  cards.forEach(el => el.classList.remove('rv', 'd1', 'd2', 'd3', 'd4'));
  gsap.set(cards, { autoAlpha: 0, y: 36 });
  const reveal = batch => gsap.to(batch, {
    autoAlpha: 1,
    y: 0,
    duration: 1,
    ease: 'power3.out',
    stagger: .08,
    overwrite: true,
    clearProps: 'transform,opacity,visibility',
  });
  // onLeave cubre saltos largos (un link del menú que pasa de largo la tarjeta)
  ScrollTrigger.batch(cards, { start: 'top 90%', once: true, onEnter: reveal, onLeave: reveal });

  /* ── HERO: el texto se aleja con suavidad al bajar ── */
  gsap.to('.hero-v3 .hero-copy', {
    y: -70,
    autoAlpha: .25,
    ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  /* ── CASO REAL: el "antes" se apaga y el "después" toma el lugar ── */
  $$('.case-c').forEach(c => {
    const before = c.querySelector('.ba:not(.after)');
    const after = c.querySelector('.ba.after');
    const arrow = c.querySelector('.ba-arrow');
    if (!before || !after) return;
    gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 80%', end: 'top 40%', scrub: .6 } })
      .fromTo(before, { opacity: 1 }, { opacity: .45, ease: 'none' }, 0)
      .fromTo(arrow, { scaleY: 0, scaleX: 0, transformOrigin: '50% 0%' }, { scaleY: 1, scaleX: 1, ease: 'none' }, 0)
      .fromTo(after, { opacity: .2, x: 24 }, { opacity: 1, x: 0, ease: 'none' }, .1);
  });

  /* ── DATOS 2026: la sección acompaña con una leve profundidad ── */
  gsap.fromTo('.ahora .stats', { y: 60 }, {
    y: 0,
    ease: 'none',
    scrollTrigger: { trigger: '.ahora', start: 'top bottom', end: 'center center', scrub: true },
  });

  /* ── INTEGRACIONES: la cinta se acelera con la velocidad del scroll ── */
  const track = document.querySelector('.marquee-track');
  if (track && lenis) {
    let rate = 1;
    gsap.ticker.add(() => {
      const anim = track.getAnimations()[0];
      if (!anim) return;
      const target = 1 + Math.min(Math.abs(lenis.velocity) * .12, 4);
      rate += (target - rate) * .08;
      anim.playbackRate = rate;
    });
  }

  /* Recalcula posiciones cuando terminan de cargar fuentes e imágenes */
  // Red de seguridad: nada queda oculto si ya quedó arriba de la pantalla
  addEventListener('load', () => {
    ScrollTrigger.refresh();
    const missed = cards.filter(el => el.getBoundingClientRect().top < innerHeight && getComputedStyle(el).visibility === 'hidden');
    if (missed.length) reveal(missed);
  });
})();
