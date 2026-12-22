import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeApiError } from '../services/api.js';
import {
  addTask,
  deleteTask,
  generateNextTaskId,
  getTasks,
  getTaskStats,
  toggleTaskCompletion,
  updateTask,
} from '../services/taskService.js';

function formatLocalDateParam(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    productivityRate: 0,
    dueToday: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const savingLockRef = useRef(false);
  const togglingLockRef = useRef(new Set());
  const deletingLockRef = useRef(null);

  const syncFromServer = useCallback(async () => {
    const todayParam = formatLocalDateParam();
    const [taskList, statsData] = await Promise.all([
      getTasks(),
      getTaskStats(todayParam),
    ]);
    setTasks(taskList);
    setStats(statsData);
    return { tasks: taskList, stats: statsData };
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await syncFromServer();
      return { ok: true };
    } catch (err) {
      const normalized = normalizeApiError(err);
      setError(normalized);
      return { ok: false, error: normalized };
    } finally {
      setLoading(false);
    }
  }, [syncFromServer]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = useCallback(
    async (taskPayload) => {
      if (savingLockRef.current) {
        return { ok: false, ignored: true };
      }

      savingLockRef.current = true;
      setIsSaving(true);

      try {
        const nextId = generateNextTaskId(tasks);
        const created = await addTask({ ...taskPayload, id: nextId });
        await syncFromServer();
        setError(null);
        return { ok: true, task: created };
      } catch (err) {
        return { ok: false, error: normalizeApiError(err) };
      } finally {
        savingLockRef.current = false;
        setIsSaving(false);
      }
    },
    [tasks, syncFromServer]
  );

  const editTask = useCallback(
    async (mongoId, updates) => {
      if (savingLockRef.current) {
        return { ok: false, ignored: true };
      }

      savingLockRef.current = true;
      setIsSaving(true);

      try {
        const updated = await updateTask(mongoId, updates);
        await syncFromServer();
        setError(null);
        return { ok: true, task: updated };
      } catch (err) {
        return { ok: false, error: normalizeApiError(err) };
      } finally {
        savingLockRef.current = false;
        setIsSaving(false);
      }
    },
    [syncFromServer]
  );

  const toggleTask = useCallback(
    async (mongoId) => {
      if (!mongoId || togglingLockRef.current.has(mongoId)) {
        return { ok: false, ignored: true };
      }

      togglingLockRef.current.add(mongoId);
      setTogglingId(mongoId);

      try {
        const updated = await toggleTaskCompletion(mongoId);
        await syncFromServer();
        setError(null);
        return { ok: true, task: updated };
      } catch (err) {
        return { ok: false, error: normalizeApiError(err) };
      } finally {
        togglingLockRef.current.delete(mongoId);
        setTogglingId(null);
      }
    },
    [syncFromServer]
  );

  const removeTask = useCallback(
    async (mongoId) => {
      if (!mongoId || deletingLockRef.current === mongoId) {
        return { ok: false, ignored: true };
      }

      deletingLockRef.current = mongoId;
      setDeletingId(mongoId);

      try {
        await deleteTask(mongoId);
        await syncFromServer();
        setError(null);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: normalizeApiError(err) };
      } finally {
        deletingLockRef.current = null;
        setDeletingId(null);
      }
    },
    [syncFromServer]
  );

  return {
    tasks,
    stats,
    loading,
    error,
    isSaving,
    togglingId,
    deletingId,
    fetchTasks,
    createTask,
    editTask,
    toggleTask,
    removeTask,
  };
}
