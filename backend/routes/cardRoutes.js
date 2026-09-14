const express = require('express');
const router = express.Router();
const productController = require('../controllers/cardController');
const authMiddleware = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');

const contentDept = DEPARTMENTS.CONTENT_PRODUCTS;

// Public routes
// GET all products with search, filter, and sort
router.get('/', productController.getAllProducts);

// GET product by slug
router.get('/slug/:slug', productController.getProductBySlug);

// GET products by category
router.get('/category/:category', productController.getProductsByCategory);

// GET categories with product counts
router.get('/categories', productController.getCategories);

// Admin routes (protected)
// POST create product
router.post('/', authMiddleware.requireDepartment(contentDept), productController.createProduct);

// PUT update product
router.put('/:id', authMiddleware.requireDepartment(contentDept), productController.updateProduct);

// DELETE product
router.delete('/:id', authMiddleware.verifySuperAdmin, productController.deleteProduct);

// POST bulk create products
router.post('/bulk', authMiddleware.requireDepartment(contentDept), productController.bulkCreateProducts);

// PATCH update product status (approve/reject vendor submission)
router.patch('/:id/status', authMiddleware.requireDepartment(contentDept), productController.updateProductStatus);

module.exports = router; 