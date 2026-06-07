import { Router } from 'express';
import {
  getTasks,
  getRecentTasks,
  createTask,
  deleteTask,
} from '../controllers/taskController';

const router = Router();

// GET /tasks/recent  — must be defined BEFORE /tasks/:id
router.get('/recent', getRecentTasks);

// GET /tasks
router.get('/', getTasks);

// POST /tasks
router.post('/', createTask);

// DELETE /tasks/:id
router.delete('/:id', deleteTask);

export default router;
