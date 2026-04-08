import { useState, useEffect } from 'react';
import { API, getToken } from '../hooks/useAuth';

export default function TaskModal({ task, onSave, onClose }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    dueDate: '',
    tags: ''
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiData, setAiData] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        status: task.status || 'todo',
        dueDate: task.dueDate ? task.dueDate.substring(0, 10) : '',
        tags: task.tags?.join(', ') || ''
      });
    }
  }, [task]);

  const getAISuggestion = async () => {
    if (!form.title) return alert('Enter a task title first');
    setAiLoading(true);
    try {
      const res = await fetch(`${API}/api/ai/suggest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ title: form.title, description: form.description })
      });
      const data = await res.json();
      setAiData(data);
      setForm(prev => ({ ...prev, priority: data.priority || prev.priority }));
    } catch (err) {
      alert('AI suggestion failed. Check your API key.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      aiSuggestion: aiData?.tip || ''
    };
    await onSave(payload);
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'New Task'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              placeholder="Add more details..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Priority</label>
              <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={e => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Tags (comma separated)</label>
              <input
                type="text"
                placeholder="work, urgent, api"
                value={form.tags}
                onChange={e => setForm({ ...form, tags: e.target.value })}
              />
            </div>
          </div>

          {/* AI Suggestion */}
          <div className="ai-section">
            <button type="button" className="btn-ai" onClick={getAISuggestion} disabled={aiLoading}>
              {aiLoading ? '◈ Analyzing...' : '◈ Get AI Suggestion'}
            </button>
            {aiData && (
              <div className="ai-result">
                <div className="ai-result-header">◈ AI Analysis</div>
                <p><strong>Suggested Priority:</strong> {aiData.priority}</p>
                <p><strong>Estimated Time:</strong> {aiData.estimatedMinutes} minutes</p>
                {aiData.subtasks?.length > 0 && (
                  <div>
                    <strong>Subtasks:</strong>
                    <ul>{aiData.subtasks.map((s, i) => <li key={i}>{s}</li>)}</ul>
                  </div>
                )}
                {aiData.tip && <p className="ai-tip-text"><strong>Tip:</strong> {aiData.tip}</p>}
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
