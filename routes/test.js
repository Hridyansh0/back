import express from 'express';
import Department from '../models/Department.js';

const router = express.Router();

router.get('/seed-departments', async (req, res) => {
  try {
    await Department.deleteMany();

    await Department.insertMany([
      {
        name: 'Admin 1 Department',
        admin: 'admin1',
        categories: ['road', 'light', 'park'],
      },

      {
        name: 'Admin 2 Department',
        admin: 'admin2',
        categories: ['water', 'sewer', 'toilet'],
      },

      {
        name: 'Admin 3 Department',
        admin: 'admin3',
        categories: ['sanitation', 'animal', 'env', 'misc'],
      },
    ]);

    res.json({
      success: true,
      message: 'Departments inserted',
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

export default router;