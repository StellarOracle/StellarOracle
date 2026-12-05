import express from 'express';
import { marked } from 'marked';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';

app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/vendor/three', express.static(path.join(__dirname, 'node_modules', 'three')));

app.get('/Oracel.gif', (_req, res) => {
  res.sendFile(path.join(__dirname, 'Oracel.gif'));
});

app.get('/README.md', (_req, res) => {
  res.type('text/markdown; charset=utf-8');
  res.sendFile(path.join(__dirname, 'README.md'));
});

app.get('/download/:file', (req, res) => {
  const allowlist = {
    'README.md': path.join(__dirname, 'README.md'),
    'hero-3d.svg': path.join(__dirname, 'assets', 'hero-3d.svg'),
    'stack-3d.svg': path.join(__dirname, 'assets', 'stack-3d.svg'),
  };
  const target = allowlist[req.params.file];
  if (!target) {
    return res.status(404).send('Not found');
  }
  return res.download(target, req.params.file);
});

app.get('/', async (_req, res, next) => {
  try {
    const markdown = await fs.readFile(path.join(__dirname, 'README.md'), 'utf-8');
    const renderedHtml = await marked.parse(markdown, { gfm: true, breaks: false });

    res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Stellar Oracle</title>
  <meta name="description" content="GitHub profile README repository for Stellar Oracle (Sina Shams)." />
  <meta property="og:title" content="Stellar Oracle" />
  <meta property="og:description" content="GitHub profile README repository for Stellar Oracle (Sina Shams)." />
  <script type="importmap">
    {
      "imports": {
        "three": "/vendor/three/build/three.module.js",
        "three/addons/": "/vendor/three/examples/jsm/"
      }
    }
  </script>
  <style>
    :root {
      color-scheme: dark;
    }
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background-color: #050711;
      color: #e6edf3;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      line-height: 1.5;
      overflow-x: hidden;
    }
    #canvas-stage {
      position: fixed;
      inset: 0;
      z-index: 0;
    }
    .viewport-shell {
      position: relative;
      z-index: 1;
      min-height: 100vh;
      padding: 28px 16px 96px;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      pointer-events: none;
    }
    .readme-card {
      width: 100%;
      max-width: 920px;
      padding: 26px;
      background-color: rgba(11, 16, 30, 0.86);
      border: 1px solid rgba(56, 189, 248, 0.28);
      border-radius: 14px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
      pointer-events: auto;
      transition: opacity 0.35s ease, transform 0.35s ease;
    }
    body.showcase-active .readme-card {
      opacity: 0;
      transform: translateY(18px) scale(0.97);
      pointer-events: none;
    }
    .readme-card img {
      max-width: 100%;
      height: auto;
      border-radius: 8px;
    }
    .readme-card hr {
      height: 0.2em;
      padding: 0;
      margin: 20px 0;
      background-color: #1e293b;
      border: 0;
    }
    .readme-card h3 {
      font-size: 1.25em;
      font-weight: 600;
      margin: 0 0 10px 0;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #f8fafc;
    }
    .readme-card a {
      color: #38bdf8;
      text-decoration: none;
    }
    .readme-card table {
      width: 100%;
      border-collapse: collapse;
      margin: 14px 0;
      background-color: rgba(7, 11, 22, 0.9);
      border: 1px solid #1e293b;
      border-radius: 10px;
      overflow: hidden;
    }
    .readme-card td,
    .readme-card th {
      padding: 14px 16px;
      border: 1px solid #1e293b;
    }
    .readme-card ul {
      margin: 0;
      padding-left: 20px;
    }
    .readme-card li {
      margin: 6px 0;
      color: #cbd5e1;
    }
    .bottom-dock {
      position: fixed;
      bottom: 18px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background-color: rgba(9, 13, 26, 0.94);
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: 12px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
      max-width: min(94vw, 640px);
    }
    .dock-btn {
      appearance: none;
      border: 1px solid rgba(148, 163, 184, 0.25);
      background-color: #0f172a;
      color: #e2e8f0;
      font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      font-weight: 600;
      padding: 7px 13px;
      border-radius: 8px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
    }
    .dock-btn:hover {
      border-color: #00e5ff;
      color: #ffffff;
    }
    .dock-btn.active {
      background-color: #0284c7;
      border-color: #00e5ff;
      color: #ffffff;
    }
    .dock-label {
      font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      color: #94a3b8;
      padding: 0 6px;
      white-space: nowrap;
    }
    @media (max-width: 640px) {
      .viewport-shell {
        padding: 14px 8px 88px;
      }
      .readme-card {
        padding: 14px;
      }
      .readme-card td {
        display: block;
        width: 100% !important;
      }
      .dock-label {
        display: none;
      }
    }
    .export-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 20;
      background-color: rgba(2, 6, 23, 0.8);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .export-modal-backdrop.open {
      display: flex;
    }
    .export-modal {
      width: 100%;
      max-width: 520px;
      background-color: #0b101e;
      border: 1px solid rgba(56, 189, 248, 0.4);
      border-radius: 14px;
      padding: 22px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.75);
      color: #e2e8f0;
    }
    .export-modal h2 {
      margin: 0 0 8px 0;
      font-size: 17px;
      color: #ffffff;
    }
    .export-modal p {
      margin: 0 0 14px 0;
      font-size: 13px;
      color: #94a3b8;
      line-height: 1.6;
    }
    .export-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 16px;
    }
    .export-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      background-color: #070b16;
      border: 1px solid #1e293b;
      border-radius: 8px;
      font-family: "JetBrains Mono", ui-monospace, monospace;
      font-size: 12px;
    }
    .export-item a {
      color: #00e5ff;
      text-decoration: none;
      font-weight: 700;
    }
    .export-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
  </style>
</head>
<body>
  <div id="canvas-stage"></div>
  <div class="viewport-shell">
    <main class="readme-card" id="readme-card">
      ${renderedHtml}
    </main>
  </div>
  <nav class="bottom-dock" aria-label="View Controls">
    <span class="dock-label">STELLAR ORACLE</span>
    <button type="button" class="dock-btn active" id="btn-readme">README Preview</button>
    <button type="button" class="dock-btn" id="btn-3d">3D Oracle Orbit</button>
    <button type="button" class="dock-btn" id="btn-copy">Copy README.md</button>
    <button type="button" class="dock-btn" id="btn-export">GitHub Export</button>
  </nav>
  <div class="export-modal-backdrop" id="export-modal">
    <div class="export-modal" role="dialog" aria-modal="true" aria-labelledby="export-title">
      <h2 id="export-title">Put on GitHub Profile (StellarOracle/StellarOracle)</h2>
      <p>Upload these 3 files to your <strong>StellarOracle/StellarOracle</strong> repository (keep <code>Oracel.gif</code> in root and put the two SVGs inside an <code>assets/</code> folder):</p>
      <div class="export-list">
        <div class="export-item">
          <span>README.md</span>
          <a href="/download/README.md" download="README.md">Download</a>
        </div>
        <div class="export-item">
          <span>assets/hero-3d.svg</span>
          <a href="/download/hero-3d.svg" download="hero-3d.svg">Download</a>
        </div>
        <div class="export-item">
          <span>assets/stack-3d.svg</span>
          <a href="/download/stack-3d.svg" download="stack-3d.svg">Download</a>
        </div>
      </div>
      <div class="export-actions">
        <button type="button" class="dock-btn" id="btn-close-export">Close</button>
      </div>
    </div>
  </div>
  <script type="module" src="/public/scene3d.js"></script>
  <script>
    (function () {
      const btnReadme = document.getElementById('btn-readme');
      const btn3d = document.getElementById('btn-3d');
      const btnCopy = document.getElementById('btn-copy');
      const btnExport = document.getElementById('btn-export');
      const exportModal = document.getElementById('export-modal');
      const btnCloseExport = document.getElementById('btn-close-export');

      function setMode(showcase) {
        document.body.classList.toggle('showcase-active', showcase);
        btnReadme.classList.toggle('active', !showcase);
        btn3d.classList.toggle('active', showcase);
        window.dispatchEvent(new CustomEvent('oracle:mode', { detail: { showcase } }));
      }

      btnReadme.addEventListener('click', () => setMode(false));
      btn3d.addEventListener('click', () => setMode(true));

      btnExport.addEventListener('click', () => exportModal.classList.add('open'));
      btnCloseExport.addEventListener('click', () => exportModal.classList.remove('open'));
      exportModal.addEventListener('click', (e) => {
        if (e.target === exportModal) exportModal.classList.remove('open');
      });

      btnCopy.addEventListener('click', async () => {
        try {
          const res = await fetch('/README.md');
          const text = await res.text();
          await navigator.clipboard.writeText(text);
          btnCopy.textContent = 'Copied!';
          setTimeout(() => {
            btnCopy.textContent = 'Copy README.md';
          }, 1800);
        } catch {
          btnCopy.textContent = 'Copy Failed';
          setTimeout(() => {
            btnCopy.textContent = 'Copy README.md';
          }, 1800);
        }
      });
    })();
  </script>
</body>
</html>`);
  } catch (err) {
    next(err);
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
