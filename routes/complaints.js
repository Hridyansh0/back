// backend/routes/complaints.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  }
});

// Public: Submit a new complaint
// router.post('/', upload.single('image'), async (req, res) => {
//   try {
//     const {
//       category,
//       subCategory,
//       name,
//       email,
//       mobile,
//       ward,
//       kshetra,
//       mohalla,
//       sthan,
//       pata,
//       description,
//     } = req.body;

//     // Validation
//     if (
//       !category ||
//       !subCategory ||
//       !name ||
//       !mobile ||
//       !ward ||
//       !kshetra ||
//       !mohalla ||
//       !sthan ||
//       !pata ||
//       !description
//     ) {
//       return res.status(400).json({
//         error: 'All required fields are mandatory',
//       });
//     }

//     // Create complaint
//     const complaint = await Complaint.create({
//       category,
//       subCategory,
//       name,
//       email,
//       mobile,
//       ward,
//       kshetra,
//       mohalla,
//       sthan,
//       pata,
//       description,
//     });

//     res.status(201).json({
//       success: true,
//       message: 'Complaint submitted successfully',
//       complaint,
//     });
//   } catch (err) {
//     console.error('createComplaint error:', err);

//     res.status(500).json({
//       error: 'Internal server error',
//     });
//   }
// });
// import Complaint from '../models/Complaint.js';
// import Department from '../models/Department.js';

router.post('/', upload.single('image'), async (req, res) => {
  try {
    const {
      category,
      subCategory,
      name,
      email,
      mobile,
      ward,
      kshetra,
      mohalla,
      sthan,
      pata,
      description,
    } = req.body;

    // Validation
    if (
      !category ||
      !subCategory ||
      !name ||
      !mobile ||
      !ward ||
      !kshetra ||
      !mohalla ||
      !sthan ||
      !pata ||
      !description
    ) {
      return res.status(400).json({
        error: 'All required fields are mandatory',
      });
    }

    // Find department by category
    const department = await Department.findOne({
      categories: category,
    });

    if (!department) {
      return res.status(404).json({
        error: 'No department found for this category',
      });
    }

    // Image path
    const imagePath = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    // Create complaint
    const complaint = await Complaint.create({
      category,
      subCategory,
      name,
      email,
      mobile,
      ward,
      kshetra,
      mohalla,
      sthan,
      pata,
      description,

      // Auto department assign
      department: department._id,

      // Complaint image
      image: imagePath,
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint,
      department,
    });

  } catch (err) {

    console.error('createComplaint error:', err);

    res.status(500).json({
      error: 'Internal server error',
    });
  }
});

// router.post('/', async (req, res) => {
//   try {
//     const { title, description, citizenName, citizenContact, departmentId } = req.body;
    
//     const complaint = await Complaint.create({
//       title,
//       description,
//       citizenName,
//       citizenContact,
//       department: departmentId,
//       status: 'pending'
//     });
    
//     const populatedComplaint = await Complaint.findById(complaint._id)
//       .populate('department');
    
//     res.status(201).json(populatedComplaint);
//   } catch (error) {
//     res.status(500).json({ message: 'Error creating complaint', error: error.message });
//   }
// });

//Get Complaints with pagination and filtering
router.get('/', async (req, res) => {
    console.log('Fetching complaints with query:', req.body);
  try {
    const complaints = await Complaint.find()
      // .populate("department", "name")
      .populate("resolvedBy", "name email")
      .populate("ratedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch complaints",
      error: error.message,
    });
  }
})



router.get('/seed-departments', async (req, res) => {
  try {

    // Purana data delete
    await Department.deleteMany({});

    // Fresh insert
    const data = await Department.insertMany([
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

    console.log(data);

    res.json({
      success: true,
      departments: data,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message,
    });
  }
});































////=======================================================================
// Get complaints (based on role)
// router.get('/', authMiddleware, async (req, res) => {
//   try {
//     const user = await User.findById(req.user.userId);
//     let query = {};
    
//     if (user.role === 'dept_admin') {
//       // Department admin sees complaints of their department
//       query = { department: user.department };
//     } else if (user.role === 'super_admin') {
//       // Super admin sees complaints of their supervised departments
//       query = { department: { $in: user.supervisedDepartments } };
//     }
    
//     const complaints = await Complaint.find(query)
//       .populate('department')
//       .populate('resolvedBy', 'name username')
//       .populate('ratedBy', 'name username')
//       .sort({ createdAt: -1 });
    
//     res.json(complaints);
//   } catch (error) {
//     res.status(500).json({ message: 'Error fetching complaints', error: error.message });
//   }
// });

// Get single complaint
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('department')
      .populate('resolvedBy', 'name username')
      .populate('ratedBy', 'name username');
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching complaint', error: error.message });
  }
});

// Department admin: Resolve complaint with pictures
router.put('/:id/resolve', 
  authMiddleware, 
  roleMiddleware(['dept_admin']),
  upload.array('images', 5),
  async (req, res) => {
    try {
      const { resolutionText, resolutionLocation } = req.body;
      const complaint = await Complaint.findById(req.params.id);
      
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }
      
      // Check if complaint belongs to this admin's department
      const user = await User.findById(req.user.userId);
      if (complaint.department.toString() !== user.department.toString()) {
        return res.status(403).json({ message: 'You can only resolve complaints of your department' });
      }
      
      if (complaint.status === 'resolved') {
        return res.status(400).json({ message: 'Complaint already resolved' });
      }
      
      // Save image paths
      const imagePaths = req.files.map(file => `/uploads/${file.filename}`);
      
      complaint.status = 'resolved';
      complaint.resolutionText = resolutionText;
      complaint.resolutionLocation = resolutionLocation;
      complaint.resolutionImages = imagePaths;
      complaint.resolvedBy = req.user.userId;
      complaint.resolvedAt = new Date();
      
      await complaint.save();
      
      const updatedComplaint = await Complaint.findById(complaint._id)
        .populate('department')
        .populate('resolvedBy', 'name username');
      
      res.json(updatedComplaint);
    } catch (error) {
      res.status(500).json({ message: 'Error resolving complaint', error: error.message });
    }
  }
);

// Super admin: Rate a resolved complaint
router.post('/:id/rate',
  authMiddleware,
  roleMiddleware(['super_admin']),
  async (req, res) => {
    try {
      const { rating } = req.body;
      const complaint = await Complaint.findById(req.params.id);
      
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }
      
      if (complaint.status !== 'resolved') {
        return res.status(400).json({ message: 'Can only rate resolved complaints' });
      }
      
      if (complaint.superAdminRating) {
        return res.status(400).json({ message: 'Complaint already rated' });
      }
      
      // Check if super admin supervises this complaint's department
      const user = await User.findById(req.user.userId);
      const canSupervise = user.supervisedDepartments.some(
        deptId => deptId.toString() === complaint.department.toString()
      );
      
      if (!canSupervise) {
        return res.status(403).json({ message: 'You do not supervise this department' });
      }
      
      if (rating < 1 || rating > 10) {
        return res.status(400).json({ message: 'Rating must be between 1 and 10' });
      }
      
      complaint.superAdminRating = rating;
      complaint.ratedBy = req.user.userId;
      complaint.ratedAt = new Date();
      
      await complaint.save();
      
      res.json({ message: 'Rating submitted successfully', complaint });
    } catch (error) {
      res.status(500).json({ message: 'Error rating complaint', error: error.message });
    }
  }
);

export default router;