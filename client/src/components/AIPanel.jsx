import { useState } from 'react';
import { API, getToken } from '../hooks/useAuth';

export default function AIPanel({ tasks, onClose }) {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const generatePlan = async () => {
    const activeTasks = tasks.filter(t => t.status !== 'completed');
    if (!activeTasks.length) return alert('No active tasks to plan');
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/ai/daily-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ tasks: activeTasks })
      });
      const data = await res.json();
      setPlan(data);
    } catch (err) {
      alert('AI plan generation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <div className="ai-panel-title">
          <span className="ai-glow">◈</span>
          <h3>AI Assistant</h3>
        </div>
        <button onClick={onClose} className="panel-close">✕</button>
      </div>

      <div className="ai-panel-body">
        <p className="ai-panel-desc">
          Let AI organize your day. It analyzes your tasks and creates an optimal schedule.
        </p>

        <button className="btn-ai-large" onClick={generatePlan} disabled={loading}>
          {loading ? '◈ Planning your day...' : '◈ Generate Daily Plan'}
        </button>

        {plan && (
          <div className="plan-result">
            {plan.focusTask && (
              <div className="focus-task">
                <span className="focus-label">⚡ Focus Task</span>
                <p>{plan.focusTask}</p>
              </div>
            )}

            {plan.motivationalMessage && (
              <div className="motivation-card">
                <p>"{plan.motivationalMessage}"</p>
              </div>
            )}

            {plan.morningTasks?.length > 0 && (
              <div className="time-block">
                <h4>🌅 Morning</h4>
                <ul>{plan.morningTasks.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </div>
            )}
            {plan.afternoonTasks?.length > 0 && (
              <div className="time-block">
                <h4>☀️ Afternoon</h4>
                <ul>{plan.afternoonTasks.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </div>
            )}
            {plan.eveningTasks?.length > 0 && (
              <div className="time-block">
                <h4>🌙 Evening</h4>
                <ul>{plan.eveningTasks.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
