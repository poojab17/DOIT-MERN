const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/tasks.js');

const myRouter = express.Router();

const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);

function normalizeTask(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    _id: obj._id,
    id: obj.id,
    taskName: obj.taskName || '',
    description: typeof obj.description === 'string' ? obj.description : '',
    isCompleted: Boolean(obj.isCompleted),
    priority: VALID_PRIORITIES.has(obj.priority) ? obj.priority : 'medium',
    dueDate: obj.dueDate || null,
    createdAt: obj.createdAt || null,
    updatedAt: obj.updatedAt || null,
    __v: obj.__v,
  };
}

function parseDueDate(value) {
  if (value === undefined) return { provided: false, value: null };
  if (value === null || value === '') return { provided: true, value: null };

  // Support YYYY-MM-DD cleanly at local noon-UTC to avoid off-by-one timezone shifts
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const parsed = new Date(`${value.trim()}T12:00:00.000Z`);
    if (Number.isNaN(parsed.getTime())) {
      return { provided: true, error: 'Invalid due date.' };
    }
    return { provided: true, value: parsed };
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return { provided: true, error: 'Invalid due date.' };
  }
  return { provided: true, value: parsed };
}

function getDayBounds(dateInput) {
  let year;
  let month;
  let day;

  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const parts = dateInput.split('-').map(Number);
    year = parts[0];
    month = parts[1] - 1;
    day = parts[2];
  } else {
    const now = new Date();
    year = now.getFullYear();
    month = now.getMonth();
    day = now.getDate();
  }

  const start = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
  return { start, end };
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Compute the next numeric id for backward compatibility with existing schema
async function getNextNumericId() {
  const latest = await Task.findOne().sort({ id: -1 }).select('id').lean();
  const currentMax = latest && Number.isFinite(Number(latest.id)) ? Number(latest.id) : 0;
  return Math.floor(currentMax) + 1;
}

// GET /getTasks — Retrieve all tasks (with optional status, priority, search, due filters)
myRouter.get('/getTasks', async (req, res) => {
  try {
    const { status, priority, search, due } = req.query;
    const filter = {};

    if (status === 'completed') {
      filter.isCompleted = true;
    } else if (status === 'pending') {
      // Treat legacy records missing isCompleted as pending
      filter.$or = [{ isCompleted: false }, { isCompleted: { $exists: false } }];
    }

    if (priority && VALID_PRIORITIES.has(String(priority).toLowerCase())) {
      const normalizedPriority = String(priority).toLowerCase();
      if (normalizedPriority === 'medium') {
        filter.$and = filter.$and || [];
        filter.$and.push({
          $or: [{ priority: 'medium' }, { priority: { $exists: false } }],
        });
      } else {
        filter.priority = normalizedPriority;
      }
    }

    if (typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ taskName: regex }, { description: regex }],
      });
    }

    if (due === 'today') {
      const { start, end } = getDayBounds();
      filter.dueDate = { $gte: start, $lte: end };
    } else if (typeof due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(due)) {
      const { start, end } = getDayBounds(due);
      filter.dueDate = { $gte: start, $lte: end };
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1, id: -1 });
    return res.status(200).json(tasks.map(normalizeTask));
  } catch (error) {
    console.error('GET /getTasks error:', error);
    return res.status(500).json({ error: 'Failed to retrieve tasks.' });
  }
});

// GET /tasks/stats — Retrieve live dashboard statistics from MongoDB
myRouter.get('/tasks/stats', async (req, res) => {
  try {
    const tasks = await Task.find().select('isCompleted dueDate').lean();
    const total = tasks.length;
    const completed = tasks.filter((task) => task.isCompleted === true).length;
    const pending = total - completed;
    const productivityRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const { start, end } = getDayBounds(req.query.today);
    const dueToday = tasks.filter((task) => {
      if (!task.dueDate) return false;
      const d = new Date(task.dueDate);
      return d >= start && d <= end;
    }).length;

    return res.status(200).json({
      total,
      completed,
      pending,
      productivityRate,
      dueToday,
    });
  } catch (error) {
    console.error('GET /tasks/stats error:', error);
    return res.status(500).json({ error: 'Failed to calculate statistics.' });
  }
});

// POST /addTasks — Create a new task
myRouter.post('/addTasks', async (req, res) => {
  try {
    const { id, taskName, description, priority, dueDate, isCompleted } = req.body || {};

    const trimmedName = typeof taskName === 'string' ? taskName.trim() : '';
    if (!trimmedName) {
      return res.status(400).json({ error: 'Task title is required.' });
    }
    if (trimmedName.length > 200) {
      return res.status(400).json({ error: 'Task title must be 200 characters or fewer.' });
    }

    const trimmedDescription = typeof description === 'string' ? description.trim() : '';
    if (trimmedDescription.length > 1000) {
      return res.status(400).json({ error: 'Description must be 1000 characters or fewer.' });
    }

    const normalizedPriority =
      typeof priority === 'string' && VALID_PRIORITIES.has(priority.toLowerCase())
        ? priority.toLowerCase()
        : 'medium';

    const parsedDate = parseDueDate(dueDate);
    if (parsedDate.error) {
      return res.status(400).json({ error: parsedDate.error });
    }

    const numericId =
      id !== undefined && Number.isFinite(Number(id))
        ? Math.floor(Number(id))
        : await getNextNumericId();

    const created = await Task.create({
      id: numericId,
      taskName: trimmedName,
      description: trimmedDescription,
      priority: normalizedPriority,
      dueDate: parsedDate.value,
      isCompleted: Boolean(isCompleted),
    });

    return res.status(201).json(normalizeTask(created));
  } catch (error) {
    console.error('POST /addTasks error:', error);
    return res.status(500).json({ error: 'Failed to create task.' });
  }
});

// PATCH /tasks/:id — Update task details or completion status
myRouter.patch('/tasks/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid task identifier.' });
  }

  try {
    const updates = {};
    const body = req.body || {};

    if (body.taskName !== undefined) {
      const trimmedName = typeof body.taskName === 'string' ? body.taskName.trim() : '';
      if (!trimmedName) {
        return res.status(400).json({ error: 'Task title cannot be empty.' });
      }
      if (trimmedName.length > 200) {
        return res.status(400).json({ error: 'Task title must be 200 characters or fewer.' });
      }
      updates.taskName = trimmedName;
    }

    if (body.description !== undefined) {
      const trimmedDescription =
        typeof body.description === 'string' ? body.description.trim() : '';
      if (trimmedDescription.length > 1000) {
        return res.status(400).json({ error: 'Description must be 1000 characters or fewer.' });
      }
      updates.description = trimmedDescription;
    }

    if (body.priority !== undefined) {
      const normalizedPriority = String(body.priority).toLowerCase();
      if (!VALID_PRIORITIES.has(normalizedPriority)) {
        return res.status(400).json({ error: 'Priority must be low, medium, or high.' });
      }
      updates.priority = normalizedPriority;
    }

    if (body.isCompleted !== undefined) {
      if (typeof body.isCompleted !== 'boolean') {
        return res.status(400).json({ error: 'isCompleted must be a boolean.' });
      }
      updates.isCompleted = body.isCompleted;
    }

    if (body.dueDate !== undefined) {
      const parsedDate = parseDueDate(body.dueDate);
      if (parsedDate.error) {
        return res.status(400).json({ error: parsedDate.error });
      }
      updates.dueDate = parsedDate.value;
    }

    const updated = await Task.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    return res.status(200).json(normalizeTask(updated));
  } catch (error) {
    console.error('PATCH /tasks/:id error:', error);
    return res.status(500).json({ error: 'Failed to update task.' });
  }
});

// PATCH /tasks/:id/toggle — Toggle completion status cleanly
myRouter.patch('/tasks/:id/toggle', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid task identifier.' });
  }

  try {
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    task.isCompleted = !Boolean(task.isCompleted);
    await task.save();

    return res.status(200).json(normalizeTask(task));
  } catch (error) {
    console.error('PATCH /tasks/:id/toggle error:', error);
    return res.status(500).json({ error: 'Failed to update task status.' });
  }
});

// DELETE /deleteTasks/:id — Delete a task by MongoDB _id
myRouter.delete('/deleteTasks/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid task identifier.' });
  }

  try {
    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    return res.status(200).json({ message: 'Task deleted', _id: id });
  } catch (error) {
    console.error('DELETE /deleteTasks/:id error:', error);
    return res.status(500).json({ error: 'Failed to delete task.' });
  }
});

module.exports = myRouter;
