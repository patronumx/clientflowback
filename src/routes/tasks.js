import express from 'express';
import { Task } from '../models/Task.js';

const router = express.Router();

// GET /api/tasks
// Fetch tasks, optionally filtering by company (which maps to tenantId)
router.get('/', async (req, res) => {
    try {
        const company = req.query.company;
        const query = company ? { tenantId: company } : {};
        const tasks = await Task.find(query);

        // Map MongoDB '_id' to frontend 'id' and 'tenantId' to 'company'
        const mappedTasks = tasks.map(t => {
            const taskObj = t.toObject();
            taskObj.id = taskObj._id.toString();
            taskObj.company = taskObj.tenantId;
            return taskObj;
        });

        res.json(mappedTasks);
    } catch (err) {
        console.error('Error fetching tasks:', err);
        res.status(500).json({ message: 'Internal Server Error', error: err.message, stack: err.stack });
    }
});

// POST /api/tasks
// Create a new task
router.post('/', async (req, res) => {
    try {
        const taskData = req.body;

        // Map frontend 'company' field to backend 'tenantId'
        if (taskData.company) {
            taskData.tenantId = taskData.company;
        } else if (!taskData.tenantId) {
            taskData.tenantId = 'Design Studio'; // Default fallback
        }

        const newTask = new Task(taskData);
        const savedTask = await newTask.save();

        const taskObj = savedTask.toObject();
        taskObj.id = taskObj._id.toString();
        taskObj.company = taskObj.tenantId;

        res.status(201).json(taskObj);
    } catch (err) {
        console.error('Error creating task:', err);
        res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
});

export default router;
