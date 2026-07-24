const mongoose = require('mongoose');
const User = require('../models/User');
const Card = require('../models/Card');
const Course = require('../models/Course');

// POST /api/users/:userId/purchase
exports.purchaseCourse = async (req, res) => {
  const { userId } = req.params;
  const { courseId } = req.body;

  // IDOR Protection: Verify authenticated user matches target userId
  if (!req.user || req.user._id.toString() !== userId) {
    return res.status(403).json({ error: 'Access denied. You can only perform this action for your own account.' });
  }

  try {
    // Find course by _id (if valid ObjectId) or by courseId string identifier (e.g. 'rrb-ntpc')
    let course;
    if (mongoose.Types.ObjectId.isValid(courseId)) {
      course = await Course.findById(courseId);
    }
    if (!course) {
      course = await Course.findOne({ courseId });
    }

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (!user.purchasedCourses) user.purchasedCourses = [];

    // Push the ObjectId of the course to user.purchasedCourses list
    const isEnrolled = user.purchasedCourses.some(id => id && id.toString() === course._id.toString());
    if (!isEnrolled) {
      user.purchasedCourses.push(course._id);
      await user.save();
    }
    res.json({ message: 'Course purchased', courseId: course.courseId });
  } catch (err) {
    console.error('purchaseCourse error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/users/:userId/purchased-courses
exports.getPurchasedCourses = async (req, res) => {
  const { userId } = req.params;

  // IDOR Protection: Verify authenticated user matches target userId
  if (!req.user || req.user._id.toString() !== userId) {
    return res.status(403).json({ error: 'Access denied. You can only view your own purchased courses.' });
  }

  try {
    const user = await User.findById(userId).populate({
      path: 'purchasedCourses',
      model: 'Course' // Explicitly enforce querying Course collection
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user.purchasedCourses || []);
  } catch (err) {
    console.error('getPurchasedCourses error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}; 