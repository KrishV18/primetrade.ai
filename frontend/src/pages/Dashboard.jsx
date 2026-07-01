import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', sort: '-createdAt' });
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });

  const fetchTasks = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.sort) params.sort = filters.sort;

      const res = await client.get('/tasks', { params });
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch (err) {
      window.showToast?.(err.response?.data?.message || 'Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = async (data) => {
    try {
      await client.post('/tasks', data);
      window.showToast?.('Task created successfully!', 'success');
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Failed to create task';
      window.showToast?.(msg, 'error');
    }
  };

  const handleUpdateTask = async (data) => {
    try {
      await client.put(`/tasks/${editingTask._id}`, data);
      window.showToast?.('Task updated successfully!', 'success');
      setEditingTask(null);
      fetchTasks(pagination.currentPage);
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Failed to update task';
      window.showToast?.(msg, 'error');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await client.delete(`/tasks/${id}`);
      window.showToast?.('Task deleted successfully!', 'success');
      fetchTasks(pagination.currentPage);
    } catch (err) {
      window.showToast?.(err.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const stats = {
    total: pagination.totalItems,
    todo: tasks.filter((t) => t.status === 'todo').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  return (
    <div className="dashboard" id="dashboard">
      {/* Welcome Section */}
      <div className="dashboard-header">
        <div className="dashboard-welcome">
          <h1>Welcome back, <span className="highlight">{user?.name}</span> 👋</h1>
          <p>Here's an overview of your tasks</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
          id="btn-new-task"
        >
          + New Task
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card stat-todo">
          <div className="stat-value">{stats.todo}</div>
          <div className="stat-label">To Do</div>
        </div>
        <div className="stat-card stat-progress">
          <div className="stat-value">{stats.inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card stat-done">
          <div className="stat-value">{stats.done}</div>
          <div className="stat-label">Done</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar" id="filters-bar">
        <select name="status" value={filters.status} onChange={handleFilterChange} id="filter-status">
          <option value="">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select name="priority" value={filters.priority} onChange={handleFilterChange} id="filter-priority">
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select name="sort" value={filters.sort} onChange={handleFilterChange} id="filter-sort">
          <option value="-createdAt">Newest First</option>
          <option value="createdAt">Oldest First</option>
          <option value="-priority">Priority (High→Low)</option>
          <option value="dueDate">Due Date (Earliest)</option>
          <option value="-dueDate">Due Date (Latest)</option>
        </select>
      </div>

      {/* Task Grid */}
      {loading ? (
        <div className="loading-screen">
          <div className="spinner"></div>
          <p>Loading tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state" id="empty-state">
          <div className="empty-icon">📋</div>
          <h2>No tasks yet</h2>
          <p>Create your first task to get started!</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            + Create Task
          </button>
        </div>
      ) : (
        <>
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={setEditingTask}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination" id="pagination">
              <button
                className="btn btn-outline btn-sm"
                disabled={pagination.currentPage === 1}
                onClick={() => fetchTasks(pagination.currentPage - 1)}
              >
                ← Previous
              </button>
              <span className="pagination-info">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <button
                className="btn btn-outline btn-sm"
                disabled={pagination.currentPage === pagination.totalPages}
                onClick={() => fetchTasks(pagination.currentPage + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          onSubmit={handleCreateTask}
          onCancel={() => setShowForm(false)}
        />
      )}
      {editingTask && (
        <TaskForm
          task={editingTask}
          onSubmit={handleUpdateTask}
          onCancel={() => setEditingTask(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
