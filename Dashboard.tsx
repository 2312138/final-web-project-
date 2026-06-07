import React, { useEffect, useState } from 'react';
import { Task } from '../types/task';
import { fetchTasks, deleteTask } from '../hooks/api';
import TaskCard from '../components/TaskCard';
import CreateTaskForm from '../components/CreateTaskForm';
import EmptyState from '../components/EmptyState';
import RecentlyAdded from '../components/RecentlyAdded';

const Dashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [refreshRecent, setRefreshRecent] = useState(0);

  // Load tasks on mount
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setFetchError('');
      try {
        const data = await fetchTasks();
        setTasks(data);
      } catch {
        setFetchError('Could not connect to server. Please make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleTaskCreated = (newTask: Task) => {
    setTasks((prev) => [newTask, ...prev]);
    setRefreshRecent((n) => n + 1);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      setRefreshRecent((n) => n + 1);
    } catch (err: any) {
      alert(err.message || 'Failed to delete task.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="page">
      <div className="page-heading">
        <h2 className="page-title">Dashboard</h2>
        <p className="page-subtitle">Manage and track your tasks</p>
      </div>

      {/* Global error (backend offline) */}
      {fetchError && (
        <div className="error-banner">
          <span>⚠️ {fetchError}</span>
        </div>
      )}

      <div className="content-grid">

        {/* LEFT — Task List */}
        <section className="card task-list-card">
          <div className="card-header">
            <h3 className="card-title">My Tasks</h3>
            <span className="task-count">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span>
          </div>

          {loading && (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading tasks...</p>
            </div>
          )}

          {!loading && !fetchError && tasks.length === 0 && (
            <EmptyState
              message="No tasks found."
              subMessage="Create your first task using the form on the right."
            />
          )}

          {!loading && tasks.length > 0 && (
            <ul className="task-list">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onDelete={handleDelete}
                  isDeleting={deletingId === task._id}
                />
              ))}
            </ul>
          )}
        </section>

        {/* RIGHT — Create Form + Recently Added */}
        <div className="right-panel">
          <CreateTaskForm onTaskCreated={handleTaskCreated} />
          <RecentlyAdded refreshTrigger={refreshRecent} />
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
