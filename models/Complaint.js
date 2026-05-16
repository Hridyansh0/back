

import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema(
  {
    // Complaint basic details
    category: {
      type: String,
    },

    subCategory: {
      type: String,
    },

    name: {
      type: String,
    },

    email: {
      type: String,
    },

    mobile: {
      type: String,
    },

    ward: {
      type: String,
    },

    kshetra: {
      type: String,
    },

    mohalla: {
      type: String,
    },

    sthan: {
      type: String,
    },

    pata: {
      type: String,
    },

    description: {
      type: String,
    },

    // Complaint status
    status: {
      type: String,
      default: 'pending',
    },

    // Resolution details
    resolutionText: {
      type: String,
    },

    resolutionLocation: {
      type: String,
    },

    resolutionImages: [
      {
        type: String,
      },
    ],

    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    resolvedAt: {
      type: Date,
    },

    // Super admin rating
    superAdminRating: {
      type: Number,
    },

    ratedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    ratedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Complaint', complaintSchema);