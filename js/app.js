/* ==========================================================================
   APP INTERACTIONS — Typewriter, Counters, 3D Tilt, Filters, Lightbox, Theme
   ========================================================================== */

(function () {
  /* ---------- 1. THEME TOGGLE (Dark / Light) ---------- */
  const themeBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('ana-portfolio-theme');
  if (savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (themeBtn) themeBtn.textContent = '🌙';
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('ana-portfolio-theme', 'dark');
        themeBtn.textContent = '☀️';
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('ana-portfolio-theme', 'light');
        themeBtn.textContent = '🌙';
      }
    });
  }

  /* ---------- 2. TYPEWRITER NO HERO ---------- */
  const twEl = document.getElementById('typewriter-text');
  if (twEl) {
    const phrases = [
      'Redes Programáveis (SDN) & OpenFlow 1.3',
      'Educação Inclusiva & Acessibilidade WCAG',
      'Engenharia de Tráfego (QoS) & Segurança IPS',
      'Design Centrado no Usuário (UX/UI) & IA'
    ];
    let pIdx = 0;
    let cIdx = 0;
    let deleting = false;

    function tick() {
      const current = phrases[pIdx];
      if (!deleting) {
        cIdx++;
        twEl.textContent = current.slice(0, cIdx);
        if (cIdx === current.length) {
          deleting = true;
          setTimeout(tick, 1900);
          return;
        }
        setTimeout(tick, 48);
      } else {
        cIdx--;
        twEl.textContent = current.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 26);
      }
    }
    tick();
  }

  /* ---------- 3. SCROLL PROGRESS & NAVBAR SCROLL SPY ---------- */
  const progressBar = document.getElementById('scroll-progress');
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('section[id]');

  function onScroll() {
    const scrollTop = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docH > 0) {
      progressBar.style.width = ((scrollTop / docH) * 100).toFixed(2) + '%';
    }
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 20);
    }

    let currentId = 'hero';
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 140) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + currentId);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 4. MOBILE MENU ---------- */
  const menuBtn = document.getElementById('menu-toggle');
  const navList = document.getElementById('nav-links');
  if (menuBtn && navList) {
    menuBtn.addEventListener('click', () => {
      const open = navList.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.forEach((a) => {
      a.addEventListener('click', () => navList.classList.remove('open'));
    });
  }

  /* ---------- 5. SCROLL REVEAL & ANIMATED COUNTERS ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.getAttribute('data-count'));
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        const decimals = (el.getAttribute('data-count') || '').includes('.') ? 1 : 0;
        const duration = 1400;
        const start = performance.now();

        function update(now) {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = (target * eased).toFixed(decimals);
          el.textContent = prefix + val + suffix;
          if (t < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  /* ---------- 6. SPOTLIGHT GLOW & SUAVE 3D TILT NOS CARDS ---------- */
  const tiltCards = document.querySelectorAll('.glass-card');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');

      if (!prefersReduced && card.hasAttribute('data-tilt')) {
        const rx = ((y / rect.height) - 0.5) * -6;
        const ry = ((x / rect.width) - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      if (card.hasAttribute('data-tilt')) {
        card.style.transform = '';
      }
    });
  });

  /* ---------- 7. FILTROS DE PROJETOS E CERTIFICADOS ---------- */
  function setupFilter(groupAttr, cardSelector) {
    const buttons = document.querySelectorAll(`[data-filter-group="${groupAttr}"]`);
    const cards = document.querySelectorAll(cardSelector);
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        cards.forEach((card) => {
          const cats = (card.getAttribute('data-category') || '').split(' ');
          const match = filter === 'all' || cats.includes(filter);
          card.classList.toggle('hidden-item', !match);
        });
      });
    });
  }

  setupFilter('projects', '.project-card');
  setupFilter('certs', '.cert-card');

  /* ---------- 8. LIGHTBOX PARA IMAGENS & DIAGRAMAS ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');

  function openLightbox(src, caption) {
    if (!lightbox || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = caption || 'Visualização ampliada';
    if (lbCap) lbCap.textContent = caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      const src = el.getAttribute('data-lightbox') || el.getAttribute('src');
      const cap = el.getAttribute('data-caption') || el.getAttribute('alt') || '';
      if (src) openLightbox(src, cap);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------- 9. FORMULÁRIO DE CONTATO + TOAST ---------- */
  const form = document.getElementById('contact-form');
  const toast = document.getElementById('toast');

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3600);
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('nome').value.trim();
      const email = document.getElementById('email').value.trim();
      const assunto = document.getElementById('assunto').value.trim();
      const msg = document.getElementById('mensagem').value.trim();

      if (!nome || !email || !msg) {
        showToast('Preencha nome, e-mail e mensagem para enviar.');
        return;
      }

      const subject = encodeURIComponent(assunto || 'Contato via Portfólio — Ana Peixoto');
      const body = encodeURIComponent(`Nome: ${nome}\nE-mail: ${email}\n\n${msg}`);
      showToast('Abrindo seu aplicativo de e-mail...');
      window.location.href = `mailto:anapeixoto.oficial@gmail.com?subject=${subject}&body=${body}`;
    });
  }
})();
