/* ==========================================================================
   MOTOR DE MOVIMENTO — Lenis Smooth Scroll + GSAP 3 + ScrollTrigger
   - Rolagem suave com inércia (Lenis) sincronizada ao ticker do GSAP
   - Transição de entrada ÚNICA e distinta para cada seção principal
   - Linha de conexão sutil (referência a redes) acompanhando a rolagem
   - Navegação fluida com View Transitions API + fallback suave
   - Respeito integral a prefers-reduced-motion
   ========================================================================== */

(function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ------------------------------------------------------------------------
     1. LENIS SMOOTH SCROLL (com inércia fluida a 60fps, desativado se reduced)
     ------------------------------------------------------------------------ */
  let lenis = null;
  if (!reducedMotion && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4
    });

    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  /* ------------------------------------------------------------------------
     2. BARRA DE PROGRESSO + LINHA DE CONEXÃO SVG (LIGANDO AS SEÇÕES)
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scroll-progress');
  const railLine = document.getElementById('rail-active');
  const railNodes = document.querySelectorAll('.rail-node');
  const siteNav = document.getElementById('site-nav');
  const navLinks = document.querySelectorAll('.nav-links a');
  const mainSections = Array.from(document.querySelectorAll('section[id]'));

  let railLen = 0;
  if (railLine) {
    railLen = railLine.getTotalLength();
    railLine.style.strokeDasharray = railLen;
    railLine.style.strokeDashoffset = railLen;
  }

  function updateScrollIndicators() {
    const y = window.scrollY;
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, y / maxY));

    if (progressBar) {
      progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    }
    if (railLine) {
      railLine.style.strokeDashoffset = (railLen * (1 - ratio)).toFixed(2);
    }
    if (siteNav) {
      siteNav.classList.toggle('is-scrolled', y > 48);
    }

    // Identifica seção ativa e ilumina o nó correspondente na linha de conexão
    let activeIdx = 0;
    mainSections.forEach((sec, idx) => {
      if (y >= sec.offsetTop - window.innerHeight * 0.35) {
        activeIdx = idx;
      }
    });

    const activeId = mainSections[activeIdx] ? mainSections[activeIdx].id : 'hero';
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
    });
    railNodes.forEach((node, idx) => {
      node.classList.toggle('lit', idx <= activeIdx);
    });
  }

  window.addEventListener('scroll', updateScrollIndicators, { passive: true });
  updateScrollIndicators();

  /* ------------------------------------------------------------------------
     3. NAVEGAÇÃO ANIMADA ENTRE SEÇÕES (View Transitions API + Lenis)
     ------------------------------------------------------------------------ */
  const veil = document.getElementById('route-veil');
  const navList = document.getElementById('nav-links');
  const navToggle = document.getElementById('nav-toggle');

  if (navToggle && navList) {
    navToggle.addEventListener('click', () => {
      const open = navList.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      if (navList) navList.classList.remove('open');

      const navigate = () => {
        if (lenis) {
          lenis.scrollTo(targetEl, { duration: 1.35, offset: -12 });
        } else {
          targetEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      };

      if (reducedMotion) {
        navigate();
        return;
      }

      // Usa View Transitions API nativa quando disponível; senão usa véu suave
      if (typeof document.startViewTransition === 'function') {
        document.startViewTransition(() => {
          navigate();
        });
      } else if (veil) {
        veil.classList.add('active');
        setTimeout(() => {
          navigate();
          setTimeout(() => veil.classList.remove('active'), 260);
        }, 180);
      } else {
        navigate();
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. CURSOR SUTIL (ponto + anel com inércia GSAP)
     ------------------------------------------------------------------------ */
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!reducedMotion && hasGSAP && dot && ring && window.matchMedia('(hover: hover)').matches) {
    const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
    const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
    const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.36, ease: 'power3.out' });
    const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.36, ease: 'power3.out' });

    window.addEventListener('mousemove', (e) => {
      moveDotX(e.clientX);
      moveDotY(e.clientY);
      moveRingX(e.clientX);
      moveRingY(e.clientY);
    });

    document.querySelectorAll('a, button, [data-zoom]').forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });
  }

  /* ------------------------------------------------------------------------
     5. ANIMAÇÕES COREOGRAFADAS POR SEÇÃO (CADA SEÇÃO TEM TRANSIÇÃO PRÓPRIA)
     ------------------------------------------------------------------------ */
  if (!reducedMotion && hasGSAP) {
    /* HERO: Máscara tipográfica por linha + revelação editorial do retrato da Ana */
    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    heroTl
      .from('.hero-portrait-mask', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.35 }, 0.1)
      .from('.hero-portrait-bg', { scale: 1.12, duration: 1.6, ease: 'power2.out' }, 0.1)
      .from('.hero-portrait-caption', { y: 16, opacity: 0, duration: 0.8 }, 0.65)
      .from('.hero-kicker', { y: 18, opacity: 0, duration: 0.8 }, 0.15)
      .from('.hero-name .line-inner', { yPercent: 112, duration: 1.15, stagger: 0.12 }, 0.22)
      .from('.hero-statement', { y: 26, opacity: 0, duration: 0.95 }, 0.52)
      .from('.hero-links', { y: 20, opacity: 0, duration: 0.85 }, 0.68)
      .from('.hero-numbers > div', { y: 20, opacity: 0, duration: 0.75, stagger: 0.08 }, 0.78);

    // Parallax sutil do retrato ao sair do Hero
    gsap.to('.hero-portrait-bg', {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* SEÇÃO 01 (#sobre): TRANSIÇÃO TIPO CORTINA VERTICAL + MANIFESTO */
    gsap.from('#sobre', {
      clipPath: 'inset(10% 0% 0% 0%)',
      duration: 1.1,
      ease: 'expo.out',
      scrollTrigger: { trigger: '#sobre', start: 'top 88%', once: true }
    });

    gsap.from('#sobre .manifesto-text, #sobre .sobre-prose p', {
      y: 36,
      opacity: 0,
      duration: 0.95,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#sobre .sobre-intro', start: 'top 78%', once: true }
    });

    gsap.from('#sobre .interest-row', {
      y: 30,
      opacity: 0,
      duration: 0.8,
      stagger: 0.09,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#sobre .interests-list', start: 'top 82%', once: true }
    });

    /* PARALLAX EM TODOS OS INTERLÚDIOS FOTOGRÁFICOS EM TELA CHEIA */
    gsap.utils.toArray('.photo-chapter').forEach((chapter) => {
      const bg = chapter.querySelector('.photo-chapter-bg');
      if (!bg) return;
      gsap.fromTo(
        bg,
        { yPercent: -8, scale: 1.08 },
        {
          yPercent: 8,
          scale: 1.0,
          ease: 'none',
          scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: true }
        }
      );
    });

    /* SEÇÃO 02 (#projetos): DESLIZE LATERAL ALTERNADO + MÁSCARA COM ZOOM LENTO */
    gsap.utils.toArray('.project-piece').forEach((piece, idx) => {
      const media = piece.querySelector('.piece-frame');
      const img = piece.querySelector('.piece-frame img');
      const copy = piece.querySelector('.piece-copy');
      const fromX = idx % 2 === 0 ? -48 : 48;

      if (media) {
        gsap.from(media, {
          clipPath: idx % 2 === 0 ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)',
          duration: 1.15,
          ease: 'expo.out',
          scrollTrigger: { trigger: piece, start: 'top 82%', once: true }
        });
      }
      if (img) {
        gsap.from(img, {
          scale: 1.18,
          duration: 1.35,
          ease: 'expo.out',
          scrollTrigger: { trigger: piece, start: 'top 82%', once: true }
        });
      }
      if (copy) {
        gsap.from(copy, {
          x: -fromX * 0.6,
          opacity: 0,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: { trigger: piece, start: 'top 80%', once: true }
        });
      }
    });

    /* SEÇÃO 03 (#acoes): MÁSCARA CIRCULAR EXPANSIVA NA FOTO DE ENSINO */
    const circleStage = document.querySelector('#acoes .circle-stage');
    if (circleStage) {
      gsap.fromTo(
        circleStage,
        { clipPath: 'circle(12% at 50% 50%)' },
        {
          clipPath: 'circle(140% at 50% 50%)',
          ease: 'power2.out',
          scrollTrigger: {
            trigger: circleStage,
            start: 'top 85%',
            end: 'top 15%',
            scrub: 0.7
          }
        }
      );
    }

    gsap.utils.toArray('.teaching-row').forEach((row) => {
      gsap.from(row, {
        y: 44,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: row, start: 'top 86%', once: true }
      });
    });

    /* SEÇÃO 04 (#certificados): DESLIZE HORIZONTAL EM CASCATA */
    gsap.from('#certificados .cert-entry', {
      x: -36,
      opacity: 0,
      duration: 0.7,
      stagger: 0.06,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#certificados .cert-list', start: 'top 82%', once: true }
    });

    /* SEÇÃO 05 (#livros): FADE COM ZOOM SUAVE */
    const booksBanner = document.querySelector('#livros .photo-chapter');
    if (booksBanner) {
      gsap.from(booksBanner, {
        opacity: 0,
        scale: 1.06,
        duration: 1.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: booksBanner, start: 'top 85%', once: true }
      });
    }

    gsap.from('#livros .book-entry', {
      y: 36,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: '#livros .books-grid', start: 'top 82%', once: true }
    });

    /* SEÇÃO 06 (#contato): SOBREPOSIÇÃO (STACKING REVEAL) EM ESCURO PROFUNDO */
    gsap.from('#contato .contact-grid > *', {
      y: 48,
      opacity: 0,
      duration: 1.0,
      stagger: 0.16,
      ease: 'expo.out',
      scrollTrigger: { trigger: '#contato', start: 'top 80%', once: true }
    });
  }

  /* ------------------------------------------------------------------------
     6. FILTROS, LIGHTBOX & ENVIO REAL DE E-MAIL (FormSubmit AJAX)
     ------------------------------------------------------------------------ */
  function bindFilter(group, selector) {
    const btns = document.querySelectorAll(`[data-fgroup="${group}"]`);
    const items = document.querySelectorAll(selector);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-f');
        items.forEach((item) => {
          const cats = (item.getAttribute('data-cat') || '').split(' ');
          item.classList.toggle('is-hidden', filter !== 'all' && !cats.includes(filter));
        });
        if (hasGSAP) ScrollTrigger.refresh();
      });
    });
  }
  bindFilter('cases', '.project-piece');
  bindFilter('certs', '.cert-entry');

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-cap');
  const lbClose = document.getElementById('lightbox-close');

  document.querySelectorAll('[data-zoom]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!lb || !lbImg) return;
      lbImg.src = el.getAttribute('data-zoom');
      lbImg.alt = el.getAttribute('data-cap') || '';
      if (lbCap) lbCap.textContent = el.getAttribute('data-cap') || '';
      lb.classList.add('open');
      if (lenis) lenis.stop();
    });
  });

  const closeLb = () => {
    if (!lb) return;
    lb.classList.remove('open');
    if (lenis) lenis.start();
  };
  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lb) lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  // Formulário com envio real via FormSubmit
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('submit-btn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nome = document.getElementById('nome').value.trim();
      const email = document.getElementById('email').value.trim();
      const assunto = document.getElementById('assunto').value.trim();
      const msg = document.getElementById('mensagem').value.trim();

      if (!nome || !email || !msg) {
        if (feedback) feedback.textContent = 'Preencha nome, e-mail e mensagem antes de enviar.';
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
      }
      if (feedback) feedback.textContent = '';

      try {
        const res = await fetch('https://formsubmit.co/ajax/anapeixoto.oficial@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name: nome,
            email: email,
            _subject: assunto ? `[Portfólio] ${assunto}` : `[Portfólio] Nova mensagem de ${nome}`,
            message: msg,
            _template: 'table',
            _captcha: 'false'
          })
        });
        const data = await res.json();
        if (res.ok && (data.success === 'true' || data.success === true)) {
          form.reset();
          if (feedback) feedback.textContent = 'Mensagem enviada com sucesso para anapeixoto.oficial@gmail.com.';
        } else {
          throw new Error(data.message || 'Falha no envio');
        }
      } catch (err) {
        if (feedback) feedback.textContent = 'Abrindo seu cliente de e-mail como alternativa...';
        const s = encodeURIComponent(assunto || 'Contato via Portfólio — Ana Peixoto');
        const b = encodeURIComponent(`Nome: ${nome}\nE-mail: ${email}\n\n${msg}`);
        window.location.href = `mailto:anapeixoto.oficial@gmail.com?subject=${s}&body=${b}`;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Enviar Mensagem';
        }
      }
    });
  }
})();
