import api from './api.js';

/**
 * Fetch all tasks from MongoDB via GET /getTasks.
 */
export async function getTasks() {
  const response = await api.get('/getTasks');

  if (!Array.isArray(response.data)) {
    throw new Error('Unexpected API response: expected a list of tasks.');
  }

  return response.data;
}

/**
 * Create a new task via POST /addTasks.
 * Backend schema requires numeric `id` and string `taskName`.
 */
export async function addTask({ id, taskName }) {
  const numericId = Number(id);
  const trimmedName = typeof taskName === 'string' ? taskName.trim() : '';

  if (!Number.isFinite(numericId)) {
    throw new Error('A valid numeric task id is required.');
  }

  if (!trimmedName) {
    throw new Error('Task name cannot be empty.');
  }

  const response = await api.post('/addTasks', {
    id: numericId,
    taskName: trimmedName,
  });

  return response.data;
}

/**
 * Delete a task via DELETE /deleteTasks/:id using its MongoDB `_id`.
 */
export async function deleteTask(mongoId) {
  if (!mongoId || typeof mongoId !== 'string') {
    throw new Error('A valid MongoDB _id is required to delete a task.');
  }

  const response = await api.delete(
    `/deleteTasks/${encodeURIComponent(mongoId)}`
  );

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
