import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { Navigate } from 'react-router-dom';

const Admin = () => {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, tasksRes] = await Promise.all([
          client.get('/admin/users'),
          client.get('/admin/tasks'),
        ]);
        setUsers(usersRes.data.data.users);
        setAllTasks(tasksRes.data.data.tasks);
      } catch (err) {
        window.showToast?.(err.response?.data?.message || 'Failed to load admin data', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete user "${name}" and all their tasks?`)) return;
    try {
      await client.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setAllTasks((prev) => prev.filter((t) => t.owner?._id !== id));
      window.showToast?.(`User "${name}" deleted successfully`, 'success');
    } catch (err) {
      window.showToast?.(err.response?.data?.message || 'Failed to delete user', 'error');
    }
  };

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading admin panel...</p>
      </div>
    );
  }

  return (
    <div className="admin-page" id="admin-page">
      <div className="dashboard-header">
        <div className="dashboard-welcome">
          <h1>Admin Panel 🛡️</h1>
          <p>Manage users and view all tasks across the platform</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{users.length}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{allTasks.length}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card stat-todo">
          <div className="stat-value">{users.filter((u) => u.role === 'admin').length}</div>
          <div className="stat-label">Admins</div>
        </div>
        <div className="stat-card stat-done">
          <div className="stat-value">{allTasks.filter((t) => t.status === 'done').length}</div>
          <div className="stat-label">Completed Tasks</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
          id="tab-users"
        >
          Users ({users.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
          id="tab-tasks"
        >
          All Tasks ({allTasks.length})
        </button>
      </div>

      {/* Users Table */}
      {activeTab === 'users' && (
        <div className="admin-table-wrapper">
          <table className="admin-table" id="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">{u.name.charAt(0).toUpperCase()}</span>
                      {u.name}
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`role-badge role-${u.role}`}>{u.role}</span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm btn-danger"
                      onClick={() => handleDeleteUser(u._id, u.name)}
                      id={`delete-user-${u._id}`}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* All Tasks Table */}
      {activeTab === 'tasks' && (
        <div className="admin-table-wrapper">
          <table className="admin-table" id="all-tasks-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {allTasks.map((t) => (
                <tr key={t._id}>
                  <td className="task-title-cell">{t.title}</td>
                  <td>{t.owner?.name || 'Unknown'}</td>
                  <td>
                    <span className={`task-status-badge status-${t.status}`}>
                      {t.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <span className={`priority-badge priority-${t.priority}`}>
                      {t.priority}
                    </span>
                  </td>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Admin;
