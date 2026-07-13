import React, { useState } from 'react';
import { FileText, Download, Sparkles, Wand2 } from 'lucide-react';

export default function DocBuilder({ docBuilder, setDocBuilder }) {
  const [copied, setCopied] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [activeTab, setActiveTab] = useState('split'); // 'edit', 'preview', 'split'

  const loadTemplate = (type) => {
    let title = '';
    let content = '';
    
    if (type === 'email') {
      title = 'Formal Leave request';
      content = `Subject: Leave Application - [Your Name]

Dear [Manager's Name],

I am writing to formally request leave of absence from [Start Date] to [End Date]. I will be returning to the office on [Return Date].

The purpose of this leave is [mention reason briefly, e.g., personal matter / family vacation]. I have delegated my ongoing tasks to [Colleague's Name], who has agreed to cover for me during my absence. I will also be reachable via email in case of any urgent matters.

Thank you for your understanding and support.

Sincerely,
[Your Name]
[Your Title]`;
    } else if (type === 'proposal') {
      title = 'Project Proposal: Web Upgrade';
      content = `# Project Proposal: Next-Gen Web Interface

## 1. Executive Summary
This proposal outlines the modernization of our client-facing web application. By upgrading to a modern responsive stack, we aim to increase mobile conversion by 40% and reduce page load speeds by half.

## 2. Objective & Scope
- Redesign key landing pages with glassmorphic aesthetics.
- Setup scalable API integration with fast JSON exchange.
- Enable full mobile responsiveness across all viewport ratios.

## 3. Timeline & Deliverables
- **Week 1**: UI mockups and design token approvals.
- **Week 2**: Component library build and state testing.
- **Week 3**: Gemini chatbot system integration and launch.

Prepared by: [Your Name]`;
    } else if (type === 'resume') {
      title = 'Professional Resume Template';
      content = `# [YOUR NAME]
[City, Country] | [Phone Number] | [Email Address] | [LinkedIn/Portfolio URL]

## Professional Summary
Detail-oriented and results-driven Software Developer with experience designing, building, and maintaining responsive web applications. Proven track record of working with AI agent integration and modern UI frameworks.

## Core Competencies
- React, JavaScript (ES6+), HTML5, CSS3
- Responsive Web Design & Mobile Optimization
- Google Cloud Platform & API Integrations
- Agile Methodologies & Team Collaboration

## Professional Experience
### Software Engineer | [Company Name]
*Jan 2024 - Present*
- Engineered key product dashboards, boosting load speeds by 30%.
- Integrated generative AI chat assistants into workspace systems.
- Maintained 99.9% app reliability through rigorous unit tests.

## Education
### Bachelor of Science in Computer Science | [University Name]
*Graduated May 2023*`;
    }

    setDocBuilder({ ...docBuilder, title, content });
  };

  const handleExport = () => {
    const element = document.createElement("a");
    const file = new Blob([`# ${docBuilder.title}\n\n${docBuilder.content}`], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${docBuilder.title.toLowerCase().replace(/\s+/g, '-') || 'document'}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleToneChange = async (tone) => {
    if (!docBuilder?.content || typeof docBuilder.content !== 'string' || !docBuilder.content.trim()) return;
    setIsPolishing(true);
    await new Promise(r => setTimeout(r, 1000));

    let updatedContent = docBuilder.content;
    if (tone === 'casual') {
      updatedContent = updatedContent
        .replace(/Sincerely,|Dear/gi, 'Hey!')
        .replace(/I am writing to formally request/gi, 'Just wanted to ask for')
        .replace(/Thank you for your understanding/gi, 'Thanks a lot!');
    } else if (tone === 'formal') {
      updatedContent = updatedContent
        .replace(/Hey!|Hi/gi, 'Dear Sir/Madam,')
        .replace(/Just wanted to ask for/gi, 'I am writing to formally request');
    } else if (tone === 'tech') {
      updatedContent = `[SYSTEM DEPLOYMENT DATA]\n${updatedContent}\n\n// Verified by AURA Agent compile check.`;
    }

    setDocBuilder({ ...docBuilder, content: updatedContent, tone });
    setIsPolishing(false);
  };

  const parseMarkdown = (markdown) => {
    if (!markdown) return '';
    
    // First, escape HTML characters to prevent XSS
    let html = markdown
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    
    // Blockquotes
    html = html.replace(/^\s*&gt;\s+(.*$)/gim, '<blockquote>$1</blockquote>');

    // Code blocks (triple backticks)
    html = html.replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>');
    
    // Inline code (single backtick)
    html = html.replace(/`(.*?)`/gim, '<code>$1</code>');

    // Lists
    const lines = html.split('\n');
    let inList = false;
    let result = [];
    
    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      
      // Matches list markdown like "- text" or "* text"
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const text = line.substring(2);
        if (!inList) {
          result.push('<ul>');
          inList = true;
        }
        result.push(`<li>${text}</li>`);
      } else {
        if (inList) {
          result.push('</ul>');
          inList = false;
        }
        
        if (line !== '') {
          // If it's already an HTML tag, don't wrap it in a paragraph
          if (line.startsWith('<h') || line.startsWith('<pre') || line.startsWith('<code') || line.startsWith('<blockquote>') || line.startsWith('<ul>') || line.startsWith('<li>') || line.startsWith('</')) {
            result.push(line);
          } else {
            result.push(`<p>${line}</p>`);
          }
        } else {
          result.push('<br/>');
        }
      }
    }
    
    if (inList) {
      result.push('</ul>');
    }
    
    return result.join('\n');
  };

  return (
    <div className="docbuilder-container fade-in">
      <div className="section-header">
        <div>
          <h2>Document Builder</h2>
          <p className="subtitle">Draft professional emails, proposals, and resumes with AI assistance</p>
        </div>
        <button onClick={handleExport} className="export-btn glow-btn" title="Download Document">
          <Download size={16} />
          <span>Export .MD</span>
        </button>
      </div>

      <div className="docbuilder-layout">
        {/* Templates Selection Panel */}
        <div className="templates-panel glass-card">
          <h3>Templates</h3>
          <p className="panel-desc">Quick start with structured templates</p>
          <div className="templates-list">
            <button onClick={() => loadTemplate('email')} className="template-item-btn">
              <FileText size={16} />
              <span>Formal Email</span>
            </button>
            <button onClick={() => loadTemplate('proposal')} className="template-item-btn">
              <FileText size={16} />
              <span>Project Proposal</span>
            </button>
            <button onClick={() => loadTemplate('resume')} className="template-item-btn">
              <FileText size={16} />
              <span>Professional Resume</span>
            </button>
          </div>

          <div className="doc-tones-section">
            <h3>Adjust Writing Tone</h3>
            <div className="tones-grid">
              <button 
                onClick={() => handleToneChange('formal')} 
                className={`tone-btn ${docBuilder.tone === 'formal' ? 'active' : ''}`}
                disabled={isPolishing}
              >
                👔 Formal
              </button>
              <button 
                onClick={() => handleToneChange('casual')} 
                className={`tone-btn ${docBuilder.tone === 'casual' ? 'active' : ''}`}
                disabled={isPolishing}
              >
                ☕ Casual
              </button>
              <button 
                onClick={() => handleToneChange('tech')} 
                className={`tone-btn ${docBuilder.tone === 'tech' ? 'active' : ''}`}
                disabled={isPolishing}
              >
                💻 Technical
              </button>
            </div>
          </div>
        </div>

        {/* Editor Area */}
        <div className="doc-editor glass-card">
          {isPolishing && (
            <div className="tone-overlay">
              <Wand2 size={24} className="tone-spinner" />
              <span>Applying tone alterations...</span>
            </div>
          )}
          
          <div className="doc-editor-header">
            <input 
              type="text"
              value={docBuilder.title}
              onChange={(e) => setDocBuilder({ ...docBuilder, title: e.target.value })}
              placeholder="Document Title (e.g. Leave Application)"
              className="doc-title-input"
            />
            <div className="doc-tabs">
              <button 
                className={`doc-tab ${activeTab === 'edit' ? 'active' : ''}`}
                onClick={() => setActiveTab('edit')}
              >
                ✍️ Write
              </button>
              <button 
                className={`doc-tab ${activeTab === 'preview' ? 'active' : ''}`}
                onClick={() => setActiveTab('preview')}
              >
                👁️ Preview
              </button>
              <button 
                className={`doc-tab ${activeTab === 'split' ? 'active' : ''}`}
                onClick={() => setActiveTab('split')}
              >
                📖 Split
              </button>
            </div>
          </div>

          <div className={`doc-editor-body ${activeTab}-mode`}>
            <textarea 
              value={docBuilder.content}
              onChange={(e) => setDocBuilder({ ...docBuilder, content: e.target.value })}
              placeholder="Start drafting your document... Use templates on the left or type freely."
              className="doc-textarea"
            />
            <div 
              className="doc-preview-area"
              dangerouslySetInnerHTML={{ __html: parseMarkdown(docBuilder.content) }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
