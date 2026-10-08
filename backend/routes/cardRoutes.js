const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const router = express.Router();
const productController = require('../controllers/cardController');
const authMiddleware = require('../middleware/authMiddleware');
const { DEPARTMENTS } = require('../constants/adminDepartments');

const contentDept = DEPARTMENTS.CONTENT_PRODUCTS;

// ─── Product photo uploads ──────────────────────────────────────────────────
// The admin form used to read photos into base64 strings and save them inside
// the product document. Photos are now files under /uploads/product-images.
const productImageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'product-images');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `product-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
  }
});

const uploadProductImage = multer({
  storage: productImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const ok = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext)
      && ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only JPG, PNG or WebP photos are allowed.'), ok);
  }
});

const singleProductImage = (req, res, next) => uploadProductImage.single('image')(req, res, (err) => {
  if (!err) return next();
  const message = err.code === 'LIMIT_FILE_SIZE' ? 'Photo is larger than 5 MB.' : (err.message || 'Photo upload failed');
  return res.status(400).json({ error: message });
});

// Public catalogue reads may be reused by the browser for a minute (and served
// stale for five while it refreshes), so moving between the store and product
// pages does not refetch the same list. Admin routes below are not cached.
const publicCatalogCache = (req, res, next) => {
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  next();
};

// Public routes
router.get('/', publicCatalogCache, productController.getAllProducts);
router.get('/slug/:slug', publicCatalogCache, productController.getProductBySlug);
router.get('/category/:category', publicCatalogCache, productController.getProductsByCategory);
router.get('/categories', publicCatalogCache, productController.getCategories);

// Admin routes (protected). Registered before '/:id' style routes.
router.get('/admin/all', authMiddleware.requireDepartment(contentDept), productController.getAdminProducts);
router.post('/upload-image', authMiddleware.requireDepartment(contentDept), singleProductImage, productController.uploadProductImage);
router.post('/bulk', authMiddleware.requireDepartment(contentDept), productController.bulkCreateProducts);
router.post('/', authMiddleware.requireDepartment(contentDept), productController.createProduct);
router.put('/:id', authMiddleware.requireDepartment(contentDept), productController.updateProduct);
router.patch('/:id/status', authMiddleware.requireDepartment(contentDept), productController.updateProductStatus);
router.delete('/:id', authMiddleware.verifySuperAdmin, productController.deleteProduct);

module.exports = router;
