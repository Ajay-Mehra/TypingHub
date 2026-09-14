const DeleteRequest = require('../models/DeleteRequest');
const Passage = require('../models/Passage');
const Test = require('../models/Test');
const Question = require('../models/Question');
const LiveExam = require('../models/LiveExam');
const Blog = require('../models/Blog');
const BlogView = require('../models/BlogView');
const BlogLike = require('../models/BlogLike');
const Product = require('../models/Card');
const Order = require('../models/Order');
const Course = require('../models/Course');
const CourseCoupon = require('../models/CourseCoupon');
const HeroSlide = require('../models/HeroSlide');
const AdminNotice = require('../models/AdminNotice');
const Admin = require('../models/Admin');
const {
  DELETE_TYPE_DEPARTMENT,
  DELETE_REQUEST_TYPES,
  hasDepartmentAccess
} = require('../constants/adminDepartments');

const findItem = async (type, itemId) => {
  switch (type) {
    case 'passage':
      return Passage.findById(itemId);
    case 'test':
      return Test.findById(itemId);
    case 'question':
      return Question.findById(itemId);
    case 'live_exam':
      return LiveExam.findById(itemId);
    case 'blog':
      return Blog.findById(itemId);
    case 'product':
      return Product.findById(itemId);
    case 'order': {
      const byId = await Order.findById(itemId);
      if (byId) return byId;
      return Order.findOne({ orderId: itemId });
    }
    case 'course':
      return Course.findById(itemId);
    case 'coupon':
      return CourseCoupon.findById(itemId);
    case 'hero_slide':
      return HeroSlide.findById(itemId);
    case 'notice':
      return AdminNotice.findById(itemId);
    default:
      return null;
  }
};

const deleteItem = async (type, itemId) => {
  switch (type) {
    case 'passage':
      return Passage.findByIdAndDelete(itemId);
    case 'test':
      return Test.findByIdAndDelete(itemId);
    case 'question':
      return Question.findByIdAndDelete(itemId);
    case 'live_exam':
      return LiveExam.findByIdAndDelete(itemId);
    case 'blog': {
      const blog = await Blog.findByIdAndDelete(itemId);
      if (blog) {
        await BlogView.deleteMany({ blogId: itemId });
        await BlogLike.deleteMany({ blogId: itemId });
      }
      return blog;
    }
    case 'product':
      return Product.findByIdAndDelete(itemId);
    case 'order': {
      const byId = await Order.findByIdAndDelete(itemId);
      if (byId) return byId;
      return Order.findOneAndDelete({ orderId: itemId });
    }
    case 'course':
      return Course.findByIdAndDelete(itemId);
    case 'coupon':
      return CourseCoupon.findByIdAndDelete(itemId);
    case 'hero_slide':
      return HeroSlide.findByIdAndDelete(itemId);
    case 'notice':
      return AdminNotice.findByIdAndDelete(itemId);
    default:
      return null;
  }
};

exports.createDeleteRequest = async (req, res) => {
  try {
    const { type, itemId, itemName } = req.body;
    const id = req.admin.id;

    if (!DELETE_REQUEST_TYPES.includes(type)) {
      return res.status(400).json({ message: 'Invalid item type' });
    }

    const department = DELETE_TYPE_DEPARTMENT[type];
    if (!hasDepartmentAccess(req.admin, [department])) {
      return res.status(403).json({
        message: 'Access denied. This department is not assigned to your account.'
      });
    }

    const item = await findItem(type, itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    const deleteRequest = new DeleteRequest({
      type,
      itemId,
      itemName,
      requestedBy: {
        id: id,
        email: admin.email
      }
    });

    await deleteRequest.save();
    res.status(201).json(deleteRequest);
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ message: 'A pending deletion request already exists for this item' });
    }
    console.error('Error creating delete request:', error);
    res.status(500).json({ message: 'Error creating delete request' });
  }
};

exports.getDeleteRequests = async (req, res) => {
  try {
    const deleteRequests = await DeleteRequest.find()
      .sort({ createdAt: -1 });
    res.json(deleteRequests);
  } catch (error) {
    console.error('Error fetching delete requests:', error);
    res.status(500).json({ message: 'Error fetching delete requests' });
  }
};

exports.approveDeleteRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const deleteRequest = await DeleteRequest.findById(requestId);

    if (!deleteRequest) {
      return res.status(404).json({ message: 'Delete request not found' });
    }

    if (deleteRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Request is not pending' });
    }

    if (!DELETE_REQUEST_TYPES.includes(deleteRequest.type)) {
      return res.status(400).json({ message: 'Invalid item type' });
    }

    await deleteItem(deleteRequest.type, deleteRequest.itemId);

    deleteRequest.status = 'approved';
    deleteRequest.reviewedBy = {
      id: req.admin._id,
      email: req.admin.email
    };
    deleteRequest.reviewedAt = new Date();
    await deleteRequest.save();

    res.json(deleteRequest);
  } catch (error) {
    console.error('Error approving delete request:', error);
    res.status(500).json({ message: 'Error approving delete request' });
  }
};

exports.rejectDeleteRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const deleteRequest = await DeleteRequest.findById(requestId);

    if (!deleteRequest) {
      return res.status(404).json({ message: 'Delete request not found' });
    }

    if (deleteRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Request is not pending' });
    }

    deleteRequest.status = 'rejected';
    deleteRequest.reviewedBy = {
      id: req.admin._id,
      email: req.admin.email
    };
    deleteRequest.reviewedAt = new Date();
    await deleteRequest.save();

    res.json(deleteRequest);
  } catch (error) {
    console.error('Error rejecting delete request:', error);
    res.status(500).json({ message: 'Error rejecting delete request' });
  }
};
