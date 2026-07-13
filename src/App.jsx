import React, { useState, useEffect } from 'react';
import { MessageSquare, CheckSquare, FileText, Terminal, Settings, Edit, Sparkles } from 'lucide-react';
import AgentChat from './components/AgentChat';
import TaskManager from './components/TaskManager';
import NotesManager from './components/NotesManager';
import CodePlayground from './components/CodePlayground';
import DocBuilder from './components/DocBuilder';
import SettingsPanel from './components/SettingsPanel';
import './App.css';

export default function App() {
  const [currentView, setView] = useState('chat');
  
  // LocalStorage state restore
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('aura_gemini_key') || '');
  const [agentName, setAgentName] = useState(() => localStorage.getItem('aura_agent_name') || 'AURA');
  const [theme, setTheme] = useState(() => localStorage.getItem('aura_theme') || 'dark');

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('aura_tasks');
    try {
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Failed to parse aura_tasks:", e);
    }
    return [
      { id: 'task-1', title: 'Setup AI Agent workspace', priority: 'high', status: 'done', createdAt: 'Jul 11' },
      { id: 'task-2', title: 'Add Gemini API Key in Settings', priority: 'high', status: 'todo', createdAt: 'Jul 11' },
      { id: 'task-3', title: 'Code a glowing button in Playground', priority: 'medium', status: 'todo', createdAt: 'Jul 11' }
    ];
  });

  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('aura_notes');
    try {
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Failed to parse aura_notes:", e);
    }
    return [
      { id: 'note-1', title: 'Welcome to AURA', content: 'Welcome to AURA!\n\nI can write code, draft emails, create tasks, and read notes.\n\nGo to Settings and insert your Gemini API Key to unlock voice chat and rich contextual AI capabilities.', createdAt: '7/11/2026' }
    ];
  });

  const [code, setCodeState] = useState(() => {
    const saved = localStorage.getItem('aura_code');
    try {
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && 'html' in parsed && 'css' in parsed && 'js' in parsed) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to parse aura_code state:", e);
    }
    return {
      html: '<div class="banner"><h1>Hello World</h1><p>Welcome to your live sandbox playground!</p></div>',
      css: 'body {\n  background: #090816;\n  color: #fff;\n  font-family: sans-serif;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  height: 100vh;\n  margin: 0;\n}\n.banner {\n  text-align: center;\n  border: 1px solid rgba(255,255,255,0.1);\n  padding: 2rem;\n  border-radius: 16px;\n  background: rgba(255,255,255,0.02);\n  backdrop-filter: blur(10px);\n}\nh1 {\n  color: #a78bfa;\n  margin: 0 0 10px 0;\n}',
      js: 'console.log("Welcome to Live Sandbox Compile!");'
    };
  });


  const [docBuilder, setDocBuilder] = useState(() => {
    const saved = localStorage.getItem('aura_doc');
    try {
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && 'title' in parsed && 'content' in parsed) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to parse aura_doc:", e);
    }
    return {
      title: 'Project Proposal: Web Upgrade',
      content: '# Project Proposal: Next-Gen Web Interface\n\n## 1. Objective\nUpgrade the client UI layout with modern responsive frames and glassmorphic designs to maximize conversion rates.\n\n## 2. Deliverables\n- Redesigned landing sheets\n- Custom dashboard panels\n- AI Chatbot overlay',
      tone: 'formal'
    };
  });

  const [chatHistory, setChatHistory] = useState(() => {
    const saved = localStorage.getItem('aura_chat_history');
    try {
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Failed to parse aura_chat_history:", e);
    }
    return [];
  });

  // Apply theme class on mount
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
  }, [theme]);

  // Persist states to local storage
  useEffect(() => {
    localStorage.setItem('aura_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('aura_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('aura_code', JSON.stringify(code));
  }, [code]);

  useEffect(() => {
    localStorage.setItem('aura_doc', JSON.stringify(docBuilder));
  }, [docBuilder]);

  useEffect(() => {
    localStorage.setItem('aura_chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Global Agent Helpers
  const addTask = (title, priority) => {
    const task = {
      id: 'task-' + Date.now(),
      title,
      priority: priority || 'medium',
      status: 'todo',
      createdAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })
    };
    setTasks(prev => [task, ...prev]);
  };

  const addNote = (title, content) => {
    const note = {
      id: 'note-' + Date.now(),
      title,
      content,
      createdAt: new Date().toLocaleDateString()
    };
    setNotes(prev => [note, ...prev]);
  };

  const setCode = (html, css, js) => {
    setCodeState(prev => ({
      html: html !== undefined && html !== null ? html : prev.html,
      css: css !== undefined && css !== null ? css : prev.css,
      js: js !== undefined && js !== null ? js : prev.js
    }));
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <div className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-container">
            <Sparkles size={20} className="logo-icon" />
          </div>
          <span className="logo-text glow-text">{agentName} OS</span>
        </div>

        <div className="sidebar-nav">
          <button 
            className={`nav-item ${currentView === 'chat' ? 'active' : ''}`}
            onClick={() => setView('chat')}
          >
            <MessageSquare size={18} />
            <span>AI Chat Agent</span>
          </button>
          <button 
            className={`nav-item ${currentView === 'tasks' ? 'active' : ''}`}
            onClick={() => setView('tasks')}
          >
            <CheckSquare size={18} />
            <span>Task Manager</span>
          </button>
          <button 
            className={`nav-item ${currentView === 'notes' ? 'active' : ''}`}
            onClick={() => setView('notes')}
          >
            <FileText size={18} />
            <span>Smart Notes</span>
          </button>
          <button 
            className={`nav-item ${currentView === 'sandbox' ? 'active' : ''}`}
            onClick={() => setView('sandbox')}
          >
            <Terminal size={18} />
            <span>Code Sandbox</span>
          </button>
          <button 
            className={`nav-item ${currentView === 'docs' ? 'active' : ''}`}
            onClick={() => setView('docs')}
          >
            <Edit size={18} />
            <span>Doc Builder</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <button 
            className={`nav-item ${currentView === 'settings' ? 'active' : ''}`}
            onClick={() => setView('settings')}
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="main-content">
        {currentView === 'chat' && (
          <AgentChat 
            chatHistory={chatHistory} 
            setChatHistory={setChatHistory} 
            apiKey={apiKey}
            agentName={agentName}
            addTask={addTask}
            addNote={addNote}
            setCode={setCode}
            setView={setView}
          />
        )}
        {currentView === 'tasks' && (
          <TaskManager tasks={tasks} setTasks={setTasks} />
        )}
        {currentView === 'notes' && (
          <NotesManager notes={notes} setNotes={setNotes} />
        )}
        {currentView === 'sandbox' && (
          <CodePlayground code={code} setCode={setCode} />
        )}
        {currentView === 'docs' && (
          <DocBuilder docBuilder={docBuilder} setDocBuilder={setDocBuilder} />
        )}
        {currentView === 'settings' && (
          <SettingsPanel 
            apiKey={apiKey} 
            setApiKey={setApiKey} 
            agentName={agentName} 
            setAgentName={setAgentName}
            theme={theme}
            setTheme={setTheme}
          />
        )}
      </div>
    </div>
  );
}
