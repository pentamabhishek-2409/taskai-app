import { useState, useEffect, useCallback } from 'react';
import { useAuth, API, getToken } from '../hooks/useAuth';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import AIPanel from '../components/AIPanel';

const FILTERS = ['all', 'todo', 'in-progress', 'completed'];
const PRIORITIES = ['all', 'urgent', 'high', 'medium', 'low'];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({});
  const [filter, setFilter] = useState('all');
  const [priority, setPriority] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [showAI, setShowAI] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      if (priority !== 'all') params.append('priority', priority);
      if (search) params.append('search', search);

      const res = await fetch(`${API}/api/tasks?${params}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filter, priority, search]);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API}/api/tasks/meta/stats`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchTasks(); fetchStats(); }, [fetchTasks]);

  const handleSave = async (taskData) => {
    const method = editTask ? 'PUT' : 'POST';
    const url = editTask ? `${API}/api/tasks/${editTask._id}` : `${API}/api/tasks`;
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify(taskData)
    });
    setShowModal(false);
    setEditTask(null);
    fetchTasks();
    fetchStats();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    await fetch(`${API}/api/tasks/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    fetchTasks();
    fetchStats();
  };

  const handleStatusChange = async (id, status) => {
    await fetch(`${API}/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ status })
    });
    fetchTasks();
    fetchStats();
  };

  const openEdit = (task) => { setEditTask(task); setShowModal(true); };

  const completionRate = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-icon">✦</span>
          <span className="logo-text">TaskAI</span>
        </div>
        <nav className="sidebar-nav">
          <button className="nav-item active">
            <span className="nav-icon">⊞</span> Dashboard
          </button>
          <button className="nav-item" onClick={() => setShowAI(!showAI)}>
            <span className="nav-icon">◈</span> AI Assistant
            <span className="nav-badge">AI</span>
          </button>
        </nav>
        <div className="sidebar-user">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="user-info">
            <p className="user-name">{user?.name}</p>
            <p className="user-email">{user?.email}</p>
          </div>
          <button className="logout-btn" onClick={logout} title="Logout">↪</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="page-header">
          <div>
            <h1 className="page-title">My Workspace</h1>
            <p className="page-subtitle">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <button className="btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>
            + New Task
          </button>
        </header>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <p className="stat-label">Total Tasks</p>
            <p className="stat-value">{stats.total || 0}</p>
          </div>
          <div className="stat-card stat-progress">
            <p className="stat-label">In Progress</p>
            <p className="stat-value">{stats.inProgress || 0}</p>
          </div>
          <div className="stat-card stat-done">
            <p className="stat-label">Completed</p>
            <p className="stat-value">{stats.completed || 0}</p>
          </div>
          <div className="stat-card stat-urgent">
            <p className="stat-label">Urgent</p>
            <p className="stat-value">{stats.urgent || 0}</p>
          </div>
          <div className="stat-card stat-rate">
            <p className="stat-label">Completion Rate</p>
            <p className="stat-value">{completionRate}%</p>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${completionRate}%` }} />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <div className="search-box">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-tabs">
            {FILTERS.map(f => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.replace('-', ' ')}
              </button>
            ))}
          </div>
          <select
            className="priority-select"
            value={priority}
            onChange={e => setPriority(e.target.value)}
          >
            {PRIORITIES.map(p => <option key={p} value={p}>{p === 'all' ? 'All Priorities' : p}</option>)}
          </select>
        </div>

        {/* Task List */}
        <div className="tasks-section">
          {loading ? (
            <div className="empty-state"><div className="spinner" /></div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <p className="empty-icon">✦</p>
              <p className="empty-text">No tasks found</p>
              <button className="btn-primary" onClick={() => setShowModal(true)}>Create your first task</button>
            </div>
          ) : (
            <div className="tasks-grid">
              {tasks.map(task => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* AI Panel */}
      {showAI && <AIPanel tasks={tasks} onClose={() => setShowAI(false)} />}

      {/* Task Modal */}
      {showModal && (
        <TaskModal
          task={editTask}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditTask(null); }}
        />
      )}
    </div>
  );
}
