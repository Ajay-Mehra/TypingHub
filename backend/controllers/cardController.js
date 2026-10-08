const Product = require('../models/Card');
const {
  CATEGORIES,
  PUBLIC_PRODUCT_FILTER,
  PUBLIC_PRODUCT_PROJECTION,
  validateProductInput
} = require('../utils/productCatalog');

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Get all products with search, filter, and sort
exports.getAllProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      vendor,
      productType,
      sortBy = 'featured',
      minPrice,
      maxPrice,
      page = 1,
      limit = 100
    } = req.query;

    // Public listing. Rejected products and pending vendor submissions are
    // never shown, whatever the query string says.
    const filter = { ...PUBLIC_PRODUCT_FILTER };

    if (search) {
      filter.$text = { $search: String(search).slice(0, 80) };
    }
    if (category && category !== 'all') {
      filter.category = String(category);
    }
    if (vendor && ['amazon', 'flipkart', 'other'].includes(vendor)) {
      filter.vendor = vendor;
    }
    if (productType && ['affiliate', 'self', 'vendor'].includes(productType)) {
      filter.productType = productType;
    }
    if (minPrice || maxPrice) {
      filter.discountedPrice = {};
      if (minPrice) filter.discountedPrice.$gte = Number(minPrice) || 0;
      if (maxPrice) filter.discountedPrice.$lte = Number(maxPrice) || 0;
    }

    // Discount percentage is a virtual, so Mongo cannot sort on it; the store
    // sorts that view in the browser. Everything else sorts here.
    const sorts = {
      featured: { isFeatured: -1, priority: 1, createdAt: -1 },
      'price-low': { discountedPrice: 1 },
      'price-high': { discountedPrice: -1 },
      rating: { rating: -1 },
      newest: { createdAt: -1 },
      name: { title: 1 }
    };
    const sort = sorts[sortBy] || sorts.featured;

    // `limit` was passed through unclamped, so ?limit=100000 dumped the whole
    // catalogue in one response, and ?page=0 produced a negative skip.
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 100));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter, PUBLIC_PRODUCT_PROJECTION).sort(sort).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter)
    ]);

    res.json({
      products,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum) || 1,
        totalProducts: total,
        hasNext: skip + products.length < total,
        hasPrev: pageNum > 1
      }
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get product by slug
exports.getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne(
      { ...PUBLIC_PRODUCT_FILTER, slug: String(req.params.slug || '').toLowerCase() },
      PUBLIC_PRODUCT_PROJECTION
    ).lean();

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get products by category
exports.getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const categoryFilter = { ...PUBLIC_PRODUCT_FILTER, category: String(category) };

    const [products, total] = await Promise.all([
      Product.find(categoryFilter, PUBLIC_PRODUCT_PROJECTION)
        .sort({ isFeatured: -1, priority: 1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(categoryFilter)
    ]);

    res.json({
      products,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum) || 1,
        totalProducts: total
      }
    });
  } catch (err) {
    console.error('Error fetching products by category:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get categories with product counts (public products only)
exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: PUBLIC_PRODUCT_FILTER },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json(categories);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ---------------------------------------------------------------------------
// Admin

// Every product, including hidden, pending and rejected ones. The admin list
// used to read the public endpoint, so a product switched to Inactive vanished
// from the admin panel too and could never be switched back on.
exports.getAdminProducts = async (req, res) => {
  try {
    const filter = {};
    if (req.query.productType && ['affiliate', 'self', 'vendor'].includes(req.query.productType)) {
      filter.productType = req.query.productType;
    }
    if (req.query.status && ['pending', 'approved', 'rejected'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.search) {
      const pattern = new RegExp(escapeRegex(String(req.query.search).slice(0, 80)), 'i');
      filter.$or = [{ title: pattern }, { slug: pattern }, { sellerName: pattern }, { brand: pattern }];
    }
    const products = await Product.find(filter)
      .sort({ updatedAt: -1 })
      .limit(1000)
      .lean();
    res.json({ products, total: products.length, categories: CATEGORIES });
  } catch (err) {
    console.error('Error fetching admin products:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

const sendValidation = (res, errors) => res.status(400).json({ error: errors[0], errors });

// Create product (Admin only)
exports.createProduct = async (req, res) => {
  try {
    const { errors, value } = validateProductInput(req.body || {});
    if (errors.length) return sendValidation(res, errors);
    if (await Product.exists({ slug: value.slug })) {
      return sendValidation(res, ['Another product already uses this URL slug. Change the slug.']);
    }
    const product = await Product.create(value);
    res.status(201).json(product);
  } catch (err) {
    console.error('Error creating product:', err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Another product already uses this URL slug. Change the slug.' });
    }
    res.status(400).json({ error: 'Invalid product data' });
  }
};

// Update product (Admin only). The stored record is merged with the request so
// partial updates (the list's Active switch) are validated as a whole product.
exports.updateProduct = async (req, res) => {
  try {
    const existing = await Product.findById(req.params.id).lean();
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const { errors, value } = validateProductInput(req.body || {}, existing);
    if (errors.length) return sendValidation(res, errors);
    if (value.slug !== existing.slug && await Product.exists({ slug: value.slug, _id: { $ne: existing._id } })) {
      return sendValidation(res, ['Another product already uses this URL slug. Change the slug.']);
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: value },
      { new: true, runValidators: true }
    );
    res.json(product);
  } catch (err) {
    console.error('Error updating product:', err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Another product already uses this URL slug. Change the slug.' });
    }
    res.status(400).json({ error: 'Invalid product data' });
  }
};

// Delete product (Admin only)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Bulk create products (Admin only). Each row goes through the same validation
// as the form; invalid rows are reported instead of being inserted.
exports.bulkCreateProducts = async (req, res) => {
  try {
    const { products } = req.body || {};
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: 'Products must be a non-empty array' });
    }
    if (products.length > 200) {
      return res.status(400).json({ error: 'At most 200 products per upload.' });
    }
    const valid = [];
    const rejected = [];
    products.forEach((row, index) => {
      const { errors, value } = validateProductInput(row || {});
      if (errors.length) rejected.push({ index, title: row && row.title, error: errors[0] });
      else valid.push(value);
    });
    const created = valid.length ? await Product.insertMany(valid, { ordered: false }).catch((err) => {
      if (err && err.insertedDocs) return err.insertedDocs;
      throw err;
    }) : [];
    res.status(rejected.length && !created.length ? 400 : 201).json({
      message: `${created.length} products created${rejected.length ? `, ${rejected.length} rejected` : ''}`,
      products: created,
      rejected
    });
  } catch (err) {
    console.error('Error bulk creating products:', err);
    res.status(400).json({ error: 'Invalid data' });
  }
};

// Update product status (Admin only - approve/reject vendor submissions)
exports.updateProductStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    console.error('Error updating product status:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Upload one product photo (Admin only). multer has already stored the file.
exports.uploadProductImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded' });
  }
  res.status(201).json({ url: `/uploads/product-images/${req.file.filename}` });
};
