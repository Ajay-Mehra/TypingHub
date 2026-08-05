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

  // Calculate read time based on word count (approx 200 WPM)
  const wordCount = body.split(/\s+/).length;
  const readTime = Math.ceil(wordCount / 200);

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
    featured: true,
    readTime
  };
}

async function seed() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) throw new Error('MONGO_URI is missing in backend/.env');

    console.log('Connecting to MongoDB database...');
    await mongoose.connect(mongoUri);
    console.log('Successfully connected to MongoDB');

    // Paths of the markdown blog draft files
    const topic4Path = path.join(__dirname, '../blog_post_topic_4.md');
    const topic5Path = path.join(__dirname, '../blog_post_topic_5.md');

    console.log('Parsing Topic 4 Blog (High Court)...');
    const topic4Data = parseMarkdownBlog(topic4Path, '/images/blogs/gavel-computer.png');

    console.log('Parsing Topic 5 Blog (Delhi Police HCM)...');
    const topic5Data = parseMarkdownBlog(topic5Path, '/images/blogs/delhi-police.png');

    console.log(`Upserting Blog Topic 4: "${topic4Data.title}"`);
    const doc4 = await Blog.findOneAndUpdate(
      { slug: topic4Data.slug },
      topic4Data,
      { upsert: true, new: true }
    );
    console.log(`Successfully upserted Topic 4. ID: ${doc4._id}`);

    console.log(`Upserting Blog Topic 5: "${topic5Data.title}"`);
    const doc5 = await Blog.findOneAndUpdate(
      { slug: topic5Data.slug },
      topic5Data,
      { upsert: true, new: true }
    );
    console.log(`Successfully upserted Topic 5. ID: ${doc5._id}`);

    console.log('Blogs 4 and 5 have been successfully seeded into the database!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding process failed:', error);
    process.exit(1);
  }
}

seed();
