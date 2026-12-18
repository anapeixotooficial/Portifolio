/* ==========================================================================
   NETWORK TOPOLOGY LIVE CANVAS — Redes Programáveis (SDN) + Educação
   Nós interativos, enlaces luminosos, pacotes em trânsito e pulso de ping!
   ========================================================================== */

(function () {
  const canvas = document.getElementById('network-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const labels = [
    'SDN-Core', 'IFBA-SAJ', 'OpenFlow 1.3', 'WCAG-Edu',
    'QoS-LLQ', 'Snort-IPS', 'Mininet', 'UX-Lab',
    'IA-Agents', 'SOUPARÇA', 'VLAN-10', 'Fibra-Edu'
  ];

  const nodes = [];
  const packets = [];
  const ripples = [];
  const mouse = { x: -9999, y: -9999, active: false };

  function isLight() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initNodes();
  }

  function initNodes() {
    const count = Math.max(26, Math.min(54, Math.floor((width * height) / 28000)));
    nodes.length = 0;
    for (let i = 0; i < count; i++) {
      const isHub = i < labels.length;
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isHub ? 0.38 : 0.55),
        vy: (Math.random() - 0.5) * (isHub ? 0.38 : 0.55),
        r: isHub ? 4.2 : 2.3 + Math.random() * 1.4,
        hub: isHub,
        label: isHub ? labels[i] : '',
        pulse: Math.random() * Math.PI * 2,
        hue: i % 3 === 0 ? 'cyan' : i % 3 === 1 ? 'violet' : 'amber'
      });
    }
  }

  function getPalette() {
    if (isLight()) {
      return {
        cyan: '8, 145, 178',
        violet: '124, 58, 237',
        amber: '217, 119, 6',
        lineAlpha: 0.16,
        labelColor: 'rgba(15, 23, 42, 0.52)'
      };
    }
    return {
      cyan: '34, 211, 238',
      violet: '168, 85, 247',
      amber: '245, 158, 11',
      lineAlpha: 0.22,
      labelColor: 'rgba(203, 213, 225, 0.55)'
    };
  }

  function spawnPacket(a, b, colorKey) {
    if (packets.length > 48) return;
    packets.push({
      a,
      b,
      t: 0,
      speed: 0.012 + Math.random() * 0.016,
      colorKey: colorKey || (Math.random() > 0.5 ? 'cyan' : Math.random() > 0.5 ? 'violet' : 'amber')
    });
  }

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });

  window.addEventListener('mouseleave', () => {
    mouse.active = false;
  });

  // Clique dispara onda de broadcast / ping na topologia!
  canvas.addEventListener('click', (e) => {
    ripples.push({ x: e.clientX, y: e.clientY, r: 6, maxR: 210, alpha: 0.85 });
    const nearby = nodes
      .map((n) => ({ n, d: Math.hypot(n.x - e.clientX, n.y - e.clientY) }))
      .sort((u, v) => u.d - v.d)
      .slice(0, 6);
    for (let i = 0; i < nearby.length - 1; i++) {
      spawnPacket(nearby[0].n, nearby[i + 1].n, 'amber');
    }
  });

  function step() {
    ctx.clearRect(0, 0, width, height);
    const pal = getPalette();
    const maxDist = Math.min(185, Math.max(125, width * 0.13));

    // Atualiza nós
    for (const n of nodes) {
      if (!prefersReduced) {
        n.x += n.vx;
        n.y += n.vy;
        n.pulse += 0.035;
      }
      if (n.x < 12 || n.x > width - 12) n.vx *= -1;
      if (n.y < 12 || n.y > height - 12) n.vy *= -1;
    }

    // Arestas entre nós próximos
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * pal.lineAlpha;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${pal[a.hue]}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = a.hub && b.hub ? 1.35 : 0.85;
          ctx.stroke();

          if (!prefersReduced && Math.random() < 0.0014) {
            spawnPacket(a, b, a.hue);
          }
        }
      }

      // Conexão interativa com o cursor
      if (mouse.active) {
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 170) {
          const alpha = (1 - md / 170) * 0.45;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${pal.cyan}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
    }

    // Pacotes viajando pelas rotas
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.t += p.speed;
      if (p.t >= 1) {
        packets.splice(i, 1);
        continue;
      }
      const px = p.a.x + (p.b.x - p.a.x) * p.t;
      const py = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pal[p.colorKey]}, 0.95)`;
      ctx.shadowColor = `rgb(${pal[p.colorKey]})`;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Ondas de broadcast (clique)
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 4.2;
      rp.alpha *= 0.94;
      if (rp.alpha < 0.03 || rp.r > rp.maxR) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${pal.cyan}, ${rp.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Desenha os nós e rótulos SDN/Edu
    ctx.font = '500 10px "JetBrains Mono", monospace';
    for (const n of nodes) {
      const rgb = pal[n.hue];
      const glowR = n.hub ? n.r + Math.sin(n.pulse) * 1.4 + 2.5 : n.r;

      if (n.hub) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, glowR + 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, 0.16)`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${n.hub ? 0.95 : 0.65})`;
      ctx.fill();

      if (n.hub && width > 720) {
        ctx.fillStyle = pal.labelColor;
        ctx.fillText(n.label, n.x + 9, n.y + 3);
      }
    }

    requestAnimationFrame(step);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(step);
})();
