/* ==========================================================================
   TERMINAL INTERATIVO SDN & EDUCAÇÃO — Ana Peixoto
   Permite explorar perfil, status SDN, ping educacional, projetos e livros.
   ========================================================================== */

(function () {
  const output = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  const chips = document.querySelectorAll('.term-chip');
  if (!output || !input) return;

  const history = [];
  let histIdx = -1;

  const commands = {
    help: () => [
      '<span class="t-accent">Comandos disponíveis:</span>',
      '  <span class="t-ok">whoami</span>        → Perfil da Ana Peixoto (IFBA SAJ)',
      '  <span class="t-ok">sdn status</span>    → Topologia Hybrid SDN & QoS',
      '  <span class="t-ok">ping educacao</span> → Latência de impacto educacional',
      '  <span class="t-ok">projetos</span>      → Listar projetos em destaque',
      '  <span class="t-ok">livros</span>        → Pensadores & livros favoritos',
      '  <span class="t-ok">theme</span>         → Alternar tema Dark / Light',
      '  <span class="t-ok">clear</span>         → Limpar terminal'
    ],
    whoami: () => [
      '<span class="t-ok">Ana Beatriz Moreira Peixoto</span> · Bahia, Brasil',
      'Graduanda em <span class="t-warn">Redes de Computadores — IFBA SAJ</span>',
      'Foco: SDN (OpenDaylight/Mininet), Segurança IPS, QoS, UX/UI & Educação Inclusiva (WCAG).'
    ],
    'sdn status': () => [
      '<span class="t-ok">[OK]</span> Controlador OpenDaylight (OpenFlow 1.3 + NETCONF) — <span class="t-ok">ONLINE</span>',
      '<span class="t-ok">[OK]</span> QoS LLQ/CBWFQ (30 rodadas) — RTT <span class="t-warn">-93.8%</span> | Perda <span class="t-ok">0.00%</span>',
      '<span class="t-ok">[OK]</span> Snort IPS Inline (NFQueue) + Squid + iptables — <span class="t-ok">ATIVO</span>'
    ],
    'ping educacao': () => [
      'PING educacao-inclusiva.ifba.edu.br (200.128.42.10): 56 bytes',
      '<span class="t-ok">64 bytes:</span> SOUPARÇA Permanência & Êxito (90h) — ttl=64 time=1.2 ms',
      '<span class="t-ok">64 bytes:</span> Comissão de Acolhimento IFBA (120h) — ttl=64 time=1.4 ms',
      '<span class="t-ok">64 bytes:</span> Plataforma Web Redes WCAG — ttl=64 time=0.9 ms',
      '<span class="t-accent">--- 3 pacotes enviados, 3 recebidos, 0% perda (100% inclusão) ---</span>'
    ],
    projetos: () => [
      '01. <span class="t-ok">Retail QoS WAN Simulation</span> (VLANs + CBWFQ/LLQ)',
      '02. <span class="t-ok">Defense-in-Depth IPS Lab</span> (iptables + Squid + Snort + PHP GUI)',
      '03. <span class="t-ok">Campus Hybrid SDN — IFBA SAJ</span> (OpenDaylight + Mininet)',
      '04. <span class="t-ok">Plataforma-Redes WCAG</span> (Ensino acessível de Redes)',
      '05. <span class="t-ok">BatToExe-Converter-GUI</span> & Agentes de IA'
    ],
    livros: () => [
      '<span class="t-warn">Paulo Freire</span> — Pedagogia da Autonomia',
      '<span class="t-warn">bell hooks</span> — Ensinando a Transgredir',
      '<span class="t-warn">Andrew S. Tanenbaum</span> — Redes de Computadores',
      '<span class="t-warn">Don Norman</span> — O Design do Dia a Dia',
      '<span class="t-warn">Seymour Papert</span> — A Máquina das Crianças'
    ],
    theme: () => {
      const btn = document.getElementById('theme-toggle');
      if (btn) btn.click();
      return ['<span class="t-ok">✓ Tema visual alternado com sucesso!</span>'];
    },
    clear: () => {
      output.innerHTML = '';
      return [];
    }
  };

  function appendLine(html) {
    const div = document.createElement('div');
    div.className = 'terminal-line';
    div.innerHTML = html;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  }

  function runCommand(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    history.unshift(cmd);
    histIdx = -1;

    appendLine(`<span class="t-prompt">ana@ifba-sdn:~$</span> <span class="t-cmd">${escapeHtml(cmd)}</span>`);

    const key = cmd.toLowerCase();
    const handler = commands[key];
    if (handler) {
      const lines = handler();
      lines.forEach((l) => appendLine(l));
    } else {
      appendLine(`<span class="t-warn">Comando não encontrado:</span> "${escapeHtml(cmd)}". Digite <span class="t-ok">help</span>.`);
    }
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      runCommand(input.value);
      input.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx < history.length - 1) {
        histIdx++;
        input.value = history[histIdx];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        histIdx--;
        input.value = history[histIdx];
      } else {
        histIdx = -1;
        input.value = '';
      }
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      if (cmd) runCommand(cmd);
    });
  });

  // Boot inicial animado
  const bootLines = [
    '<span class="t-muted">Inicializando protocolos SDN & Educação Inclusiva...</span>',
    '<span class="t-ok">✓</span> Conectado ao nó <span class="t-accent">IFBA-SAJ · Bahia</span> (OpenFlow 1.3)',
    'Digite <span class="t-ok">help</span> ou clique nos comandos abaixo para explorar.'
  ];
  bootLines.forEach((line, idx) => {
    setTimeout(() => appendLine(line), idx * 320);
  });
})();
