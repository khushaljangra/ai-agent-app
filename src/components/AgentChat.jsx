import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX, Sparkles, Terminal, ShieldAlert } from 'lucide-react';

export default function AgentChat({ 
  chatHistory, 
  setChatHistory, 
  apiKey, 
  agentName, 
  addTask, 
  addNote, 
  setCode, 
  setView 
}) {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [thoughtStep, setThoughtStep] = useState('');
  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isThinking]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsRecording(false);
      };

      rec.onerror = (e) => {
        console.error('Speech recognition error:', e);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported in this browser.');
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setIsRecording(true);
      recognitionRef.current.start();
    }
  };

  const handleSpeak = (text) => {
    if (!window.speechSynthesis || typeof text !== 'string') return;
    window.speechSynthesis.cancel(); // Stop current speech
    
    // Strip XML tags and markdown for speech
    const cleanText = text
      .replace(/<[^>]*>/g, '')
      .replace(/[\*\#\`\_\-]/g, '')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    window.speechSynthesis.speak(utterance);
  };

  // Parsing XML Tags and Markdown Code Blocks from Agent response
  const executeAgentTags = (text) => {
    if (typeof text !== 'string') return;
    try {
      // 1. Task Match: <ADD_TASK title="name" priority="high|medium|low" />
      const taskRegex = /<ADD_TASK\s+title="([^"]+)"\s+priority="([^"]+)"\s*\/>/gi;
      let taskMatch;
      while ((taskMatch = taskRegex.exec(text)) !== null) {
        addTask(taskMatch[1], taskMatch[2]);
      }

      // 2. Note Match: <ADD_NOTE title="title" content="body" />
      const noteRegex = /<ADD_NOTE\s+title="([^"]+)"\s+content="([^"]+)"\s*\/>/gi;
      let noteMatch;
      while ((noteMatch = noteRegex.exec(text)) !== null) {
        addNote(noteMatch[1], noteMatch[2]);
      }

      // 3. Code Match: <SET_CODE html="html" css="css" js="js" />
      const codeRegex = /<SET_CODE\s+html="([\s\S]*?)"\s+css="([\s\S]*?)"\s+js="([\s\S]*?)"\s*\/>/gi;
      let codeMatch = codeRegex.exec(text);
      if (codeMatch) {
        setCode(codeMatch[1], codeMatch[2], codeMatch[3]);
      }

      // 4. Run Code Match: <RUN_CODE />
      if (/<RUN_CODE\s*\/>/i.test(text)) {
        setView('sandbox');
      }

      // 5. Parse Markdown Code Blocks automatically
      let hasMarkdownCode = false;
      let htmlContent = null;
      let cssContent = null;
      let jsContent = null;

      // Extract HTML block
      const htmlRegex = /```html([\s\S]*?)```/gi;
      const htmlMatch = htmlRegex.exec(text);
      if (htmlMatch) {
        htmlContent = htmlMatch[1].trim();
        hasMarkdownCode = true;
      }

      // Extract CSS block
      const cssRegex = /```css([\s\S]*?)```/gi;
      const cssMatch = cssRegex.exec(text);
      if (cssMatch) {
        cssContent = cssMatch[1].trim();
        hasMarkdownCode = true;
      }

      // Extract JS block
      const jsRegex = /```(?:js|javascript)([\s\S]*?)```/gi;
      const jsMatch = jsRegex.exec(text);
      if (jsMatch) {
        jsContent = jsMatch[1].trim();
        hasMarkdownCode = true;
      }

      if (hasMarkdownCode) {
        setCode(htmlContent, cssContent, jsContent);
        // Switch view to sandbox immediately so they see the live render
        setTimeout(() => {
          setView('sandbox');
        }, 1000);
      }
    } catch (err) {
      console.error("Failed to execute agent tags:", err);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isThinking) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message to history
    const updatedHistory = [...chatHistory, { sender: 'user', text: userMessage, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }];
    setChatHistory(updatedHistory);
    setIsThinking(true);

    // Simulate Agent Thinking Steps
    const steps = [
      'Analyzing requirements...',
      'Checking active workspace...',
      'Formulating action plan...',
      'Executing agentic functions...'
    ];

    let stepIdx = 0;
    setThoughtStep(steps[0]);
    const stepInterval = setInterval(() => {
      stepIdx++;
      if (stepIdx < steps.length) {
        setThoughtStep(steps[stepIdx]);
      } else {
        clearInterval(stepInterval);
      }
    }, 700);

    let responseText = '';
    let thoughtsLog = 'Agent called internal memory and analyzed the input.';

    if (apiKey) {
      // Call Gemini API
      try {
        const systemPrompt = `You are "${agentName}", an advanced agentic AI assistant. You help the user manage tasks, notes, documents, and code.
You can execute actions on the user's workspace:
1. To add a task: <ADD_TASK title="Task title" priority="high|medium|low" />
2. To add a note: <ADD_NOTE title="Note Title" content="Note content summary or details" />
3. To write HTML/CSS/JS code, write standard markdown code blocks (e.g. \`\`\`html, \`\`\`css, \`\`\`javascript). The system will automatically parse them, load them into the sandbox, and redirect the user to see the live preview.

Rules:
- Be friendly, clear, and explain your steps.
- Speak in the language the user speaks. If the user writes in Hindi or Hinglish, answer in Hinglish (Roman script Hindi) or Hindi.
- For code, always write clean HTML, CSS, and JS in standard markdown code blocks.
- Keep text formatting in clear Markdown.`;

        const requestBody = {
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nUser message: ${userMessage}` }]
            }
          ]
        };

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const data = await response.json();
        responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't process that.";
        thoughtsLog = `Successfully queried Gemini 2.5 Flash. Extracted workspace commands.`;

      } catch (error) {
        console.error("Gemini API Error:", error);
        responseText = `⚠️ API Error: ${error.message}. Falling back to simulation mode.`;
      }
    }

    // Local Simulation Mode (fallback or if no API key is provided)
    if (!apiKey || responseText.startsWith('⚠️')) {
      await new Promise(r => setTimeout(r, 2500)); // Simulate delay
      
      const query = userMessage.toLowerCase();
      if (query.includes('task') || query.includes('work') || query.includes('kam')) {
        responseText = `I have analyzed your request and created a new task in your workspace. 
Here is the task added:
* **Task Name**: ${userMessage.replace(/add task|task/gi, '').trim() || 'Finish Project Work'}
* **Priority**: High

<ADD_TASK title="${userMessage.replace(/add task|task/gi, '').trim() || 'Finish Project Work'}" priority="high" />`;
        thoughtsLog = "Detected keyword 'task'. Generated task creation XML tag.";
      } else if (query.includes('note') || query.includes('write') || query.includes('likh')) {
        responseText = `I have taken a note for you in your Notes workspace.
* **Title**: Quick Memo
* **Content**: Saved details from chat: "${userMessage}"

<ADD_NOTE title="Quick Memo" content="Saved details from chat: ${userMessage}" />`;
        thoughtsLog = "Detected keyword 'note'. Synthesized new text note block.";
      } else if (query.includes('code') || query.includes('html') || query.includes('button') || query.includes('design')) {
        responseText = `I have generated a responsive modern HTML/CSS/JS sandbox component. You can view it in the Code Playground!
        
* **Feature**: Neon Animated Interactive Card
* **Language**: HTML5 / CSS3 / ES6

\`\`\`html
<div class='card'>
  <h2>Agent Workspace</h2>
  <p>Interactive web element generated live by the AI Agent.</p>
  <button onclick='celebrate()'>Click Me</button>
</div>
\`\`\`

\`\`\`css
body { 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  background: #0a0a16; 
  height: 100vh; 
  margin: 0; 
  color: #fff; 
  font-family: sans-serif; 
} 
.card { 
  background: rgba(255,255,255,0.05); 
  padding: 2rem; 
  border-radius: 16px; 
  border: 1px solid rgba(255,255,255,0.1); 
  backdrop-filter: blur(10px); 
  text-align: center; 
  box-shadow: 0 8px 32px 0 rgba(147, 51, 234, 0.2); 
} 
button { 
  background: linear-gradient(135deg, #a78bfa, #8b5cf6); 
  border: none; 
  color: white; 
  padding: 10px 20px; 
  border-radius: 8px; 
  font-weight: bold; 
  cursor: pointer; 
  transition: 0.3s; 
} 
button:hover { 
  transform: scale(1.05); 
  box-shadow: 0 0 15px rgba(139, 92, 246, 0.6); 
}
\`\`\`

\`\`\`javascript
function celebrate() { 
  alert('Code is running in local sandbox!'); 
}
\`\`\`
`;
        thoughtsLog = "Detected coding query. Prepared full-stack HTML sandbox code package.";
      } else {
        // General Chat response (simulated conversation)
        if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
          responseText = `Hello! main aapka personal AI Agent "${agentName}" hoon. Main aapke laptop aur phone dono par aapke tasks, notes aur coding tasks ko manage kar sakta hoon. 
          
Aap mujhe bol sakte hain:
* *"Create task to design UI"*
* *"Take note: meeting details"*
* *"Show me HTML button code"*
* Or any general query!`;
        } else {
          responseText = `I have received your message: "${userMessage}". 

Since you haven't configured a Gemini API Key in the Settings yet, I am running in **Local Simulation Mode**. I can understand keywords like 'task', 'note', 'code', 'run' to demonstrate my capabilities.

Please go to **Settings** (bottom-left) to add your Gemini API Key for full reasoning and multilingual voice conversation!`;
        }
        thoughtsLog = "Standard query response synthesized locally.";
      }
    }

    clearInterval(stepInterval);
    setIsThinking(false);

    const agentMsg = {
      sender: 'agent',
      text: responseText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      thoughts: thoughtsLog
    };

    setChatHistory([...updatedHistory, agentMsg]);
    executeAgentTags(responseText);

    if (isSpeakingEnabled) {
      handleSpeak(responseText);
    }
  };

  const renderMarkdown = (text) => {
    if (typeof text !== 'string') return null;
    // Basic Custom Regex Markdown parser
    // Strips XML tags from display
    let cleanText = text.replace(/<[^>]*>/g, '');
    
    const lines = cleanText.split('\n');
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h3 key={idx} className="text-lg font-bold my-2 text-purple-400">{line.slice(4)}</h3>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={idx} className="text-xl font-bold my-2 text-purple-300">{line.slice(3)}</h2>;
      }
      if (line.startsWith('# ')) {
        return <h1 key={idx} className="text-2xl font-bold my-3 text-purple-200">{line.slice(2)}</h1>;
      }
      
      // Bullets
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        return <li key={idx} className="ml-4 list-disc text-slate-300">{parseInline(line.trim().slice(2))}</li>;
      }

      return <p key={idx} className="my-1 text-slate-200 min-h-[1em]">{parseInline(line)}</p>;
    });
  };

  const parseInline = (text) => {
    if (typeof text !== 'string') return '';
    // Bold matches
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-purple-300 font-semibold">{part.slice(2, -2)}</strong>;
      }
      // Inline Code matches
      const codeParts = part.split(/(\`[^\`]+\`)/g);
      return codeParts.map((subPart, j) => {
        if (subPart.startsWith('`') && subPart.endsWith('`')) {
          return <code key={j} className="bg-slate-800 text-purple-300 px-1 py-0.5 rounded font-mono text-sm">{subPart.slice(1, -1)}</code>;
        }
        return subPart;
      });
    });
  };

  return (
    <div className="chat-container fade-in">
      {/* Header */}
      <div className="chat-header">
        <div className="header-info">
          <div className="logo-spark">
            <Sparkles className="logo-icon glow-effect" />
          </div>
          <div>
            <h3>{agentName}</h3>
            <span className="status-badge">Agent Online</span>
          </div>
        </div>
        <div className="header-actions">
          <button 
            className={`action-btn ${isSpeakingEnabled ? 'active' : ''}`}
            onClick={() => setIsSpeakingEnabled(!isSpeakingEnabled)}
            title="Toggle Voice Output"
          >
            {isSpeakingEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </div>

      {/* API Warning */}
      {!apiKey && (
        <div className="api-warning-bar">
          <ShieldAlert size={16} />
          <span>Running in <strong>Simulation Mode</strong>. Add Gemini API Key in Settings for full agent power.</span>
        </div>
      )}

      {/* Messages list */}
      <div className="messages-list">
        {chatHistory.length === 0 ? (
          <div className="empty-chat">
            <div className="welcome-orb"></div>
            <h2>Namaste! Main aapka AI Agent hoon.</h2>
            <p>Main tasks manage kar sakta hoon, notes le sakta hoon, and code design kar sakta hoon.</p>
            <div className="suggestions-grid">
              <button onClick={() => setInput("Add task: Finish design UI priority high")} className="suggestion-card">
                <span>📝 Add high priority task</span>
              </button>
              <button onClick={() => setInput("Create note: React setup steps")} className="suggestion-card">
                <span>📓 Take a code note</span>
              </button>
              <button onClick={() => setInput("Generate custom HTML button with neon glow")} className="suggestion-card">
                <span>💻 Code a glowing button</span>
              </button>
            </div>
          </div>
        ) : (
          chatHistory.map((msg, index) => (
            <div key={index} className={`message-wrapper ${msg.sender}`}>
              <div className="message-bubble">
                {/* Agent thoughts section */}
                {msg.sender === 'agent' && msg.thoughts && (
                  <div className="agent-thoughts">
                    <div className="thoughts-title">
                      <Terminal size={12} />
                      <span>Agent Thought Log</span>
                    </div>
                    <p className="thoughts-text">{msg.thoughts}</p>
                  </div>
                )}
                
                {/* Message text */}
                <div className="message-text">
                  {msg.sender === 'agent' ? renderMarkdown(msg.text) : msg.text}
                </div>
                
                <span className="message-time">{msg.timestamp}</span>
              </div>
            </div>
          ))
        )}

        {/* Thinking Indicator */}
        {isThinking && (
          <div className="message-wrapper agent">
            <div className="message-bubble thinking-bubble">
              <div className="thinking-loader">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span className="thinking-step">{thoughtStep}</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Chat Input */}
      <form onSubmit={handleSend} className="chat-input-form">
        <button 
          type="button" 
          onClick={toggleRecording} 
          className={`input-action-btn mic-btn ${isRecording ? 'recording' : ''}`}
        >
          {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything... (e.g. 'Add a high priority task to build UI')"
          className="chat-text-input"
          disabled={isThinking}
        />

        <button type="submit" className="send-btn" disabled={!input.trim() || isThinking}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
