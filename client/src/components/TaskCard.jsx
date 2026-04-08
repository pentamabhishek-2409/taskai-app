const PRIORITY_COLORS = {
  urgent: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e'
};

const STATUS_LABELS = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'completed': 'Completed'
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <div className={`task-card ${task.status === 'completed' ? 'task-completed' : ''} ${isOverdue ? 'task-overdue' : ''}`}>
      <div className="task-header">
        <span className="priority-dot" style={{ background: PRIORITY_COLORS[task.priority] }} />
        <span className="priority-label" style={{ color: PRIORITY_COLORS[task.priority] }}>
          {task.priority}
        </span>
        <div className="task-actions">
          <button className="task-action-btn" onClick={() => onEdit(task)} title="Edit">✎</button>
          <button className="task-action-btn delete" onClick={() => onDelete(task._id)} title="Delete">✕</button>
        </div>
      </div>

      <h3 className="task-title">{task.title}</h3>
      {task.description && <p className="task-description">{task.description}</p>}

      {task.aiSuggestion && (
        <div className="ai-tip">
          <span className="ai-badge">◈ AI</span>
          <span>{task.aiSuggestion}</span>
        </div>
      )}

      {task.tags?.length > 0 && (
        <div className="task-tags">
          {task.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
        </div>
      )}

      <div className="task-footer">
        {task.dueDate && (
          <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>
            ◷ {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
        <select
          className={`status-select status-${task.status}`}
          value={task.status}
          onChange={e => onStatusChange(task._id, e.target.value)}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    </div>
  );
}
