import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import { CheckCircle, Clock, FolderKanban, LogOut, Plus, Users } from 'lucide-react';
import './styles.css';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Member' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/signup';
      const { data } = await api.post(endpoint, form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>Team Task Manager</h1>
        <p>Full-stack project management app with role-based access.</p>
        {mode === 'signup' && (
          <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        )}
        <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {mode === 'signup' && (
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option>Admin</option>
            <option>Member</option>
          </select>
        )}
        {error && <div className="error">{error}</div>}
        <button>{mode === 'login' ? 'Login' : 'Create Account'}</button>
        <span className="link" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'New user? Create account' : 'Already have an account? Login'}
        </span>
      </form>
    </div>
  );
}

function SummaryCard({ title, value, icon }) {
  return (
    <div className="summary-card">
      <div>{icon}</div>
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Dashboard({ user, onLogout }) {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({});
  const [message, setMessage] = useState('');
  const [projectForm, setProjectForm] = useState({ name: '', description: '', members: [] });
  const [taskForm, setTaskForm] = useState({ title: '', description: '', project: '', assignedTo: '', dueDate: '' });

  const members = useMemo(() => users.filter((u) => u.role === 'Member'), [users]);

  const loadData = async () => {
    const [usersRes, projectsRes, tasksRes, summaryRes] = await Promise.all([
      api.get('/auth/users'),
      api.get('/projects'),
      api.get('/tasks'),
      api.get('/tasks/dashboard/summary')
    ]);
    setUsers(usersRes.data);
    setProjects(projectsRes.data);
    setTasks(tasksRes.data);
    setSummary(summaryRes.data);
  };

  useEffect(() => { loadData().catch(() => setMessage('Failed to load data')); }, []);

  const createProject = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/projects', projectForm);
      setProjectForm({ name: '', description: '', members: [] });
      await loadData();
      setMessage('Project created successfully');
    } catch (err) { setMessage(err.response?.data?.message || 'Project creation failed'); }
  };

  const createTask = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/tasks', taskForm);
      setTaskForm({ title: '', description: '', project: '', assignedTo: '', dueDate: '' });
      await loadData();
      setMessage('Task created successfully');
    } catch (err) { setMessage(err.response?.data?.message || 'Task creation failed'); }
  };

  const updateStatus = async (taskId, status) => {
    await api.put(`/tasks/${taskId}/status`, { status });
    await loadData();
  };

  const logout = () => {
    localStorage.clear();
    onLogout();
  };

  return (
    <div className="app">
      <header>
        <div>
          <h1>Team Task Manager</h1>
          <p>Logged in as <b>{user.name}</b> ({user.role})</p>
        </div>
        <button className="secondary" onClick={logout}><LogOut size={16} /> Logout</button>
      </header>

      {message && <div className="message">{message}</div>}

      <section className="summary-grid">
        <SummaryCard title="Total Tasks" value={summary.totalTasks || 0} icon={<FolderKanban />} />
        <SummaryCard title="Pending" value={summary.pendingTasks || 0} icon={<Clock />} />
        <SummaryCard title="In Progress" value={summary.inProgressTasks || 0} icon={<Users />} />
        <SummaryCard title="Completed" value={summary.completedTasks || 0} icon={<CheckCircle />} />
        <SummaryCard title="Overdue" value={summary.overdueTasks || 0} icon={<Clock />} />
      </section>

      {user.role === 'Admin' && (
        <section className="forms-grid">
          <form className="panel" onSubmit={createProject}>
            <h2><Plus size={18} /> Create Project</h2>
            <input placeholder="Project name" value={projectForm.name} onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })} />
            <textarea placeholder="Description" value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} />
            <select multiple value={projectForm.members} onChange={(e) => setProjectForm({ ...projectForm, members: Array.from(e.target.selectedOptions, o => o.value) })}>
              {members.map((m) => <option key={m._id} value={m._id}>{m.name} - {m.email}</option>)}
            </select>
            <small>Hold Ctrl key to select multiple members.</small>
            <button>Create Project</button>
          </form>

          <form className="panel" onSubmit={createTask}>
            <h2><Plus size={18} /> Create Task</h2>
            <input placeholder="Task title" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
            <textarea placeholder="Description" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
            <select value={taskForm.project} onChange={(e) => setTaskForm({ ...taskForm, project: e.target.value })}>
              <option value="">Select project</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
            <select value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}>
              <option value="">Assign to member</option>
              {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
            </select>
            <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
            <button>Create Task</button>
          </form>
        </section>
      )}

      <section className="content-grid">
        <div className="panel">
          <h2>Projects</h2>
          {projects.length === 0 && <p>No projects found.</p>}
          {projects.map((project) => (
            <div className="list-card" key={project._id}>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <small>Members: {project.members?.map((m) => m.name).join(', ') || 'No members'}</small>
            </div>
          ))}
        </div>

        <div className="panel">
          <h2>Tasks</h2>
          {tasks.length === 0 && <p>No tasks found.</p>}
          {tasks.map((task) => (
            <div className="list-card" key={task._id}>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <small>Project: {task.project?.name} | Assigned: {task.assignedTo?.name} | Due: {new Date(task.dueDate).toLocaleDateString()}</small>
              <div className="task-row">
                <span className={`badge ${task.status.replaceAll(' ', '').toLowerCase()}`}>{task.status}</span>
                <select value={task.status} onChange={(e) => updateStatus(task._id, e.target.value)}>
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  return user ? <Dashboard user={user} onLogout={() => setUser(null)} /> : <AuthPage onLogin={setUser} />;
}

createRoot(document.getElementById('root')).render(<App />);
