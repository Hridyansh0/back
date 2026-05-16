// backend/index.js
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import complaintRoutes from './routes/complaints.js';
import departmentRoutes from './routes/departments.js';
import { seedData } from './seed.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/departments', departmentRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// Connect to MongoDB and start server
const PORT = 5000;

mongoose.connect('mongodb+srv://hridyanshshukla0_db_user:ci0xF9p2JmP7YWvn@cluster0.pnjt1ls.mongodb.net/?appName=Cluster0')
.then(() => console.log('Bhai tera MongoDB connect ho gya hai, fikr mt kr tu bchcha hai tu mera'))
  .catch(err => console.error('MongoDB connection error:', err));



  app.listen(PORT, () => { console.log(`Server is running on port ${PORT}`); });