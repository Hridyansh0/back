// // backend/models/Department.js
// import mongoose from 'mongoose';

// const departmentSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   code: { type: String, required: true, unique: true },
//   description: { type: String }
// }, { timestamps: true });

// export default mongoose.model('Department', departmentSchema);
// models/Department.js

import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },

    admin: {
      type: String,
    },

    categories: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Department', departmentSchema);