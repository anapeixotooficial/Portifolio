/* ==========================================================================
   BLUEPRINT CIRCUIT CANVAS — Trilhas Ortogonais Reais de Engenharia de Redes
   Nada de bolinhas genéricas "particles.js". Linhas 90°/45° estilo PCB/SDN
   com pacotes de sinal cobre (#e85d2a) e link verde (#2ee59d) reagindo ao scroll.
   ========================================================================== */

(function () {
  const canvas = document.getElementById('blueprint-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let paths = [];
  let pulses = [];
  let scrollRatio = 0;

  function isLight() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function buildCircuit() {
    paths = [];
    pulses = [];
    const step = 64;
    const count = Math.max(12, Math.min(26, Math.floor(W / 68)));

    for (let i = 0; i < count; i++) {
      let x = Math.round((Math.random() * W) / step) * step;
      let y = Math.round((Math.random() * H) / step) * step;
      const pts = [{ x, y }];
      const segs = 4 + Math.floor(Math.random() * 5);

      for (let s = 0; s < segs; s++) {
        const dir = Math.floor(Math.random() * 4);
        const len = (1 + Math.floor(Math.random() * 3)) * step;
        if (dir === 0) x += len;
        else if (dir === 1) x -= len;
        else if (dir === 2) y += len;
        else y -= len;
        x = Math.max(step, Math.min(W - step, x));
        y = Math.max(step, Math.min(H - step, y));
        pts.push({ x, y });
      }

      paths.push({ pts, accent: i % 4 === 0 });
      pulses.push({
        pathIdx: i,
        seg: 0,
        t: Math.random(),
        speed: 0.006 + Math.random() * 0.011,
        signal: i % 3 === 0
      });
    }
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildCircuit();
  }

  window.addEventListener('scroll', () => {
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollRatio = window.scrollY / maxS;
  }, { passive: true });

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const light = isLight();
    const baseLine = light ? 'rgba(20, 18, 16, 0.065)' : 'rgba(244, 238, 228, 0.055)';
    const accentLine = light ? 'rgba(204, 68, 20, 0.14)' : 'rgba(232, 93, 42, 0.14)';
    const copper = light ? '#cc4414' : '#e85d2a';
    const signal = light ? '#0b8a57' : '#2ee59d';

    const shiftY = -scrollRatio * 40;
    ctx.save();
    ctx.translate(0, shiftY);

    // Trilhas ortogonais
    for (const p of paths) {
      ctx.beginPath();
      ctx.moveTo(p.pts[0].x, p.pts[0].y);
      for (let k = 1; k < p.pts.length; k++) {
        ctx.lineTo(p.pts[k].x, p.pts[k].y);
      }
      ctx.strokeStyle = p.accent ? accentLine : baseLine;
      ctx.lineWidth = p.accent ? 1.2 : 1;
      ctx.stroke();

      // Terminais quadrados (pinos de roteador/placa)
      const first = p.pts[0];
      const last = p.pts[p.pts.length - 1];
      ctx.fillStyle = p.accent ? accentLine : baseLine;
      ctx.fillRect(first.x - 2.5, first.y - 2.5, 5, 5);
      ctx.fillRect(last.x - 2.5, last.y - 2.5, 5, 5);
    }

    // Pulsos elétricos viajando pelas trilhas
    if (!reduced) {
      for (const pl of pulses) {
        const pts = paths[pl.pathIdx].pts;
        pl.t += pl.speed;
        if (pl.t >= 1) {
          pl.t = 0;
          pl.seg = (pl.seg + 1) % (pts.length - 1);
        }
        const a = pts[pl.seg];
        const b = pts[pl.seg + 1];
        const x = a.x + (b.x - a.x) * pl.t;
        const y = a.y + (b.y - a.y) * pl.t;

        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = pl.signal ? signal : copper;
        ctx.shadowColor = pl.signal ? signal : copper;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    ctx.restore();
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
})();
