const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  courseId: { type: String, required: true, unique: true }, // e.g. 'complete-typing'
  title: { type: String, required: true },
  description: { type: String, required: true },
  originalPrice: { type: Number, required: true }, // M.R.P. (e.g. 599)
  discountedPrice: { type: Number, required: true }, // Selling Price (e.g. 199)
  validityMonths: { type: Number, required: true, default: 6 },
  category: { type: String, required: true }, // e.g. 'Complete', 'SSC', 'Court', 'Police', 'Railway'
  icon: { type: String, default: 'faKeyboard' },
  color: { type: String, default: '#1976d2' },
  features: [{ type: String }], // Array of bullets for the comparison grid
  featured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Course', CourseSchema);
