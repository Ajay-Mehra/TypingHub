const mongoose = require('mongoose');
require('dotenv').config();
const Blog = require('./models/Blog');

async function run() {
  try {
    const mongoUri = process.env.MONGO_URI;
    await mongoose.connect(mongoUri);
    const blogs = await Blog.find({});
    console.log('--- All Blogs in DB ---');
    blogs.forEach(b => {
      console.log(`- Slug: "${b.slug}"`);
      console.log(`  CreatedAt: ${b.createdAt}`);
      console.log(`  Content Length: ${b.content.length}`);
    });
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
run();
