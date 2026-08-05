const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const Blog = require('./models/Blog');

function parseMarkdownBlog(filePath, coverImageDefault) {
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  
  // Extract fields
  const titleMatch = fileContent.match(/\*\s+\*\*Title:\*\*\s*(.*)/i);
  const slugMatch = fileContent.match(/\*\s+\*\*Slug:\*\*\s*(.*)/i);
  const categoryMatch = fileContent.match(/\*\s+\*\*Category:\*\*\s*(.*)/i);
  const tagsMatch = fileContent.match(/\*\s+\*\*Tags \(Comma-separated\):\*\*\s*(.*)/i);
  const metaTitleMatch = fileContent.match(/\*\s+\*\*Meta Title:\*\*\s*(.*)/i);
  const metaDescriptionMatch = fileContent.match(/\*\s+\*\*Meta Description:\*\*\s*(.*)/i);
  
  // Extract content after the heading "# BLOG POST CONTENT ..."
  const contentParts = fileContent.split(/# BLOG POST CONTENT.*?\n/i);
  if (contentParts.length < 2) {
    throw new Error(`Failed to find blog post content divider in ${filePath}`);
  }
  
  // Trim and strip any markdown dividers like "---" at the beginning of the body
  let body = contentParts[1].trim();
  if (body.startsWith('---')) {
    body = body.replace(/^---/, '').trim();
  }

  const title = titleMatch ? titleMatch[1].trim() : '';
  const slug = slugMatch ? slugMatch[1].trim() : '';
  const category = categoryMatch ? categoryMatch[1].trim() : '';
  const tags = tagsMatch ? tagsMatch[1].split(',').map(t => t.trim()) : [];
  const metaTitle = metaTitleMatch ? metaTitleMatch[1].trim() : '';
  const metaDescription = metaDescriptionMatch ? metaDescriptionMatch[1].trim() : '';

  if (!title || !slug || !body) {
    throw new Error(`Missing required fields in ${filePath}`);
  }

  return {
    title,
    slug,
    category,
    tags,
    metaTitle,
    metaDescription,
    content: body,
    image: coverImageDefault,
    ogImage: coverImageDefault,
    author: 'TypingHub Editorial',
    status: 'published',
    featured: true
  };
}

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) throw new Error('MONGO_URI is missing in backend/.env');

    console.log('Connecting to MongoDB database...');
    await mongoose.connect(mongoUri);
    console.log('Successfully connected to MongoDB');

    // Clean up duplicate blog with the short slug
    console.log('Cleaning up old duplicate blog with short slug...');
    await Blog.deleteOne({ slug: 'ssc-cgl-dest-typing-test-guide-rules-mistakes' });

    // Paths of the markdown blog draft files
    const topic1Path = path.join(__dirname, '../blog_post_topic_1.md');
    const topic2Path = path.join(__dirname, '../blog_post_topic_2.md');
    const topic3Path = path.join(__dirname, '../blog_post_topic_3.md');

    console.log('Parsing Topic 1 Blog (SSC CGL)...');
    const topic1Data = parseMarkdownBlog(topic1Path, '/images/blogs/ssc-cgl-typing-guide.png');

    console.log('Parsing Topic 2 Blog (SSC CHSL)...');
    const topic2Data = parseMarkdownBlog(topic2Path, '/images/blogs/keyboard-typing-test.png');
    
    console.log('Parsing Topic 3 Blog (RRB NTPC)...');
    const topic3Data = parseMarkdownBlog(topic3Path, '/images/blogs/rrb-exam-hall.png');

    console.log(`Upserting Blog Topic 1: "${topic1Data.title}"`);
    const doc1 = await Blog.findOneAndUpdate(
      { slug: topic1Data.slug },
      topic1Data,
      { upsert: true, new: true }
    );
    console.log(`Successfully upserted Topic 1. ID: ${doc1._id}`);

    console.log(`Upserting Blog Topic 2: "${topic2Data.title}"`);
    const doc2 = await Blog.findOneAndUpdate(
      { slug: topic2Data.slug },
      topic2Data,
      { upsert: true, new: true }
    );
    console.log(`Successfully upserted Topic 2. ID: ${doc2._id}`);

    console.log(`Upserting Blog Topic 3: "${topic3Data.title}"`);
    const doc3 = await Blog.findOneAndUpdate(
      { slug: topic3Data.slug },
      topic3Data,
      { upsert: true, new: true }
    );
    console.log(`Successfully upserted Topic 3. ID: ${doc3._id}`);

    console.log('All 3 blogs have been successfully seeded into the database!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding process failed:', error);
    process.exit(1);
  }
}

seed();
