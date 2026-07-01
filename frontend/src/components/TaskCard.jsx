const priorityColors = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#ef4444',
};

const statusLabels = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

const TaskCard = ({ task, onEdit, onDelete }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div className={`task-card ${task.status === 'done' ? 'task-done' : ''}`} id={`task-${task._id}`}>
      <div className="task-card-header">
        <span
          className="task-priority-dot"
          style={{ background: priorityColors[task.priority] }}
          title={task.priority}
        ></span>
        <span className={`task-status-badge status-${task.status}`}>
          {statusLabels[task.status]}
        </span>
      </div>

      <h3 className="task-title">{task.title}</h3>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-meta">
        {task.dueDate && (
          <span className={`task-due ${isOverdue ? 'overdue' : ''}`}>
            📅 {formatDate(task.dueDate)}
            {isOverdue && ' (Overdue)'}
          </span>
        )}
        <span className="task-created">
          Created {formatDate(task.createdAt)}
        </span>
      </div>

      <div className="task-actions">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onEdit(task)}
          id={`edit-task-${task._id}`}
        >
          ✏️ Edit
        </button>
        <button
          className="btn btn-ghost btn-sm btn-danger"
          onClick={() => onDelete(task._id)}
          id={`delete-task-${task._id}`}
        >
          🗑️ Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
