import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import DOMPurify from 'dompurify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faWhatsapp,
  faFacebook,
  faTwitter,
  faTelegram
} from '@fortawesome/free-brands-svg-icons';
import {
  faClock,
  faUser,
  faCalendar,
  faEye,
  faHeart,
  faCopy,
  faCheck,
  faBookmark as faBookmarkSolid,
  faArrowLeft,
  faList,
  faComments,
  faPaperPlane,
  faChevronRight,
  faHome,
  faNewspaper,
  faSpinner
} from '@fortawesome/free-solid-svg-icons';
import { faBookmark as faBookmarkRegular } from '@fortawesome/free-regular-svg-icons';
import axios from 'axios';
import './IndividualBlog.css';
import { API_CONFIG } from '../config/api';

interface BlogComment {
  _id: string;
  user: string;
  text: string;
  date: string;
  approved: boolean;
}

interface Blog {
  _id: string;
  title: string;
  content: string;
  image?: string;
  category?: string;
  tags?: string[];
  readTime?: number;
  views?: number;
  likes?: number;
  author?: string;
  slug?: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  createdAt: string;
  updatedAt: string;
}

const IndividualBlog: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
  const [readingProgress, setReadingProgress] = useState(0);
  const [tocItems, setTocItems] = useState<{ id: string; text: string; level: number }[]>([]);
  const [showToc, setShowToc] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Comments state
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [commentForm, setCommentForm] = useState({ user: '', email: '', text: '' });
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentMessage, setCommentMessage] = useState('');

  useEffect(() => {
    if (id) {
      fetchBlog(id);
      checkIfLiked(id);
      checkIfBookmarked(id);
    }
  }, [id]);

  // Reading progress bar
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;
      const scrollTop = window.scrollY;
      const docHeight = contentRef.current.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;
      setReadingProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Extract TOC from HTML content
  useEffect(() => {
    if (blog?.content) {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = blog.content;
      const headings = tempDiv.querySelectorAll('h2, h3');
      const items: { id: string; text: string; level: number }[] = [];

      headings.forEach((heading, index) => {
        const id = `heading-${index}`;
        heading.setAttribute('id', id);
        items.push({
          id,
          text: heading.textContent || '',
          level: parseInt(heading.tagName[1])
        });
      });

      setTocItems(items);

      // Replace content with IDs
      if (contentRef.current) {
        contentRef.current.innerHTML = tempDiv.innerHTML;
      }
    }
  }, [blog?.content]);

  const fetchBlog = async (blogIdentifier: string) => {
    setLoading(true);
    setError(null);
    try {
      // Try slug-based fetch first
      let response;
      try {
        response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/slug/${blogIdentifier}`);
      } catch {
        // Fallback to ID-based fetch
        response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/${blogIdentifier}`);
      }

      const blogData = response.data;
      const blogWithDefaults: Blog = {
        ...blogData,
        category: blogData.category || 'typing-tips',
        tags: blogData.tags || ['typing', 'practice'],
        readTime: blogData.readTime || Math.ceil(blogData.content.replace(/<[^>]+>/g, '').split(/\s+/).length / 200),
        views: blogData.views || 0,
        likes: blogData.likes || 0,
        author: blogData.author || 'TypingHub'
      };

      setBlog(blogWithDefaults);
      trackBlogView(blogData._id);
      fetchRelatedBlogs(blogWithDefaults);
      fetchComments(blogData._id);

    } catch (err: any) {
      console.error('Error fetching blog:', err);
      if (err.response?.status === 404) {
        setError('Blog not found');
      } else {
        setError('Failed to load blog. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const trackBlogView = async (blogId: string) => {
    try {
      await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blogId}/view`, {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer
      });
    } catch (err) {
      console.error('Error tracking view:', err);
    }
  };

  const fetchComments = async (blogId: string) => {
    try {
      const response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/${blogId}/comments`);
      setComments(response.data.comments || []);
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  };

  const checkIfLiked = (blogId: string) => {
    const savedLikedBlogs = localStorage.getItem('likedBlogs');
    if (savedLikedBlogs) {
      try {
        const parsed = JSON.parse(savedLikedBlogs);
        setLiked(parsed.includes(blogId));
      } catch (err) {
        console.error('Error parsing liked blogs:', err);
      }
    }
  };

  const checkIfBookmarked = (blogId: string) => {
    const savedBookmarks = localStorage.getItem('bookmarkedBlogs');
    if (savedBookmarks) {
      try {
        const parsed = JSON.parse(savedBookmarks);
        setBookmarked(parsed.includes(blogId));
      } catch (err) {
        console.error('Error parsing bookmarks:', err);
      }
    }
  };

  const toggleBookmark = () => {
    if (!blog) return;
    const savedBookmarks = JSON.parse(localStorage.getItem('bookmarkedBlogs') || '[]');
    let updated: string[];
    if (bookmarked) {
      updated = savedBookmarks.filter((bId: string) => bId !== blog._id);
    } else {
      updated = [...savedBookmarks, blog._id];
    }
    localStorage.setItem('bookmarkedBlogs', JSON.stringify(updated));
    setBookmarked(!bookmarked);
  };

  const fetchRelatedBlogs = async (currentBlog: Blog) => {
    try {
      const response = await axios.get(`${API_CONFIG.BASE_URL}/blogs`);
      const allBlogs = response.data.blogs || response.data;
      const related = allBlogs
        .filter((b: Blog) =>
          b._id !== currentBlog._id &&
          b.category === currentBlog.category
        )
        .slice(0, 3);
      setRelatedBlogs(related);
    } catch (err) {
      console.error('Error fetching related blogs:', err);
    }
  };

  const toggleLike = async () => {
    if (!blog) return;
    try {
      const action = liked ? 'unlike' : 'like';
      const response = await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blog._id}/like`, {
        action,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });

      setLiked(!liked);
      setBlog(prev => prev ? { ...prev, likes: response.data.likes } : null);

      const savedLikedBlogs = localStorage.getItem('likedBlogs') || '[]';
      const parsed = JSON.parse(savedLikedBlogs);
      if (liked) {
        localStorage.setItem('likedBlogs', JSON.stringify(parsed.filter((bId: string) => bId !== blog._id)));
      } else {
        localStorage.setItem('likedBlogs', JSON.stringify([...parsed, blog._id]));
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const shareBlog = (platform: string) => {
    if (!blog) return;
    const url = `${window.location.origin}/blog/${blog.slug || blog._id}`;
    const title = blog.title;
    const text = blog.content.replace(/<[^>]+>/g, '').substring(0, 100) + '...';

    let shareUrl = '';
    switch (platform) {
      case 'whatsapp': shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title}

${text}

${url}`)}`; break;
      case 'facebook': shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`; break;
      case 'twitter': shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`; break;
      case 'telegram': shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`; break;
      default: return;
    }
    window.open(shareUrl, '_blank', 'width=600,height=400');
  };

  const copyLink = async () => {
    if (!blog) return;
    const url = `${window.location.origin}/blog/${blog.slug || blog._id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
      const textArea = document.createElement('textarea');
      textArea.value = url;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blog || !commentForm.user.trim() || !commentForm.text.trim()) return;

    setCommentSubmitting(true);
    setCommentMessage('');
    try {
      await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blog._id}/comments`, {
        user: commentForm.user.trim(),
        email: commentForm.email.trim(),
        text: commentForm.text.trim()
      });
      setCommentMessage('Comment submitted! It will appear after moderation.');
      setCommentForm({ user: '', email: '', text: '' });
    } catch (err: any) {
      setCommentMessage(err.response?.data?.message || 'Failed to submit comment');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <div className="individual-blog-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading blog...</p>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="individual-blog-page">
        <div className="error-container">
          <h2>Oops! Something went wrong</h2>
          <p>{error || 'Blog not found'}</p>
          <button onClick={() => navigate('/blog')} className="back-btn">
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  const seoTitle = blog.metaTitle || blog.title;
  const seoDescription = blog.metaDescription || blog.content.replace(/<[^>]+>/g, '').substring(0, 160);
  const seoImage = blog.ogImage || blog.image;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: seoDescription,
    image: seoImage || '',
    datePublished: blog.createdAt,
    dateModified: blog.updatedAt || blog.createdAt,
    author: {
      '@type': 'Organization',
      name: blog.author || 'TypingHub'
    },
    publisher: {
      '@type': 'Organization',
      name: 'TypingHub',
      logo: {
        '@type': 'ImageObject',
        url: `${window.location.origin}/images/Main_LOGO.png`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${window.location.origin}/blog/${blog.slug || blog._id}`
    },
    keywords: blog.tags?.join(', ') || 'typing, practice',
    wordCount: blog.content.replace(/<[^>]+>/g, '').split(/\s+/).length,
    articleSection: blog.category?.replace('-', ' ') || 'Typing Tips',
    inLanguage: 'en-IN'
  };

  return (
    <main className="individual-blog-page">
      <Helmet>
        <title>{seoTitle} - TypingHub.in</title>
        <meta name="description" content={seoDescription} />
        <meta name="keywords" content={blog.tags?.join(', ') || 'typing, practice'} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        {seoImage && <meta property="og:image" content={seoImage} />}
        <meta property="og:url" content={`${window.location.origin}/blog/${blog.slug || blog._id}`} />
        <meta property="og:type" content="article" />
        <meta property="article:published_time" content={blog.createdAt} />
        <meta property="article:author" content={blog.author} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        {seoImage && <meta name="twitter:image" content={seoImage} />}
        <link rel="canonical" href={`${window.location.origin}/blog/${blog.slug || blog._id}`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Reading Progress Bar */}
      <div className="reading-progress-bar" style={{ width: `${readingProgress}%` }} />

      {/* Breadcrumb */}
      <nav className="blog-breadcrumb">
        <Link to="/"><FontAwesomeIcon icon={faHome} /> Home</Link>
        <FontAwesomeIcon icon={faChevronRight} className="breadcrumb-sep" />
        <Link to="/blog"><FontAwesomeIcon icon={faNewspaper} /> Blog</Link>
        <FontAwesomeIcon icon={faChevronRight} className="breadcrumb-sep" />
        <span className="breadcrumb-current">{blog.title}</span>
      </nav>

      {/* Blog Content */}
      <div className="individual-blog-container" ref={contentRef}>
        {/* Blog Header */}
        <div className="blog-header-section">
          <div className="blog-meta-top">
            <span className="blog-category">{blog.category?.replace('-', ' ').toUpperCase()}</span>
            <span className="blog-read-time">
              <FontAwesomeIcon icon={faClock} /> {blog.readTime} min read
            </span>
          </div>

          <h1 className="blog-main-title">{blog.title}</h1>

          <div className="blog-meta-info">
            <div className="blog-author">
              <FontAwesomeIcon icon={faUser} className="author-avatar" />
              <span className="author-name">{blog.author}</span>
            </div>
            <div className="blog-date">
              <FontAwesomeIcon icon={faCalendar} className="date-icon" />
              {new Date(blog.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric', month: 'long', day: 'numeric'
              })}
            </div>
          </div>
        </div>

        {/* Blog Image */}
        {blog.image && (
          <div className="blog-main-image-container">
            <img src={blog.image} alt={blog.title} className="blog-main-image" />
          </div>
        )}

        {/* Table of Contents */}
        {tocItems.length > 2 && (
          <div className="blog-toc-section">
            <button className="toc-toggle-btn" onClick={() => setShowToc(!showToc)}>
              <FontAwesomeIcon icon={faList} />
              Table of Contents {showToc ? '▲' : '▼'}
            </button>
            {showToc && (
              <nav className="toc-list">
                {tocItems.map((item) => (
                  <button
                    key={item.id}
                    className={`toc-item toc-h${item.level}`}
                    onClick={() => scrollToHeading(item.id)}
                  >
                    {item.text}
                  </button>
                ))}
              </nav>
            )}
          </div>
        )}

        {/* Blog Content */}
        <div className="blog-content-section">
          <div
            className="blog-content-text blog-rich-content"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(blog.content) }}
          />
        </div>

        {/* Blog Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="blog-tags-section">
            <h3>Tags:</h3>
            <div className="blog-tags">
              {blog.tags.map((tag, index) => (
                <span key={index} className="blog-tag">#{tag}</span>
              ))}
            </div>
          </div>
        )}

        {/* Blog Actions */}
        <div className="blog-actions-section">
          <div className="blog-actions-left">
            <div className="blog-stats">
              <div className="blog-stat">
                <FontAwesomeIcon icon={faEye} className="stat-icon" />
                <span>{blog.views?.toLocaleString() || 0} views</span>
              </div>
              <button
                className={`like-btn ${liked ? 'liked' : ''}`}
                onClick={toggleLike}
                title={liked ? 'Unlike' : 'Like'}
              >
                <FontAwesomeIcon icon={faHeart} className="like-icon" />
                <span className="like-count">{blog.likes || 0}</span>
              </button>
              <button
                className={`bookmark-btn ${bookmarked ? 'is-bookmarked' : ''}`}
                onClick={toggleBookmark}
                title={bookmarked ? 'Remove Bookmark' : 'Bookmark'}
              >
                <FontAwesomeIcon icon={bookmarked ? faBookmarkSolid : faBookmarkRegular} />
              </button>
            </div>
          </div>

          <div className="blog-actions-right">
            <div className="share-section">
              <span className="share-label">Share:</span>
              <div className="share-buttons">
                <button className="share-btn whatsapp" onClick={() => shareBlog('whatsapp')} title="Share on WhatsApp">
                  <FontAwesomeIcon icon={faWhatsapp} />
                </button>
                <button className="share-btn facebook" onClick={() => shareBlog('facebook')} title="Share on Facebook">
                  <FontAwesomeIcon icon={faFacebook} />
                </button>
                <button className="share-btn twitter" onClick={() => shareBlog('twitter')} title="Share on Twitter">
                  <FontAwesomeIcon icon={faTwitter} />
                </button>
                <button className="share-btn telegram" onClick={() => shareBlog('telegram')} title="Share on Telegram">
                  <FontAwesomeIcon icon={faTelegram} />
                </button>
              </div>

              <button
                className={`copy-link-btn ${copied ? 'copied' : ''}`}
                onClick={copyLink}
                title={copied ? 'Link Copied!' : 'Copy Link'}
              >
                <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                <span className="copy-text">{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="blog-comments-section">
          <h3 className="comments-section-title">
            <FontAwesomeIcon icon={faComments} /> Comments ({comments.length})
          </h3>

          {/* Comment Form */}
          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <h4>Leave a Comment</h4>
            <div className="comment-form-row">
              <input
                type="text"
                placeholder="Your Name *"
                value={commentForm.user}
                onChange={(e) => setCommentForm({ ...commentForm, user: e.target.value })}
                required
                className="comment-input"
              />
              <input
                type="email"
                placeholder="Your Email (optional)"
                value={commentForm.email}
                onChange={(e) => setCommentForm({ ...commentForm, email: e.target.value })}
                className="comment-input"
              />
            </div>
            <textarea
              placeholder="Write your comment... *"
              value={commentForm.text}
              onChange={(e) => setCommentForm({ ...commentForm, text: e.target.value })}
              required
              rows={4}
              className="comment-textarea"
            />
            <button type="submit" className="comment-submit-btn" disabled={commentSubmitting}>
              <FontAwesomeIcon icon={commentSubmitting ? faSpinner : faPaperPlane} spin={commentSubmitting} />
              {commentSubmitting ? 'Submitting...' : 'Submit Comment'}
            </button>
            {commentMessage && (
              <p className="comment-message">{commentMessage}</p>
            )}
          </form>

          {/* Display Comments */}
          <div className="comments-list">
            {comments.length === 0 && (
              <p className="no-comments-yet">No comments yet. Be the first to comment!</p>
            )}
            {comments.map(comment => (
              <div key={comment._id} className="blog-comment-card">
                <div className="comment-card-header">
                  <div className="comment-avatar">
                    {comment.user.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <strong className="comment-author">{comment.user}</strong>
                    <span className="comment-time">{new Date(comment.date).toLocaleDateString('en-IN', {
                      year: 'numeric', month: 'short', day: 'numeric'
                    })}</span>
                  </div>
                </div>
                <p className="comment-body">{comment.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Back to Blog Button */}
        <div className="back-to-blogs-section">
          <button onClick={() => navigate('/blog')} className="back-to-blogs-btn">
            <FontAwesomeIcon icon={faArrowLeft} /> Back to All Blogs
          </button>
        </div>

        {/* Related Blogs */}
        {relatedBlogs.length > 0 && (
          <div className="related-blogs-section">
            <h3 className="related-title">Related Articles</h3>
            <div className="related-blogs-grid">
              {relatedBlogs.map(relatedBlog => (
                <div
                  key={relatedBlog._id}
                  className="related-blog-card"
                  onClick={() => navigate(`/blog/${relatedBlog.slug || relatedBlog._id}`)}
                >
                  {relatedBlog.image && (
                    <img
                      src={relatedBlog.image}
                      alt={relatedBlog.title}
                      className="related-blog-image"
                    />
                  )}
                  <div className="related-blog-content">
                    <h4 className="related-blog-title">{relatedBlog.title}</h4>
                    <span className="related-blog-category">{relatedBlog.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default IndividualBlog;
