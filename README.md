# Portfólio — Ana Beatriz Moreira Peixoto

> Portfólio interativo e animado conectando **Redes de Computadores (SDN, QoS, Segurança IPS)**, **Educação Inclusiva (WCAG)**, **UX/UI Design** e **Inteligência Artificial**.

🌐 **Site no ar (GitHub Pages):** https://anapeixotooficial.github.io/Portifolio/

## Destaques da Interface
- **Topologia de Rede Viva em `<canvas>`** (`js/network-canvas.js`): nós interativos (SDN-Core, IFBA-SAJ, OpenFlow 1.3, WCAG-Edu, QoS-LLQ, Snort-IPS), pacotes trafegando em tempo real, conexão dinâmica ao cursor e ondas de *broadcast/ping* ao clicar no fundo.
- **Terminal Interativo SDN & Educação** (`js/terminal.js`): comandos executáveis (`help`, `whoami`, `sdn status`, `ping educacao`, `projetos`, `livros`, `theme`, `clear`) e chips de atalho.
- **Tema Dual (Dark Cyber-Educacional + Modo Claro Editorial)** com persistência em `localStorage` e suporte a `prefers-reduced-motion` + acessibilidade (`skip-link`, ARIA, contraste WCAG).
- **Galeria com Diagramas Científicos Reais & Ilustrações Exclusivas** com **Lightbox** ampliável.
- **Filtros Animados** para Projetos e Certificados, contadores numéricos animados e cards com efeito *3D Tilt + Spotlight Glow*.

## Estrutura de Arquivos

```text
portifolio ana/
├── index.html
├── README.md
├── LICENSE
├── css/
│   └── styles.css
├── js/
│   ├── network-canvas.js
│   ├── terminal.js
│   └── app.js
└── assets/
    ├── diagrams/
    │   ├── qos-rtt-caixas.png
    │   ├── qos-perda-pacotes.png
    │   ├── qos-jitter-cameras.png
    │   ├── ips-defesa-profundidade.png
    │   └── sdn-campus-ifba.png
    └── images/
        ├── hero-network-edu.jpg
        ├── action-community-edu.jpg
        ├── project-wcag-redes.jpg
        └── books-constellation.jpg
```

## Como visualizar localmente
Basta abrir `index.html` no navegador ou rodar um servidor local simples:

```powershell
python -m http.server 8080
```
E acessar `http://localhost:8080`.
