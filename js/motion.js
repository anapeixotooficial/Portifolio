/* ==========================================================================
   MOTION ENGINE — GSAP 3 + ScrollTrigger + Cursor Magnético + Marquee Cinético
   ========================================================================== */

(function () {
  const hasGSAP = typeof window.gsap !== 'undefined';
  if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ---------- 1. THEME TOGGLE ---------- */
  const modeBtn = document.getElementById('mode-toggle');
  const saved = localStorage.getItem('ana-v2-theme');
  if (saved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (modeBtn) modeBtn.textContent = 'ESC';
  }
  if (modeBtn) {
    modeBtn.addEventListener('click', () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('ana-v2-theme', 'dark');
        modeBtn.textContent = 'CLARO';
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('ana-v2-theme', 'light');
        modeBtn.textContent = 'ESCURO';
      }
    });
  }

  /* ---------- 2. PRELOADER HANDSHAKE TCP/IP + REVEAL DO HERO ---------- */
  const preloader = document.getElementById('preloader');
  const preNum = document.getElementById('preloader-num');
  const preStep = document.getElementById('preloader-step');
  const preBar = document.getElementById('preloader-bar-fill');

  function runHeroIntro() {
    if (!hasGSAP) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero-top-row', { y: 20, opacity: 0, duration: 0.7 })
      .from('.hero-headline .line-inner', {
        yPercent: 115,
        duration: 1.05,
        stagger: 0.11
      }, '-=0.4')
      .from('.hero-bio, .hero-actions', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1
      }, '-=0.65')
      .from('.tel-cell', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07
      }, '-=0.6')
      .from('.hero-stage', {
        clipPath: 'inset(12% 0% 12% 0%)',
        opacity: 0,
        duration: 1.0
      }, '-=0.85');
  }

  if (preloader && hasGSAP) {
    const obj = { p: 0 };
    const tlPre = gsap.timeline();
    tlPre.to(obj, {
      p: 100,
      duration: 1.05,
      ease: 'power2.inOut',
      onUpdate: () => {
        const v = Math.round(obj.p);
        if (preNum) preNum.textContent = String(v).padStart(3, '0') + '%';
        if (preBar) preBar.style.width = v + '%';
        if (preStep) {
          if (v < 35) preStep.textContent = '[01/03] SYN → CONECTANDO AO NÓ IFBA-SAJ';
          else if (v < 75) preStep.textContent = '[02/03] SYN-ACK → NEGOCIANDO OPENFLOW 1.3 + WCAG';
          else preStep.textContent = '[03/03] ACK → SESSÃO ESTABELECIDA';
        }
      }
    }).to(preloader, {
      yPercent: -100,
      duration: 0.85,
      ease: 'expo.inOut',
      onComplete: () => {
        preloader.style.display = 'none';
        runHeroIntro();
      }
    });
  } else {
    if (preloader) preloader.style.display = 'none';
    runHeroIntro();
  }

  /* ---------- 3. CURSOR MAGNÉTICO CUSTOMIZADO ---------- */
  const curDot = document.getElementById('custom-cursor');
  const curRing = document.getElementById('custom-cursor-ring');

  if (curDot && curRing && hasGSAP && window.matchMedia('(hover: hover)').matches) {
    const xDot = gsap.quickTo(curDot, 'x', { duration: 0.14, ease: 'power3.out' });
    const yDot = gsap.quickTo(curDot, 'y', { duration: 0.14, ease: 'power3.out' });
    const xRing = gsap.quickTo(curRing, 'x', { duration: 0.38, ease: 'power3.out' });
    const yRing = gsap.quickTo(curRing, 'y', { duration: 0.38, ease: 'power3.out' });

    window.addEventListener('mousemove', (e) => {
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
    });

    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        const lbl = el.getAttribute('data-cursor');
        curDot.textContent = lbl;
        curDot.classList.add('is-label');
      });
      el.addEventListener('mouseleave', () => {
        curDot.textContent = '';
        curDot.classList.remove('is-label');
      });
    });
  }

  /* ---------- 4. BOTÕES MAGNÉTICOS COM RETORNO ELÁSTICO ---------- */
  if (hasGSAP && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.mag-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.28;
        const dy = (e.clientY - r.top - r.height / 2) * 0.28;
        gsap.to(btn, { x: dx, y: dy, duration: 0.35, ease: 'power2.out' });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  /* ---------- 5. MARQUEE CINÉTICO REATIVO À VELOCIDADE DO SCROLL ---------- */
  const marqueeTrack = document.getElementById('marquee-track');
  if (marqueeTrack && hasGSAP) {
    const marqueeTween = gsap.to(marqueeTrack, {
      xPercent: -50,
      repeat: -1,
      duration: 24,
      ease: 'none'
    });

    let lastY = window.scrollY;
    let resetTimer = null;
    window.addEventListener('scroll', () => {
      const delta = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      const boost = Math.min(4.5, 1 + delta * 0.08);
      gsap.to(marqueeTween, { timeScale: boost, duration: 0.25 });
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        gsap.to(marqueeTween, { timeScale: 1, duration: 0.7 });
      }, 140);
    }, { passive: true });
  }

  /* ---------- 6. SCROLLTRIGGER ANIMAÇÕES NAS SEÇÕES ---------- */
  if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
    gsap.utils.toArray('.sec-reveal').forEach((el) => {
      gsap.from(el, {
        y: 44,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });

    gsap.from('.matrix-cell', {
      y: 36,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      ease: 'expo.out',
      scrollTrigger: { trigger: '.matrix-grid', start: 'top 82%', once: true }
    });

    gsap.utils.toArray('.case-visual').forEach((box) => {
      gsap.from(box, {
        clipPath: 'inset(10% 0% 10% 0%)',
        y: 36,
        opacity: 0,
        duration: 1.0,
        ease: 'expo.out',
        scrollTrigger: { trigger: box, start: 'top 84%', once: true }
      });
    });

    gsap.from('.chapter', {
      x: 32,
      opacity: 0,
      duration: 0.8,
      stagger: 0.14,
      ease: 'expo.out',
      scrollTrigger: { trigger: '.action-chapters', start: 'top 82%', once: true }
    });

    gsap.from('.cert-row', {
      y: 22,
      opacity: 0,
      duration: 0.6,
      stagger: 0.05,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.cert-table', start: 'top 84%', once: true }
    });

    gsap.from('.book-folio', {
      y: 42,
      opacity: 0,
      duration: 0.8,
      stagger: 0.09,
      ease: 'expo.out',
      scrollTrigger: { trigger: '.shelf-grid', start: 'top 82%', once: true }
    });
  }

  /* ---------- 7. CONSOLE INTERATIVO SDN/EDUCAÇÃO ---------- */
  const out = document.getElementById('console-out');
  const inp = document.getElementById('console-input');
  if (out && inp) {
    const cmds = {
      help: () => [
        'Comandos: whoami | sdn | qos | educacao | livros | clear'
      ],
      whoami: () => [
        'Ana Beatriz Moreira Peixoto — Redes de Computadores (IFBA SAJ, BA).',
        'Foco: Hybrid SDN, QoS, Defesa em Profundidade, UX/UI e Educação Inclusiva.'
      ],
      sdn: () => [
        '[UP] OpenDaylight (OpenFlow 1.3 + NETCONF) + Mininet Failover OK.',
        '[UP] Topologia Campus IFBA-SAJ sem ponto único de falha.'
      ],
      qos: () => [
        '[LAB] 30 rodadas (IC 95%): RTT Caixas -93.8% | Perda 0.00% | Jitter -90.6%.'
      ],
      educacao: () => [
        '[EXT] Comissão de Acolhimento IFBA: 120h (2024.1–2025.1)',
        '[EXT] Voluntariado SOUPARÇA Permanência & Êxito: 90h',
        '[WEB] Plataforma-Redes orientada a diretrizes WCAG.'
      ],
      livros: () => [
        'Paulo Freire · bell hooks · Andrew Tanenbaum · Don Norman · Seymour Papert · Grace Hopper'
      ],
      clear: () => { out.innerHTML = ''; return []; }
    };

    const write = (txt, color) => {
      const p = document.createElement('div');
      p.style.color = color || '#d6cec2';
      p.textContent = txt;
      out.appendChild(p);
      out.scrollTop = out.scrollHeight;
    };

    const exec = (raw) => {
      const c = raw.trim().toLowerCase();
      if (!c) return;
      write('ana@ifba-sdn:~$ ' + c, '#e85d2a');
      if (cmds[c]) cmds[c]().forEach((l) => write(l, '#2ee59d'));
      else write('Comando desconhecido. Digite "help".', '#e9c46a');
    };

    write('Sessão ativa · nó IFBA-SAJ (OpenFlow 1.3). Digite "help".', '#9e9589');

    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        exec(inp.value);
        inp.value = '';
      }
    });

    document.querySelectorAll('.cmd-pill').forEach((b) => {
      b.addEventListener('click', () => exec(b.getAttribute('data-cmd')));
    });
  }

  /* ---------- 8. FILTROS, LIGHTBOX, MENU MOBILE & FORM ---------- */
  function bindFilter(group, selector) {
    const btns = document.querySelectorAll(`[data-fgroup="${group}"]`);
    const items = document.querySelectorAll(selector);
    btns.forEach((b) => {
      b.addEventListener('click', () => {
        btns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        const f = b.getAttribute('data-f');
        items.forEach((it) => {
          const cats = (it.getAttribute('data-cat') || '').split(' ');
          it.classList.toggle('hidden-item', f !== 'all' && !cats.includes(f));
        });
        if (hasGSAP && typeof window.ScrollTrigger !== 'undefined') {
          ScrollTrigger.refresh();
        }
      });
    });
  }
  bindFilter('cases', '.case-row');
  bindFilter('certs', '.cert-row');

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-cap');
  const lbX = document.getElementById('lightbox-x');

  document.querySelectorAll('[data-zoom]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!lb || !lbImg) return;
      lbImg.src = el.getAttribute('data-zoom');
      lbCap.textContent = el.getAttribute('data-cap') || '';
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeLb = () => {
    if (!lb) return;
    lb.classList.remove('open');
    document.body.style.overflow = '';
  };
  if (lbX) lbX.addEventListener('click', closeLb);
  if (lb) lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  // Mobile Menu
  const burger = document.getElementById('burger-btn');
  const navMenu = document.getElementById('nav-menu');
  if (burger && navMenu) {
    burger.addEventListener('click', () => navMenu.classList.toggle('open'));
    navMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => navMenu.classList.remove('open')));
  }

  // Scroll Spy
  const navAs = document.querySelectorAll('.nav-menu a');
  const secs = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let cur = 'hero';
    secs.forEach((s) => { if (window.scrollY >= s.offsetTop - 160) cur = s.id; });
    navAs.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }, { passive: true });

  // Form + Toast
  const form = document.getElementById('contact-form');
  const toast = document.getElementById('toast');
  const notify = (m) => {
    if (!toast) return;
    toast.textContent = m;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3400);
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('nome').value.trim();
      const email = document.getElementById('email').value.trim();
      const assunto = document.getElementById('assunto').value.trim();
      const msg = document.getElementById('mensagem').value.trim();
      if (!nome || !email || !msg) {
        notify('Preencha nome, e-mail e mensagem.');
        return;
      }
      notify('Abrindo aplicativo de e-mail...');
      const s = encodeURIComponent(assunto || 'Contato via Portfólio — Ana Peixoto');
      const b = encodeURIComponent(`Nome: ${nome}\nE-mail: ${email}\n\n${msg}`);
      window.location.href = `mailto:anapeixoto.oficial@gmail.com?subject=${s}&body=${b}`;
    });
  }
})();
