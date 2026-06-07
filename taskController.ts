import { Request, Response } from 'express';
import Task from '../models/Task';

// ─── GET /tasks ───────────────────────────────────────────────
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching tasks' });
  }
};

// ─── GET /tasks/recent ────────────────────────────────────────
// Product Feature: Recently Added Items — returns latest 5 tasks
export const getRecentTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const recentTasks = await Task.find()
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      count: recentTasks.length,
      data: recentTasks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching recent tasks' });
  }
};

// ─── POST /tasks ──────────────────────────────────────────────
export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    // Frontend + Backend Validation (Engineering Feature)
    if (!title || title.trim() === '') {
      res.status(400).json({ success: false, message: 'Task title is required' });
      return;
    }

    const validStatuses = ['Todo', 'In Progress', 'Done'];
    if (status && !validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status value' });
      return;
    }

    const validPriorities = ['Low', 'Medium', 'High'];
    if (priority && !validPriorities.includes(priority)) {
      res.status(400).json({ success: false, message: 'Invalid priority value' });
      return;
    }

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || '',
      status: status || 'Todo',
      priority: priority || 'Medium',
      dueDate: dueDate || undefined,
    });

    res.status(201).json({ success: true, message: 'Task created successfully', data: task });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e: any) => e.message);
      res.status(400).json({ success: false, message: messages.join(', ') });
    } else {
      res.status(500).json({ success: false, message: 'Server error while creating task' });
    }
  }
};

// ─── DELETE /tasks/:id ────────────────────────────────────────
export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      res.status(404).json({ success: false, message: 'Task not found' });
      return;
    }

    res.status(200).json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while deleting task' });
  }
};
