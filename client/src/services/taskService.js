import api from './api.js';

/**
 * Retrieve tasks from the backend with optional filter parameters.
 */
export async function getTasks(params = {}) {
  const response = await api.get('/getTasks', { params });

  if (!Array.isArray(response.data)) {
    throw new Error('Unexpected response received.');
  }

  return response.data;
}

/**
 * Retrieve live dashboard statistics calculated from MongoDB.
 */
export async function getTaskStats(todayDate) {
  const params = todayDate ? { today: todayDate } : {};
  const response = await api.get('/tasks/stats', { params });
  return response.data;
}

/**
 * Create a new task via POST /addTasks.
 */
export async function addTask({ id, taskName, description = '', priority = 'medium', dueDate = null }) {
  const trimmedName = typeof taskName === 'string' ? taskName.trim() : '';
  if (!trimmedName) {
    throw new Error('Task title cannot be empty.');
  }

  const payload = {
    taskName: trimmedName,
    description: typeof description === 'string' ? description.trim() : '',
    priority,
    dueDate: dueDate || null,
  };

  if (Number.isFinite(Number(id))) {
    payload.id = Math.floor(Number(id));
  }

  const response = await api.post('/addTasks', payload);
  return response.data;
}

/**
 * Update task details or completion status via PATCH /tasks/:id.
 */
export async function updateTask(mongoId, updates) {
  if (!mongoId || typeof mongoId !== 'string') {
    throw new Error('Invalid task identifier.');
  }

  const response = await api.patch(`/tasks/${encodeURIComponent(mongoId)}`, updates);
  return response.data;
}

/**
 * Toggle task completion status via PATCH /tasks/:id/toggle.
 */
export async function toggleTaskCompletion(mongoId) {
  if (!mongoId || typeof mongoId !== 'string') {
    throw new Error('Invalid task identifier.');
  }

  const response = await api.patch(`/tasks/${encodeURIComponent(mongoId)}/toggle`);
  return response.data;
}

/**
 * Delete a task via DELETE /deleteTasks/:id.
 */
export async function deleteTask(mongoId) {
  if (!mongoId || typeof mongoId !== 'string') {
    throw new Error('Invalid task identifier.');
  }

  const response = await api.delete(`/deleteTasks/${encodeURIComponent(mongoId)}`);
  return response.data;
}

/**
 * Generate the next numeric ID based on existing tasks.
 */
export function generateNextTaskId(tasks = []) {
  const maxId = tasks.reduce((max, task) => {
    const num = Number(task?.id);
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);

  return Math.floor(maxId) + 1;
}
