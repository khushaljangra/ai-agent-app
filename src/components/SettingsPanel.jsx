import React, { useState } from 'react';
import { Eye, EyeOff, Save, Trash2, Shield, Moon, Sun, HelpCircle } from 'lucide-react';

export default function SettingsPanel({ 
  apiKey, 
  setApiKey, 
  agentName, 
  setAgentName, 
  theme, 
  setTheme 
}) {
  const [keyInput, setKeyInput] = useState(apiKey);
  const [nameInput, setNameInput] = useState(agentName);
  const [showKey, setShowKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setApiKey(keyInput);
    setAgentName(nameInput);
    
    // Save to localStorage
    localStorage.setItem('aura_gemini_key', keyInput);
    localStorage.setItem('aura_agent_name', nameInput);
    
    setSaveStatus('✅ Settings saved successfully!');
    setTimeout(() => setSaveStatus(''), 2500);
  };

  const handleResetData = () => {
    if (confirm("Are you sure you want to clear all data? This will remove all tasks, notes, documents, and settings.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('aura_theme', nextTheme);
    if (nextTheme === 'light') {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
  };

  return (
    <div className="settings-container fade-in">
      <div className="section-header">
        <div>
          <h2>Control Center</h2>
          <p className="subtitle">Configure AI Agent parameters and keys</p>
        </div>
      </div>

      <div className="settings-layout">
        <form onSubmit={handleSave} className="settings-form glass-card">
          <h3>Agent Configuration</h3>
          
          {/* Custom Agent Name */}
          <div className="form-group">
            <label>Agent Display Name</label>
            <input 
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g. AURA, JARVIS, etc."
              className="settings-input"
            />
            <span className="input-tip">This name will be displayed throughout the chat panel.</span>
          </div>

          {/* Gemini API Key */}
          <div className="form-group">
            <label>Gemini API Key</label>
            <div className="api-key-input-wrapper">
              <input 
                type={showKey ? "text" : "password"}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="settings-input api-input"
              />
              <button 
                type="button" 
                onClick={() => setShowKey(!showKey)} 
                className="key-toggle-btn"
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <span className="input-tip">
              Saved locally in your browser. Get a key for free from the <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="hyperlink">Google AI Studio</a>.
            </span>
          </div>

          {/* Theme selection */}
          <div className="form-group">
            <label>UI Appearance Theme</label>
            <button type="button" onClick={toggleTheme} className="theme-toggle-settings-btn">
              {theme === 'dark' ? (
                <>
                  <Moon size={16} />
                  <span>Obsidian Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun size={16} />
                  <span>Sleek Light Mode</span>
                </>
              )}
            </button>
          </div>

          {saveStatus && <p className="save-status-msg">{saveStatus}</p>}

          <button type="submit" className="save-settings-btn glow-btn">
            <Save size={16} />
            <span>Save Settings</span>
          </button>
        </form>

        {/* Security & System Info Cards */}
        <div className="settings-info-side">
          <div className="info-card glass-card">
            <div className="info-card-header">
              <Shield size={18} className="shield-icon" />
              <h4>Security Guarantee</h4>
            </div>
            <p>Your API key and session details are stored locally inside the browser's sandbox storage. No server handles or transfers your private parameters.</p>
          </div>

          <div className="info-card glass-card">
            <div className="info-card-header">
              <HelpCircle size={18} className="help-icon" />
              <h4>Agent Functions Checklist</h4>
            </div>
            <ul className="info-bullets">
              <li>Productivity: Creates/Deletes To-Dos</li>
              <li>Notes: Automatically summarizes & drafts memos</li>
              <li>Playground: Deploys code to browser iframe</li>
              <li>Responsiveness: Fully runs on Mobile</li>
            </ul>
            <button 
              type="button" 
              onClick={handleResetData} 
              className="danger-reset-btn"
            >
              <Trash2 size={14} />
              <span>Reset Database</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
