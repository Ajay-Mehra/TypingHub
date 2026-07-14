const HeroSlide = require('../models/HeroSlide');

// Get all hero slides
exports.getAllHeroSlides = async (req, res) => {
  try {
    const slides = await HeroSlide.find()
      .sort({ order: 1, createdAt: -1 })
      .lean();

    res.json(slides);
  } catch (err) {
    console.error('Error fetching hero slides:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get active hero slides only
exports.getActiveHeroSlides = async (req, res) => {
  try {
    const slides = await HeroSlide.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    res.json(slides);
  } catch (err) {
    console.error('Error fetching active hero slides:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get single hero slide by ID
exports.getHeroSlideById = async (req, res) => {
  try {
    const slide = await HeroSlide.findById(req.params.id).lean();

    if (!slide) {
      return res.status(404).json({ error: 'Hero slide not found' });
    }

    res.json(slide);
  } catch (err) {
    console.error('Error fetching hero slide:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create new hero slide (Admin only)
exports.createHeroSlide = async (req, res) => {
  try {
    const slide = new HeroSlide(req.body);
    await slide.save();
    
    res.status(201).json(slide);
  } catch (err) {
    console.error('Error creating hero slide:', err);
    res.status(400).json({ error: 'Invalid data' });
  }
};

// Update hero slide (Admin only)
exports.updateHeroSlide = async (req, res) => {
  try {
    const slide = await HeroSlide.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    
    if (!slide) {
      return res.status(404).json({ error: 'Hero slide not found' });
    }
    
    res.json(slide);
  } catch (err) {
    console.error('Error updating hero slide:', err);
    res.status(400).json({ error: 'Invalid data' });
  }
};

// Delete hero slide (Admin only)
exports.deleteHeroSlide = async (req, res) => {
  try {
    const slide = await HeroSlide.findByIdAndDelete(req.params.id);
    if (!slide) {
      return res.status(404).json({ error: 'Hero slide not found' });
    }
    res.json({ message: 'Hero slide deleted successfully' });
  } catch (err) {
    console.error('Error deleting hero slide:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Toggle hero slide active status (Admin only)
exports.toggleHeroSlideStatus = async (req, res) => {
  try {
    const slide = await HeroSlide.findById(req.params.id);
    
    if (!slide) {
      return res.status(404).json({ error: 'Hero slide not found' });
    }
    
    slide.isActive = !slide.isActive;
    await slide.save();
    
    res.json(slide);
  } catch (err) {
    console.error('Error toggling hero slide status:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Reorder hero slides (Admin only)
exports.reorderHeroSlides = async (req, res) => {
  try {
    const { slides } = req.body;
    
    if (!Array.isArray(slides)) {
      return res.status(400).json({ error: 'Slides must be an array' });
    }

    // Update each slide's order
    const updatePromises = slides.map(({ id, order }) => 
      HeroSlide.findByIdAndUpdate(id, { order }, { new: true })
    );

    const updatedSlides = await Promise.all(updatePromises);
    
    res.json({
      message: 'Slides reordered successfully',
      slides: updatedSlides
    });
  } catch (err) {
    console.error('Error reordering hero slides:', err);
    res.status(500).json({ error: 'Server error' });
  }
};
