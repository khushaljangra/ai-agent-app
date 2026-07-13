import React, { useState } from 'react';
import { CheckCircle2, Circle, Trash2, Calendar, Plus, AlertCircle } from 'lucide-react';

export default function TaskManager({ tasks, setTasks }) {
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('medium');

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    const task = {
      id: 'task-' + Date.now(),
      title: newTitle.trim(),
      priority: newPriority,
      status: 'todo',
      createdAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })
    };
    
    setTasks([task, ...tasks]);
    setNewTitle('');
  };

  const toggleTaskStatus = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'todo' ? 'done' : 'todo' } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const clearCompleted = () => {
    setTasks(tasks.filter(t => t.status !== 'done'));
  };

  const todoTasks = tasks.filter(t => t.status === 'todo');
  const doneTasks = tasks.filter(t => t.status === 'done');

  return (
    <div className="task-container fade-in">
      <div className="section-header">
        <div>
          <h2>Productivity Hub</h2>
          <p className="subtitle">Manage and track agent-driven workspace actions</p>
        </div>
        {doneTasks.length > 0 && (
          <button onClick={clearCompleted} className="clean-btn">
            Clean Completed
          </button>
        )}
      </div>

      {/* Task Form */}
      <form onSubmit={handleAddTask} className="task-form glass-card">
        <input 
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Create new workspace task..."
          className="task-input"
        />
        <div className="form-controls">
          <select 
            value={newPriority} 
            onChange={(e) => setNewPriority(e.target.value)}
            className={`priority-select ${newPriority}`}
          >
            <option value="high">🔥 High</option>
            <option value="medium">⚡ Medium</option>
            <option value="low">💤 Low</option>
          </select>
          <button type="submit" className="add-task-btn glow-btn">
            <Plus size={18} />
            <span>Add</span>
          </button>
        </div>
      </form>

      {/* Task Lists Grid */}
      <div className="tasks-grid">
        {/* Active Tasks */}
        <div className="tasks-column glass-card">
          <div className="column-header">
            <h3>Active Tasks</h3>
            <span className="count-badge">{todoTasks.length}</span>
          </div>
          
          <div className="tasks-list">
            {todoTasks.length === 0 ? (
              <div className="empty-column">
                <AlertCircle size={24} className="empty-icon" />
                <p>No active tasks. Tell the AI Agent: *"Add task to finish backend coding"*</p>
              </div>
            ) : (
              todoTasks.map(task => (
                <div key={task.id} className={`task-card ${task.priority}`}>
                  <button onClick={() => toggleTaskStatus(task.id)} className="status-toggle">
                    <Circle size={18} />
                  </button>
                  <div className="task-details">
                    <p className="task-title">{task.title}</p>
                    <div className="task-meta">
                      <span className={`priority-chip ${task.priority}`}>{task.priority}</span>
                      <span className="date-chip">
                        <Calendar size={12} />
                        {task.createdAt}
                      </span>
                    </div>
                  </div>
                  <button onClick={() => deleteTask(task.id)} className="delete-btn">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="tasks-column glass-card done-column">
          <div className="column-header">
            <h3>Completed</h3>
            <span className="count-badge done">{doneTasks.length}</span>
          </div>
          
          <div className="tasks-list">
            {doneTasks.length === 0 ? (
              <div className="empty-column">
                <CheckCircle2 size={24} className="empty-icon" />
                <p>No tasks completed yet. Complete a task or ask the AI to clear them.</p>
              </div>
            ) : (
              doneTasks.map(task => (
                <div key={task.id} className="task-card completed">
                  <button onClick={() => toggleTaskStatus(task.id)} className="status-toggle done">
                    <CheckCircle2 size={18} />
                  </button>
                  <div className="task-details">
                    <p className="task-title">{task.title}</p>
                    <div className="task-meta">
                      <span className="date-chip">Completed</span>
                    </div>
                  </div>
                  <button onClick={() => deleteTask(task.id)} className="delete-btn">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
