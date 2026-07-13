import React, { useState, useEffect, useRef } from 'react';
import { Play, Code2, RotateCcw, Copy, Check } from 'lucide-react';

export default function CodePlayground({ code, setCode }) {
  const [activeTab, setActiveTab] = useState('html');
  const [copied, setCopied] = useState(false);
  const [srcDoc, setSrcDoc] = useState('');

  // Default initial code templates
  const injectTemplate = (type) => {
    if (type === 'neon-card') {
      setCode(
        `<div class="container">
  <div class="neon-card">
    <h2>AURA AI AGENT</h2>
    <p>Living inside your laptop & mobile. Responsive, intelligent, and proactive.</p>
    <button class="btn" onclick="triggerEffect()">System Check</button>
    <div id="status" class="status-text">Ready to run code.</div>
  </div>
</div>`,
        `body {
  margin: 0;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #05050f;
  color: #fff;
  font-family: 'Outfit', sans-serif;
  overflow: hidden;
}
.container {
  position: relative;
}
.neon-card {
  background: rgba(15, 14, 28, 0.7);
  padding: 3rem;
  border-radius: 20px;
  border: 1px solid rgba(147, 51, 234, 0.3);
  text-align: center;
  backdrop-filter: blur(12px);
  box-shadow: 0 0 30px rgba(147, 51, 234, 0.2);
  max-width: 350px;
  transition: all 0.3s ease;
}
.neon-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 0 50px rgba(147, 51, 234, 0.4);
  border-color: rgba(147, 51, 234, 0.6);
}
h2 {
  margin: 0 0 1rem 0;
  background: linear-gradient(135deg, #fff 30%, #c084fc 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: 2px;
}
p {
  color: #94a3b8;
  line-height: 1.6;
  font-size: 14px;
}
.btn {
  background: linear-gradient(135deg, #9333ea, #6b21a8);
  color: #fff;
  border: none;
  padding: 12px 24px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 1.5rem;
  transition: all 0.2s ease;
}
.btn:hover {
  transform: scale(1.05);
  box-shadow: 0 0 15px rgba(147, 51, 234, 0.6);
}
.status-text {
  margin-top: 1rem;
  font-size: 12px;
  color: #64748b;
  font-family: monospace;
}`,
        `function triggerEffect() {
  const status = document.getElementById('status');
  status.innerHTML = 'Executing code diagnostic...';
  status.style.color = '#c084fc';
  
  setTimeout(() => {
    status.innerHTML = '✅ Sandbox verified & running!';
    status.style.color = '#10b981';
  }, 1000);
}`
      );
    } else if (type === 'gradient-blob') {
      setCode(
        `<div class="blob-wrapper">
  <div class="blob"></div>
  <h1 id="heading">Orb System</h1>
  <button onclick="toggleSpeed()">Speed Mode</button>
</div>`,
        `body {
  margin: 0;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #0f172a;
  overflow: hidden;
  font-family: sans-serif;
}
.blob-wrapper {
  position: relative;
  text-align: center;
}
.blob {
  width: 200px;
  height: 200px;
  background: linear-gradient(45deg, #f43f5e, #8b5cf6, #3b82f6);
  border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
  animation: morph 8s ease-in-out infinite;
  filter: blur(10px);
  opacity: 0.8;
  margin: 0 auto;
}
h1 {
  color: white;
  margin-top: 20px;
  font-weight: 300;
}
button {
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  cursor: pointer;
  transition: 0.3s;
}
button:hover {
  background: rgba(255,255,255,0.2);
}
@keyframes morph {
  0%, 100% { border-radius: 42% 56% 72% 28% / 46% 45% 55% 54%; }
  50% { border-radius: 70% 30% 52% 48% / 60% 40% 60% 40%; }
}`,
        `let fast = false;
function toggleSpeed() {
  const blob = document.querySelector('.blob');
  fast = !fast;
  blob.style.animationDuration = fast ? '2s' : '8s';
  document.getElementById('heading').innerHTML = fast ? 'Hyperdrive' : 'Orb System';
}`
      );
    }
  };

  const handleRunCode = () => {
    const source = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          ${code.css || ''}
        </style>
      </head>
      <body>
        ${code.html || ''}
        <script>
          try {
            ${code.js || ''}
          } catch (err) {
            document.body.innerHTML += '<div style="color: #ef4444; background: #fee2e2; padding: 10px; border: 1px solid #fca5a5; margin: 10px; font-family: monospace; border-radius: 6px;">Runtime Error: ' + err.message + '</div>';
          }
        </script>
      </body>
      </html>
    `;
    setSrcDoc(source);
  };

  // Run code on tab mount or code change with debounce to prevent browser lag
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      handleRunCode();
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [code]);

  const handleCopy = () => {
    const currentCode = activeTab === 'html' ? code.html : activeTab === 'css' ? code.css : code.js;
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const resetCode = () => {
    if (confirm("Reset current sandbox sandbox?")) {
      setCode('', '', '');
    }
  };

  return (
    <div className="sandbox-container fade-in">
      <div className="section-header">
        <div>
          <h2>Code Playground</h2>
          <p className="subtitle">Live HTML/CSS/JS sandbox with automated AI injection</p>
        </div>
        <div className="sandbox-header-actions">
          <button onClick={() => injectTemplate('neon-card')} className="template-btn">
            🌌 Load Neon Card
          </button>
          <button onClick={() => injectTemplate('gradient-blob')} className="template-btn">
            🔮 Load Gradient Blob
          </button>
          <button onClick={resetCode} className="reset-btn" title="Reset Sandbox">
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="sandbox-workspace">
        {/* Editor Panel */}
        <div className="editor-side glass-card">
          <div className="tab-bar">
            <button 
              className={`tab-btn ${activeTab === 'html' ? 'active' : ''}`}
              onClick={() => setActiveTab('html')}
            >
              index.html
            </button>
            <button 
              className={`tab-btn ${activeTab === 'css' ? 'active' : ''}`}
              onClick={() => setActiveTab('css')}
            >
              style.css
            </button>
            <button 
              className={`tab-btn ${activeTab === 'js' ? 'active' : ''}`}
              onClick={() => setActiveTab('js')}
            >
              main.js
            </button>
            
            <button onClick={handleCopy} className="copy-code-btn" title="Copy code text">
              {copied ? <Check size={14} className="success-icon" /> : <Copy size={14} />}
            </button>
          </div>

          <textarea 
            value={activeTab === 'html' ? code.html : activeTab === 'css' ? code.css : code.js}
            onChange={(e) => {
              const val = e.target.value;
              if (activeTab === 'html') setCode(val, code.css, code.js);
              else if (activeTab === 'css') setCode(code.html, val, code.js);
              else setCode(code.html, code.css, val);
            }}
            placeholder={`Write your ${activeTab.toUpperCase()} code here...`}
            className="sandbox-textarea"
          />

          <button onClick={handleRunCode} className="run-code-btn glow-btn">
            <Play size={16} />
            <span>Run Sandbox</span>
          </button>
        </div>

        {/* Live Preview Panel */}
        <div className="preview-side glass-card">
          <div className="preview-header">
            <Code2 size={16} className="preview-icon" />
            <span>Live Output Preview</span>
          </div>
          <iframe 
            title="Sandbox Live Preview"
            className="sandbox-iframe"
            sandbox="allow-scripts"
            srcDoc={srcDoc}
          />
        </div>
      </div>
    </div>
  );
}
