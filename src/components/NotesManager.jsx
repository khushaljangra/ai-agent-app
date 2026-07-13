import React, { useState } from 'react';
import { Plus, Trash2, Save, FileText, Sparkles, AlertCircle } from 'lucide-react';

export default function NotesManager({ notes, setNotes }) {
  const [selectedNoteId, setSelectedNoteId] = useState(notes[0]?.id || null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  const selectedNote = notes.find(n => n.id === selectedNoteId);

  // Sync state with selected note changes
  React.useEffect(() => {
    if (selectedNote) {
      setNoteTitle(selectedNote.title);
      setNoteContent(selectedNote.content);
    } else {
      setNoteTitle('');
      setNoteContent('');
    }
  }, [selectedNoteId, notes]);

  const handleAddNote = () => {
    const newNote = {
      id: 'note-' + Date.now(),
      title: 'Untitled Note',
      content: '',
      createdAt: new Date().toLocaleDateString()
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
  };

  const handleSave = () => {
    if (!selectedNoteId) return;
    setNotes(notes.map(n => n.id === selectedNoteId ? { 
      ...n, 
      title: noteTitle.trim() || 'Untitled Note', 
      content: noteContent 
    } : n));
  };

  const handleDelete = (id) => {
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    if (selectedNoteId === id) {
      setSelectedNoteId(updated[0]?.id || null);
    }
  };

  // AI-Assisted Writing helpers
  const handleAiAction = async (actionType) => {
    if (!noteContent.trim()) {
      alert("Please write some content first so the AI can help!");
      return;
    }
    setIsAiProcessing(true);
    
    // Simulate AI response changes based on selected action
    await new Promise(r => setTimeout(r, 1200));

    let modifiedContent = noteContent;
    if (actionType === 'summarize') {
      modifiedContent = `### AI Executive Summary\n- This document outlines key action items and insights.\n- Refined and structured automatically by AI Assistant.\n\n---\n\n${noteContent}`;
    } else if (actionType === 'polish') {
      modifiedContent = noteContent
        .replace(/\b(wanna|gonna)\b/g, 'want to')
        .replace(/\b(i|we)\s+think\b/gi, 'It is recommended to')
        .concat('\n\n*(Polished to a professional tone by AI)*');
    } else if (actionType === 'translate') {
      modifiedContent = `${noteContent}\n\n---\n### Translation (Hindi Preview)\n*Note: simulated preview translation*\n[Aapke notes ko refine kiya gaya hai aur yahan save kar diya gaya hai.]`;
    }

    setNoteContent(modifiedContent);
    setIsAiProcessing(false);
    
    // Save automatically
    setNotes(notes.map(n => n.id === selectedNoteId ? { 
      ...n, 
      content: modifiedContent 
    } : n));
  };

  return (
    <div className="notes-container fade-in">
      <div className="section-header">
        <div>
          <h2>Smart Notes</h2>
          <p className="subtitle">AI-powered workspace notes and document drafting</p>
        </div>
        <button onClick={handleAddNote} className="add-note-btn glow-btn">
          <Plus size={18} />
          <span>New Note</span>
        </button>
      </div>

      <div className="notes-layout">
        {/* Left Notes Sidebar */}
        <div className="notes-sidebar glass-card">
          {notes.length === 0 ? (
            <div className="empty-notes-sidebar">
              <AlertCircle size={20} />
              <p>No notes found.</p>
            </div>
          ) : (
            notes.map(note => (
              <div 
                key={note.id} 
                className={`note-sidebar-item ${note.id === selectedNoteId ? 'active' : ''}`}
                onClick={() => setSelectedNoteId(note.id)}
              >
                <div className="note-item-info">
                  <FileText size={16} className="note-icon" />
                  <div>
                    <h4>{note.title || 'Untitled Note'}</h4>
                    <span>{note.createdAt}</span>
                  </div>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDelete(note.id); }} 
                  className="note-delete-btn"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Right Editor Area */}
        <div className="notes-editor-panel glass-card">
          {selectedNoteId ? (
            <div className="editor-wrapper">
              <div className="editor-header">
                <input 
                  type="text" 
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note Title..."
                  className="note-title-input"
                  onBlur={handleSave}
                />
                
                <div className="editor-actions">
                  <button onClick={handleSave} className="save-btn" title="Save changes">
                    <Save size={16} />
                    <span>Save</span>
                  </button>
                </div>
              </div>

              {/* AI Assistant Tools Bar */}
              <div className="ai-tools-bar">
                <div className="ai-bar-title">
                  <Sparkles size={14} className="spark-icon" />
                  <span>AI Writing Tools:</span>
                </div>
                <button 
                  onClick={() => handleAiAction('summarize')} 
                  disabled={isAiProcessing}
                  className="ai-tool-btn"
                >
                  Summarize
                </button>
                <button 
                  onClick={() => handleAiAction('polish')} 
                  disabled={isAiProcessing}
                  className="ai-tool-btn"
                >
                  Polish Tone
                </button>
                <button 
                  onClick={() => handleAiAction('translate')} 
                  disabled={isAiProcessing}
                  className="ai-tool-btn"
                >
                  Translate Hint
                </button>
              </div>

              {isAiProcessing && (
                <div className="ai-processing-loader">
                  <span className="spinner"></span>
                  <span>AI Agent refining your text...</span>
                </div>
              )}

              <textarea 
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Start typing your note here or ask the AI Chat to generate content for you..."
                className="note-textarea"
                onBlur={handleSave}
              />
            </div>
          ) : (
            <div className="editor-empty-state">
              <FileText size={48} className="empty-state-icon" />
              <h3>No Note Selected</h3>
              <p>Select a note from the sidebar or click "New Note" to start writing.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
