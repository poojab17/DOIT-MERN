import { useCallback, useEffect, useState } from 'react';
import { normalizeApiError } from '../services/api.js';
import {
  addTask,
  deleteTask,
  generateNextTaskId,
  getTasks,
} from '../services/taskService.js';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(normalizeApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = useCallback(
    async (taskName) => {
      setIsAdding(true);
      try {
        const nextId = generateNextTaskId(tasks);
        await addTask({ id: nextId, taskName });
        const refreshed = await getTasks();
        setTasks(refreshed);
        setError(null);
        return { ok: true, id: nextId };
      } catch (err) {
        const normalized = normalizeApiError(err);
        return { ok: false, error: normalized };
      } finally {
        setIsAdding(false);
      }
    },
    [tasks]
  );

  const removeTask = useCallback(async (mongoId) => {
    setDeletingId(mongoId);
    try {
      await deleteTask(mongoId);
      const refreshed = await getTasks();
      setTasks(refreshed);
      setError(null);
      return { ok: true };
    } catch (err) {
      const normalized = normalizeApiError(err);
      return { ok: false, error: normalized };
    } finally {
      setDeletingId(null);
    }
  }, []);

  return {
    tasks,
    loading,
    error,
    isAdding,
    deletingId,
    nextTaskId: generateNextTaskId(tasks),
    fetchTasks,
    createTask,
    removeTask,
  };
}
