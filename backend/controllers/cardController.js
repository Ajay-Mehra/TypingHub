const Product = require('../models/Card');

// Get all products with search, filter, and sort
exports.getAllProducts = async (req, res) => {
  try {
    const { 
      search, 
      category, 
      vendor, 
      sortBy = 'name', 
      sortOrder = 'asc',
      minPrice,
      maxPrice,
      page = 1,
      limit = 20
    } = req.query;

    // Build filter object.
    // Rejected products are never public. `includePending` used to be honoured
    // straight from the query string, so any visitor could append
    // ?includePending=1 and list products an administrator had rejected.
    const filter = { isActive: true, status: { $ne: 'rejected' } };

    if (search) {
      filter.$text = { $search: search };
    }
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (vendor) {
      filter.vendor = vendor;
    }
    
    if (minPrice || maxPrice) {
      filter.discountedPrice = {};
      if (minPrice) filter.discountedPrice.$gte = Number(minPrice);
      if (maxPrice) filter.discountedPrice.$lte = Number(maxPrice);
    }

    // Build sort object
    let sort = {};
    switch (sortBy) {
      case 'price-low':
        sort.discountedPrice = sortOrder === 'desc' ? -1 : 1;
        break;
      case 'price-high':
        sort.discountedPrice = sortOrder === 'desc' ? 1 : -1;
        break;
      case 'discount':
        sort.discountPercentage = sortOrder === 'desc' ? -1 : 1;
        break;
      case 'rating':
        sort.rating = sortOrder === 'desc' ? -1 : 1;
        break;
      case 'newest':
        sort.createdAt = sortOrder === 'desc' ? -1 : 1;
        break;
      default: // name
        sort.title = sortOrder === 'desc' ? -1 : 1;
    }

    // Pagination.
    // `limit` was passed through unclamped, so ?limit=100000 dumped the whole
    // catalogue in one response, and ?page=0 produced a negative skip that
    // Mongo rejects with a 500.
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const products = await Product.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Get total count for pagination
    const total = await Product.countDocuments(filter);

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
    const product = await Product.findOne({ 
      slug: req.params.slug,
      isActive: true 
    }).lean();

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
    
    // Same clamping as the main listing: an unbounded limit dumps the whole
    // catalogue and page=0 produces a negative skip that Mongo rejects.
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const categoryFilter = {
      category: String(category),
      isActive: true,
      status: { $ne: 'rejected' }
    };

    const products = await Product.find(categoryFilter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Product.countDocuments(categoryFilter);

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

// Get categories with product counts
exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { 
        _id: '$category', 
        count: { $sum: 1 } 
      }},
      { $sort: { count: -1 } }
    ]);

    res.json(categories);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create product (Admin only)
exports.createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    
    res.status(201).json(product);
  } catch (err) {
    console.error('Error creating product:', err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Product with this slug already exists' });
    }
    res.status(400).json({ error: 'Invalid data' });
  }
};

// Update product (Admin only)
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(400).json({ error: 'Invalid data' });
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

// Bulk create products (Admin only)
exports.bulkCreateProducts = async (req, res) => {
  try {
    const { products } = req.body;
    
    if (!Array.isArray(products)) {
      return res.status(400).json({ error: 'Products must be an array' });
    }

    const createdProducts = await Product.insertMany(products);
    res.status(201).json({
      message: `${createdProducts.length} products created successfully`,
      products: createdProducts
    });
  } catch (err) {
    console.error('Error bulk creating products:', err);
    res.status(400).json({ error: 'Invalid data' });
  }
};

// Update product status (Admin only - approve/reject vendor submissions)
exports.updateProductStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { status },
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