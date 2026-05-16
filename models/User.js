// backend/models/User.js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['dept_admin', 'super_admin'], required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }, // For dept_admin
  supervisedDepartments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }], // For super_admin
  name: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('User', userSchema);