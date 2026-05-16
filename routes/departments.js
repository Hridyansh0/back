// backend/routes/departments.js
import express from 'express';
import Department from '../models/Department.js';

const router = express.Router();

// Get all departments (for complaint submission form)
router.get('/', async (req, res) => {
  try {
    const departments = await Department.find();
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching departments' });
  }
});

export default router;