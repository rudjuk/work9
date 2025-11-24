import { useEffect, useState } from 'react';
import { TaskService } from '../modules/tasks/task.service';
import { TaskInterface, Status, Priority } from '../modules/tasks/task.types';
import './TasksList.css';

function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Не вказано';
  try {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}.${month}.${year}`;
  } catch {
    return 'Некоректна дата';
  }
}

function getStatusLabel(status: Status): string {
  const labels: Record<Status, string> = {
    'todo': 'To Do',
    'in-progress': 'In Progress',
    'done': 'Done',
  };
  return labels[status] || status;
}

function getPriorityLabel(priority: Priority): string {
  const labels: Record<Priority, string> = {
    'low': 'Низький',
    'normal': 'Нормальний',
    'high': 'Високий',
  };
  return labels[priority] || priority;
}

export function TasksList() {
  const [tasks, setTasks] = useState<TaskInterface[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const taskService = new TaskService();

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const tasksData = await taskService.getTasks();
      setTasks(tasksData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Невідома помилка завантаження завдань'
      );
      console.error('Помилка завантаження завдань:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ви впевнені, що хочете видалити це завдання?')) {
      return;
    }

    try {
      await taskService.deleteTask(id);
      await loadTasks();
    } catch (err) {
      alert(
        `Помилка видалення: ${
          err instanceof Error ? err.message : 'Невідома помилка'
        }`
      );
      console.error('Помилка видалення завдання:', err);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  if (loading) {
    return (
      <div className="tasks-section">
        <h2>Список завдань</h2>
        <div className="loading">Завантаження...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tasks-section">
        <h2>Список завдань</h2>
        <div className="error">
          Помилка завантаження завдань: {error}
          <br />
          <br />
          Переконайтеся, що json-server запущений на порту 3000.
          <br />
          Запустіть: <code>npm run server</code>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="tasks-section">
        <h2>Список завдань</h2>
        <div className="empty">Немає завдань. Створіть перше завдання!</div>
      </div>
    );
  }

  return (
    <div className="tasks-section">
      <h2>Список завдань</h2>
      <div className="tasks-list">
        {tasks.map((task) => (
          <div key={task.id} className="task-item">
            <div className="task-header">
              <h3>{task.title}</h3>
              {task.id && (
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(task.id!)}
                >
                  Видалити
                </button>
              )}
            </div>
            {task.description && (
              <p className="task-description">{task.description}</p>
            )}
            <div className="task-meta">
              <div className="task-info">
                <span className="task-label">Тип:</span>
                <span className="task-value">{task.typeTask || 'Task'}</span>
              </div>
              <div className="task-info">
                <span className="task-label">Статус:</span>
                <span className="task-value">
                  {getStatusLabel(task.status || 'todo')}
                </span>
              </div>
              <div className="task-info">
                <span className="task-label">Пріоритет:</span>
                <span className="task-value">
                  {getPriorityLabel(task.priority || 'normal')}
                </span>
              </div>
              <div className="task-info">
                <span className="task-label">Створено:</span>
                <span className="task-value">
                  {formatDate(task.createdAt)}
                </span>
              </div>
              <div className="task-info">
                <span className="task-label">Дедлайн:</span>
                <span className="task-value">{formatDate(task.deadline)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

