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
  faArrowLeft,
  faList,
  faComments,
  faPaperPlane,
  faChevronRight,
  faHome,
  faNewspaper,
  faSearch,
  faStar,
  faGraduationCap,
  faSpinner,
  faAward,
  faKeyboard,
  faSlidersH,
  faShoppingBag,
  faBuilding,
  faRocket,
  faCheckCircle,
  faExternalLinkAlt
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import { API_CONFIG, publicMediaUrl } from '../config/api';
import { queryCache } from '../utils/queryCache';
import '../styles/th-system.css';
import './Blog.css';
import './IndividualBlog.css';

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
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
  const [readingProgress, setReadingProgress] = useState(0);
  const [tocItems, setTocItems] = useState<{ id: string; text: string; level: number }[]>([]);
  const [showToc, setShowToc] = useState(true);
  const [navSearch, setNavSearch] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);

  // Comments state
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [commentForm, setCommentForm] = useState({ user: '', email: '', text: '' });
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentMessage, setCommentMessage] = useState('');

  const categories = [
    { id: 'all', name: 'All Articles', icon: '📚' },
    { id: 'typing-tips', name: 'Typing Tips & Tricks', icon: '⌨️' },
    { id: 'speed-accuracy', name: 'Speed & Accuracy', icon: '⚡' },
    { id: 'learn-typing', name: 'Learn Typing', icon: '🎓' },
    { id: 'practice-drills', name: 'Practice & Drills', icon: '🎯' },
    { id: 'test-exam-guide', name: 'Test & Exam Guide', icon: '📝' },
    { id: 'motivation-challenges', name: 'Motivation & Challenges', icon: '🔥' }
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const isPreviewMode = window.location.pathname === '/blog/preview';
    if (isPreviewMode) {
      loadPreviewData();
    } else if (id) {
      fetchBlog(id);
      checkIfLiked(id);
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

  const decodeHtml = (html: string): string => {
    if (!html) return '';
    let text = html;
    if (text.includes('&lt;') || text.includes('&gt;')) {
      const textarea = document.createElement('textarea');
      textarea.innerHTML = text;
      text = textarea.value;
    }
    return text;
  };

  // One sanitize config for BOTH the article body and the TOC effect — the two
  // must see identical heading sets or TOC anchors drift.
  // iframes are allowed through so the editor's video embeds survive; an
  // allowlist below (processBlogContent) restricts them to trusted players.
  const SANITIZE_CONFIG = {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'style', 'class', 'data-list'],
  };

  const VIDEO_HOSTS = /^https:\/\/(www\.)?(youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)/;

  const getSanitizedHtml = (html: string): string => {
    const decoded = decodeHtml(html);
    return DOMPurify.sanitize(decoded, SANITIZE_CONFIG);
  };

  const stripHtml = (html: string): string => {
    if (!html) return '';
    const decoded = decodeHtml(html);
    try {
      const doc = new DOMParser().parseFromString(decoded, 'text/html');
      return doc.body.textContent || doc.body.innerText || decoded.replace(/<[^>]+>/g, '');
    } catch {
      return decoded.replace(/<[^>]+>/g, '');
    }
  };

  // Process Blog Content & assign heading IDs
  const processBlogContent = (html: string): string => {
    const sanitized = getSanitizedHtml(html);
    if (!sanitized) return '';

    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(sanitized, 'text/html');

      // Public CSS owns type, colour, and measure. Strip author visual
      // overrides so every post uses the locked article system.
      const KEEP_WIDTH = new Set(['IMG', 'IFRAME', 'VIDEO', 'TABLE', 'COL', 'COLGROUP', 'SVG']);
      const KEEP_BG = new Set(['DIV', 'BLOCKQUOTE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'FIGURE']);
      const allElements = doc.querySelectorAll('*');
      allElements.forEach((el) => {
        const style = el.getAttribute('style');
        if (!style) return;
        let cleaned = style
          .replace(/white-space\s*:\s*[^;]+;?/gi, '')
          .replace(/font-family\s*:\s*[^;]+;?/gi, '')
          .replace(/font-size\s*:\s*[^;]+;?/gi, '')
          .replace(/line-height\s*:\s*[^;]+;?/gi, '')
          .replace(/(?:^|;)\s*color\s*:\s*[^;]+;?/gi, ';');
        if (!KEEP_WIDTH.has(el.tagName)) {
          cleaned = cleaned
            .replace(/(?:max-|min-)?width\s*:\s*[^;]+;?/gi, '')
            .replace(/float\s*:\s*[^;]+;?/gi, '');
        }
        if (!KEEP_BG.has(el.tagName)) {
          cleaned = cleaned.replace(/background(?:-color)?\s*:\s*[^;]+;?/gi, '');
        }
        cleaned = cleaned.replace(/^;+|;+$/g, '').replace(/;;+/g, ';').trim();
        if (cleaned) {
          el.setAttribute('style', cleaned);
        } else {
          el.removeAttribute('style');
        }
      });

      doc.querySelectorAll('span').forEach((span) => {
        if (span.attributes.length === 0) {
          const parent = span.parentNode;
          if (!parent) return;
          while (span.firstChild) parent.insertBefore(span.firstChild, span);
          parent.removeChild(span);
        }
      });

      doc.querySelectorAll('p').forEach((p) => {
        const text = (p.textContent || '').replace(/\u00a0/g, ' ').trim();
        if (!text && !p.querySelector('img, iframe, video, table')) {
          p.remove();
        }
      });

      // Resolve relative image URLs to the backend base URL.
      // API_CONFIG.STATIC_URL already ends with "/uploads", so we strip that
      // suffix to get the bare origin (e.g. "http://localhost:9501").
      // Then we simply prepend it to the stored path which already starts
      // with "/uploads/blog-images/..." → no double-uploads issue.
      const backendBase = API_CONFIG.STATIC_URL.replace(/\/uploads\/?$/, '');
      const images = doc.querySelectorAll('img');
      images.forEach((img) => {
        const src = img.getAttribute('src') || '';
        if (src && !src.startsWith('http') && !src.startsWith('data:')) {
          // src is already like "/uploads/blog-images/xyz.png"
          const withSlash = src.startsWith('/') ? src : `/${src}`;
          img.setAttribute('src', `${backendBase}${withSlash}`);
        }
      });

      // Video embeds: only trusted players may render; anything else is removed.
      const frames = doc.querySelectorAll('iframe');
      frames.forEach((frame) => {
        const src = frame.getAttribute('src') || '';
        if (!VIDEO_HOSTS.test(src)) {
          frame.remove();
          return;
        }
        frame.setAttribute('loading', 'lazy');
        frame.setAttribute('allowfullscreen', 'true');
      });

      const headings = doc.querySelectorAll('h1, h2');
      let idx = 0;
      headings.forEach((heading) => {
        const text = (heading.textContent || '').trim();
        if (text && text.toLowerCase() === (blog?.title || '').toLowerCase()) {
          heading.remove();
          return;
        }
        heading.setAttribute('id', `heading-${idx}`);
        idx++;
      });

      return doc.body.innerHTML;
    } catch {
      return sanitized;
    }
  };

  // Clean TOC extraction (H1 and H2 main sections only)
  useEffect(() => {
    if (blog?.content) {
      const decoded = decodeHtml(blog.content);
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = DOMPurify.sanitize(decoded, SANITIZE_CONFIG);
      const headings = tempDiv.querySelectorAll('h1, h2');
      const items: { id: string; text: string; level: number }[] = [];

      let idx = 0;
      headings.forEach((heading) => {
        const text = (heading.textContent || '').trim();
        if (!text || text.toLowerCase() === (blog.title || '').toLowerCase()) return;

        const hId = `heading-${idx}`;
        items.push({
          id: hId,
          text,
          level: parseInt(heading.tagName[1]) || 2
        });
        idx++;
      });

      setTocItems(items);
    }
  }, [blog?.content, blog?.title]);

  const fetchBlog = async (blogIdentifier: string) => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    
    const cacheKey = `blog:${blogIdentifier}`;
    const cachedBlog = queryCache.get(cacheKey, 120000); // 2 mins staleTime
    if (cachedBlog) {
      setBlog(cachedBlog);
      setLoading(false);
      trackBlogView(cachedBlog._id || blogIdentifier);
      checkIfBlogIsLiked(cachedBlog);
      fetchRelatedBlogs(cachedBlog);
      fetchComments(cachedBlog._id);
      return;
    }

    try {
      let response;
      try {
        response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/slug/${blogIdentifier}?_t=${Date.now()}`);
      } catch (lookupError) {
        // Only try the legacy ID endpoint when the slug really is missing.
        // Retrying a network/server failure can hide the original error.
        if (!axios.isAxiosError(lookupError) || lookupError.response?.status !== 404) throw lookupError;
        response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/${blogIdentifier}?_t=${Date.now()}`);
      }

      const blogData = response.data;
      const plain = stripHtml(blogData.content);
      const blogWithDefaults: Blog = {
        ...blogData,
        category: blogData.category || 'typing-tips',
        tags: blogData.tags || ['typing', 'practice'],
        readTime: blogData.readTime || Math.max(1, Math.ceil(plain.split(/\s+/).filter(Boolean).length / 200)),
        views: blogData.views || 0,
        likes: blogData.likes || 0,
        author: blogData.author || 'TypingHub Editorial'
      };

      setBlog(blogWithDefaults);
      queryCache.set(cacheKey, blogWithDefaults, 600000); // 10 mins cacheTime
      
      trackBlogView(blogData._id || blogIdentifier);
      checkIfBlogIsLiked(blogData);
      fetchRelatedBlogs(blogWithDefaults);
      fetchComments(blogData._id);

    } catch (err: any) {
      console.error('Error fetching blog:', err);
      if (err.response?.status === 404) {
        setNotFound(true);
        setError('Blog post not found');
      } else {
        setError('Failed to load blog post. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadPreviewData = () => {
    setLoading(true);
    setError(null);
    try {
      const saved = localStorage.getItem('draft_blog_preview');
      if (saved) {
        const parsed = JSON.parse(saved);
        const plain = stripHtml(parsed.content || '');
        const previewBlog: Blog = {
          _id: 'preview',
          title: parsed.title || 'Untitled Blog',
          content: parsed.content || '',
          image: parsed.image || '',
          ogImage: parsed.ogImage || parsed.image || '',
          category: parsed.category || 'typing-tips',
          tags: parsed.tags || [],
          readTime: parsed.readTime || Math.max(1, Math.ceil(plain.split(/\s+/).filter(Boolean).length / 200)),
          views: 0,
          likes: 0,
          author: parsed.author || 'TypingHub Editorial',
          createdAt: parsed.createdAt || new Date().toISOString(),
          updatedAt: parsed.createdAt || new Date().toISOString()
        };
        setBlog(previewBlog);
        setComments([]);
        fetchRelatedBlogs(previewBlog);
      } else {
        setError('No preview data found. Please trigger preview from the admin dashboard.');
      }
    } catch (err) {
      setError('Failed to load preview data.');
    } finally {
      setLoading(false);
    }
  };

  const trackBlogView = async (blogId: string) => {
    const sessionKey = `viewed_blog_${blogId}`;
    if (sessionStorage.getItem(sessionKey)) {
      return;
    }
    try {
      const response = await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blogId}/view`, {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer
      });
      if (response.data?.views !== undefined) {
        setBlog(prev => prev ? { ...prev, views: response.data.views } : null);
        sessionStorage.setItem(sessionKey, 'true');
      }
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

  const checkIfBlogIsLiked = (blogData: any) => {
    const savedLikedBlogs = localStorage.getItem('likedBlogs');
    if (savedLikedBlogs) {
      try {
        const parsed = JSON.parse(savedLikedBlogs);
        if (Array.isArray(parsed)) {
          const isLiked = parsed.includes(blogData._id) || (blogData.slug && parsed.includes(blogData.slug));
          setLiked(isLiked);
        }
      } catch (err) {}
    }
  };

  const checkIfLiked = (blogIdentifier: string) => {
    const savedLikedBlogs = localStorage.getItem('likedBlogs');
    if (savedLikedBlogs) {
      try {
        const parsed = JSON.parse(savedLikedBlogs);
        if (Array.isArray(parsed)) {
          setLiked(parsed.includes(blogIdentifier));
        }
      } catch (err) {}
    }
  };

  const fetchRelatedBlogs = async (currentBlog: Blog) => {
    try {
      const allBlogs: Blog[] = [];
      let page = 1;
      let hasMorePages = true;
      while (hasMorePages && page <= 20) {
        const response = await axios.get(`${API_CONFIG.BASE_URL}/blogs?limit=100&page=${page}`);
        const batch = Array.isArray(response.data) ? response.data : (response.data?.blogs || []);
        allBlogs.push(...batch);
        hasMorePages = Boolean(response.data?.hasMore);
        page += 1;
      }
      const related = allBlogs
        .filter((b: Blog) => b._id !== currentBlog._id)
        .sort((a: Blog, b: Blog) => {
          const aMatch = a.category === currentBlog.category ? 0 : 1;
          const bMatch = b.category === currentBlog.category ? 0 : 1;
          return aMatch - bMatch;
        })
        .slice(0, 4);
      setRelatedBlogs(related);
    } catch (err) {
      console.error('Error fetching related blogs:', err);
    }
  };

  const toggleLike = async () => {
    if (!blog) return;
    if (blog._id === 'preview') {
      alert('Likes are disabled in preview mode.');
      return;
    }
    try {
      const isCurrentlyLiked = liked;
      const action = isCurrentlyLiked ? 'unlike' : 'like';

      // Immediate Optimistic UI Feedback
      setLiked(!isCurrentlyLiked);
      setBlog(prev => prev ? { 
        ...prev, 
        likes: Math.max(0, (prev.likes || 0) + (isCurrentlyLiked ? -1 : 1)) 
      } : null);

      const response = await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blog._id}/like`, {
        action,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });

      if (response.data?.likes !== undefined) {
        setBlog(prev => prev ? { ...prev, likes: response.data.likes } : null);
      }

      let saved: string[] = [];
      try {
        saved = JSON.parse(localStorage.getItem('likedBlogs') || '[]');
        if (!Array.isArray(saved)) saved = [];
      } catch { saved = []; }

      const updatedSet = new Set(saved);
      if (isCurrentlyLiked) {
        updatedSet.delete(blog._id);
        if (blog.slug) updatedSet.delete(blog.slug);
      } else {
        updatedSet.add(blog._id);
        if (blog.slug) updatedSet.add(blog.slug);
      }
      localStorage.setItem('likedBlogs', JSON.stringify(Array.from(updatedSet)));
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const shareBlog = (platform: string) => {
    if (!blog) return;
    const url = `${window.location.origin}/blog/${blog.slug || blog._id}`;
    const title = blog.title;
    const text = stripHtml(blog.content).substring(0, 100) + '...';

    let shareUrl = '';
    switch (platform) {
      case 'whatsapp': shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title}\n\n${text}\n\n${url}`)}`; break;
      case 'facebook': shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`; break;
      case 'twitter': shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`; break;
      case 'telegram': shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`; break;
      default: return;
    }
    window.open(shareUrl, '_blank', 'width=600,height=450');
  };

  const copyLink = async () => {
    if (!blog) return;
    const url = `${window.location.origin}/blog/${blog.slug || blog._id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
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
    if (blog._id === 'preview') {
      alert('Comments are disabled in preview mode.');
      return;
    }
    setCommentSubmitting(true);
    setCommentMessage('');
    try {
      await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blog._id}/comments`, {
        user: commentForm.user.trim(),
        email: commentForm.email.trim(),
        text: commentForm.text.trim()
      });
      setCommentMessage('Comment submitted successfully!');
      setCommentForm({ user: '', email: '', text: '' });
      fetchComments(blog._id);
    } catch (err: any) {
      setCommentMessage(err.response?.data?.message || 'Failed to submit comment');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const scrollToHeading = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (navSearch.trim()) {
      navigate(`/blog?search=${encodeURIComponent(navSearch.trim())}`);
    }
  };

  if (loading) {
    return (
      <main id="blog-page" className="main-content individual-blog-page">
        <div className="ind-loading-box">
          <FontAwesomeIcon icon={faSpinner} spin className="ind-spinner" />
          <p>Loading Article...</p>
        </div>
      </main>
    );
  }

  if (error || !blog) {
    return (
      <main id="blog-page" className="main-content individual-blog-page">
        <Helmet>
          <title>{notFound ? 'Article Not Found' : 'Article Temporarily Unavailable'} - TypingHub Blog</title>
          {notFound && <meta name="robots" content="noindex, nofollow" />}
        </Helmet>
        <div className="ind-error-box">
          <h2>{notFound ? 'Article Not Found' : 'Article Temporarily Unavailable'}</h2>
          <p>{error || 'The blog article you are looking for does not exist.'}</p>
          {!notFound && id && (
            <button onClick={() => fetchBlog(id)} className="ind-back-btn">Try Again</button>
          )}
          <button onClick={() => navigate('/blog')} className="ind-back-btn">
            <FontAwesomeIcon icon={faArrowLeft} /> Back to Articles
          </button>
        </div>
      </main>
    );
  }

  const seoTitle = blog.metaTitle || blog.title;
  const seoDescription = blog.metaDescription || stripHtml(blog.content).substring(0, 160);
  const seoImage = blog.ogImage || blog.image;
  const isPreview = blog._id === 'preview';
  const publicUrl = `${window.location.origin}/blog/${blog.slug || blog._id}`;

  return (
    <main id="blog-page" className="main-content individual-blog-page">
      <Helmet>
        <title>{seoTitle} - TypingHub Blog</title>
        <meta name="description" content={seoDescription} />
        <meta name="keywords" content={blog.tags?.join(', ') || 'typing practice, SSC CGL, RRB NTPC'} />
        <meta name="robots" content={isPreview ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        {seoImage && <meta property="og:image" content={publicMediaUrl(seoImage)} />}
        {!isPreview && <meta property="og:url" content={publicUrl} />}
        <meta property="og:type" content="article" />
        {!isPreview && <link rel="canonical" href={publicUrl} />}
      </Helmet>

      {blog._id === 'preview' && (
        <div style={{
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          color: '#ffffff',
          padding: '12px 20px',
          fontWeight: 700,
          textAlign: 'center',
          fontSize: '14.5px',
          letterSpacing: '0.5px',
          boxShadow: '0 2px 10px rgba(217, 119, 6, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          position: 'sticky',
          top: 0,
          zIndex: 1000
        }}>
          📝 DRAFT PREVIEW — This is how your article will look on the live site
        </div>
      )}

      {/* Reading Progress Bar */}
      <div className="reading-progress-bar" style={{ width: `${readingProgress}%` }} />

      <div className="blog-store-header-wrap">
        {/* ── TOP NAVIGATION & SEARCH STRIP ── */}
        <div className="blog-top-bar">
          <div className="blog-top-bar-inner">
            <div className="blog-location-box clickable" onClick={() => navigate('/blog')} title="Back to Blog Home">
              <FontAwesomeIcon icon={faGraduationCap} className="blog-location-icon" />
              <div className="blog-location-text">
                <span className="blog-subtext">TypingHub Knowledge Hub</span>
                <strong className="blog-maintext">Exam Guides &amp; Speed Hacks</strong>
              </div>
            </div>

            <form onSubmit={handleNavSearchSubmit} className="blog-search-container">
              <select
                className="blog-category-dropdown"
                value={blog.category || 'all'}
                onChange={(e) => navigate(`/blog?category=${e.target.value}`)}
                aria-label="Select article category"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Search articles — SSC CGL, RRB NTPC, Net WPM Formula, Krutidev, Accuracy Tips..."
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                className="blog-search-input"
              />

              <button type="submit" className="blog-search-submit-btn" title="Search Articles">
                <FontAwesomeIcon icon={faSearch} />
              </button>
            </form>

            {/* Right: Spacer to center the search bar perfectly */}
            <div className="blog-top-bar-spacer"></div>
          </div>
        </div>

        {/* ── CATEGORY NAVIGATION BAR ── */}
        <div className="blog-category-bar">
          <div className="blog-category-bar-inner">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => navigate(`/blog?category=${cat.id}`)}
                className={`blog-cat-tab ${blog.category === cat.id ? 'active' : ''}`}
              >
                <span className="blog-cat-emoji">{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="blog-main-content">
        
        {/* Breadcrumbs & Back Bar */}
        <div className="blog-toolbar">
          <div className="blog-breadcrumb">
            <Link to="/"><FontAwesomeIcon icon={faHome} /> Home</Link>
            <FontAwesomeIcon icon={faChevronRight} className="breadcrumb-sep" />
            <Link to="/blog"><FontAwesomeIcon icon={faNewspaper} /> Blog</Link>
            <FontAwesomeIcon icon={faChevronRight} className="breadcrumb-sep" />
            <span className="breadcrumb-current">{blog.title}</span>
          </div>

          <button onClick={() => navigate('/blog')} className="blog-retry-btn">
            <FontAwesomeIcon icon={faArrowLeft} /> All Articles
          </button>
        </div>

        {/* 2-Column Article Grid */}
        <div className="ind-layout-grid">
          
          {/* LEFT / MAIN COLUMN (Article Content) */}
          <div className="ind-article-column">
            <article id="individual-blog-page" className="ind-article-card">
              <div className="ind-header-meta">
                <span className="ind-cat-pill">{blog.category?.replace('-', ' ').toUpperCase()}</span>
                <span className="ind-meta-item"><FontAwesomeIcon icon={faClock} /> {blog.readTime || 4} min read</span>
                <span className="ind-meta-item"><FontAwesomeIcon icon={faEye} /> {blog.views?.toLocaleString() || 0} views</span>
              </div>

              {/* BOLD MAIN TITLE (24px) */}
              <h1 className="ind-title">{blog.title}</h1>

              <div className="ind-author-bar">
                <div className="ind-author-info">
                  <div className="ind-author-avatar">
                    <FontAwesomeIcon icon={faUser} />
                  </div>
                  <div>
                    <span className="ind-author-name">{blog.author || 'TypingHub Editorial'}</span>
                    <span className="ind-publish-date">
                      <FontAwesomeIcon icon={faCalendar} /> {new Date(blog.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                  </div>
                </div>

                <div className="ind-quick-actions">
                  <button className={`ind-action-btn ${liked ? 'liked' : ''}`} onClick={toggleLike} title="Like Article">
                    <FontAwesomeIcon icon={faHeart} />
                    <span>{blog.likes || 0}</span>
                  </button>
                </div>
              </div>

              {/* Cover Image Box */}
              {blog.image && (
                <div className="ind-cover-box">
                  <img src={publicMediaUrl(blog.image)} alt={blog.title} className="ind-cover-img" fetchPriority="high" />
                </div>
              )}

              {/* Table of Contents (H1 & H2 main sections only) */}
              {tocItems.length > 0 && (
                <div className="ind-toc-card">
                  <div className="ind-toc-header" onClick={() => setShowToc(!showToc)}>
                    <span><FontAwesomeIcon icon={faList} /> Table of Contents ({tocItems.length} Key Sections)</span>
                    <span>{showToc ? '▲' : '▼'}</span>
                  </div>
                  {showToc && (
                    <div className="ind-toc-list">
                      {tocItems.map((item) => (
                        <a key={item.id} href={`#${item.id}`} onClick={(e) => { e.preventDefault(); scrollToHeading(item.id); }} className={`ind-toc-item level-${item.level}`}>
                          • {item.text}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Article Content Body — Guaranteed No Horizontal Overflow & Copy-Protected */}
              <div 
                ref={contentRef}
                className="ind-article-body prevent-copy-select"
                dangerouslySetInnerHTML={{ __html: processBlogContent(blog.content) }}
                onCopy={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              />

              {/* Tags */}
              {blog.tags && blog.tags.length > 0 && (
                <div className="ind-tags-bar">
                  <span className="ind-tags-label">Tags:</span>
                  {blog.tags.map((tag, idx) => (
                    <span key={idx} className="ind-tag-pill">#{tag}</span>
                  ))}
                </div>
              )}

              {/* Bottom Interactive Engagement Bar */}
              <div className="ind-bottom-engagement-bar">
                <div className="ind-engagement-left">
                  <button 
                    className={`ind-action-btn ${liked ? 'liked' : ''}`} 
                    onClick={toggleLike}
                    title={liked ? 'Unlike Article' : 'Like Article'}
                  >
                    <FontAwesomeIcon icon={faHeart} />
                    <span>{blog.likes || 0}</span>
                  </button>
                </div>
                <div className="ind-engagement-right">
                  <span className="ind-meta-item views-badge">
                    <FontAwesomeIcon icon={faEye} /> <strong>{blog.views?.toLocaleString() || 0}</strong>
                  </span>
                </div>
              </div>

              {/* Share Toolbar */}
              <div className="ind-share-toolbar">
                <div className="ind-share-left">
                  <span className="ind-share-title">Share Article:</span>
                  <div className="ind-social-btns">
                    <button className="ind-social-btn whatsapp" onClick={() => shareBlog('whatsapp')} title="Share on WhatsApp">
                      <FontAwesomeIcon icon={faWhatsapp} />
                    </button>
                    <button className="ind-social-btn facebook" onClick={() => shareBlog('facebook')} title="Share on Facebook">
                      <FontAwesomeIcon icon={faFacebook} />
                    </button>
                    <button className="ind-social-btn twitter" onClick={() => shareBlog('twitter')} title="Share on Twitter">
                      <FontAwesomeIcon icon={faTwitter} />
                    </button>
                    <button className="ind-social-btn telegram" onClick={() => shareBlog('telegram')} title="Share on Telegram">
                      <FontAwesomeIcon icon={faTelegram} />
                    </button>
                  </div>
                </div>
                <button className={`ind-copy-btn ${copied ? 'copied' : ''}`} onClick={copyLink}>
                  <FontAwesomeIcon icon={copied ? faCheck : faCopy} /> {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>

            </article>

            <div className="th-scope">
            <section className="ind-comments-card">
              <div className="ind-comments-header">
                <h3 className="ind-comments-heading">
                  <FontAwesomeIcon icon={faComments} className="ind-comments-icon" aria-hidden="true" />
                  <span>Community Discussion</span>
                  <span className="ind-comment-count-badge">{comments.length}</span>
                </h3>
                <p className="ind-comments-subtext">
                  Ask a doubt or share how this guide helped your exam prep.
                </p>
              </div>

              <form onSubmit={handleCommentSubmit} className="ind-comment-form">
                <div className="ind-form-row">
                  <input
                    type="text"
                    placeholder="Your Name *"
                    value={commentForm.user}
                    onChange={(e) => setCommentForm({ ...commentForm, user: e.target.value })}
                    required
                  />
                  <input
                    type="email"
                    placeholder="Your Email (optional)"
                    value={commentForm.email}
                    onChange={(e) => setCommentForm({ ...commentForm, email: e.target.value })}
                  />
                </div>
                <textarea
                  placeholder="Share your thoughts or ask a question about this topic..."
                  value={commentForm.text}
                  onChange={(e) => setCommentForm({ ...commentForm, text: e.target.value })}
                  required
                  rows={2}
                />
                <div className="ind-comment-submit-row">
                  <button type="submit" disabled={commentSubmitting} className="th-btn th-btn--primary ind-comment-submit-btn">
                    <FontAwesomeIcon icon={commentSubmitting ? faSpinner : faPaperPlane} spin={commentSubmitting} />
                    <span>{commentSubmitting ? 'Posting...' : 'Post Comment'}</span>
                  </button>
                  {commentMessage && <p className="ind-comment-msg">{commentMessage}</p>}
                </div>
              </form>

              <div className="ind-comments-list">
                {comments.length === 0 ? (
                  <p className="ind-no-comments">No comments yet. Start the conversation!</p>
                ) : (
                  comments.map(c => (
                    <div key={c._id} className="ind-comment-item">
                      <div className="ind-avatar-circle">{c.user.charAt(0).toUpperCase()}</div>
                      <div className="ind-comment-content">
                        <div className="ind-comment-meta">
                          <strong className="ind-comment-user">{c.user}</strong>
                          <span className="ind-comment-time">{new Date(c.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        </div>
                        <p className="ind-comment-text">{c.text}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
            </div>

          </div>

          {/* ── STICKY PROMOTIONAL & INTERNAL LINKING SIDEBAR COLUMN ── */}
          <aside className="ind-sidebar-column">
            
            {/* 1. GOVT EXAM SIMULATION WIDGET */}
            <div className="ind-widget-card promo-widget exam-promo" onClick={() => navigate('/exam-wise-test')}>
              <div className="promo-header">
                <div className="promo-icon-box exam"><FontAwesomeIcon icon={faBuilding} /></div>
                <div>
                  <h4>Govt Exam Test Simulator</h4>
                  <span className="promo-sub">SSC CGL, RRB NTPC &amp; Court Rules</span>
                </div>
              </div>
              <p className="ind-widget-text">
                Practice real exam passages with exact timer, backspace evaluation, and live WPM calculation.
              </p>
              <div className="promo-exam-pills">
                <span className="p-pill">SSC CGL DEST</span>
                <span className="p-pill">RRB NTPC</span>
                <span className="p-pill">High Court</span>
                <span className="p-pill">CPCT</span>
              </div>
              <button className="ind-cta-btn promo-btn">
                Start Exam Test <FontAwesomeIcon icon={faChevronRight} />
              </button>
            </div>

            {/* 2. TYPING MASTERCLASS COURSE WIDGET */}
            <div className="ind-widget-card promo-widget course-promo" onClick={() => navigate('/typing-course')}>
              <div className="promo-header">
                <div className="promo-icon-box course"><FontAwesomeIcon icon={faGraduationCap} /></div>
                <div>
                  <h4>Complete Typing Masterclass</h4>
                  <span className="promo-sub">0 to 70+ WPM Guided Course</span>
                </div>
              </div>
              <p className="ind-widget-text">
                Learn 10-finger touch typing from scratch with step-by-step finger position drills &amp; speed hacks.
              </p>
              <button className="ind-cta-btn promo-btn course">
                Explore Typing Course <FontAwesomeIcon icon={faChevronRight} />
              </button>
            </div>

            {/* 3. WPM CERTIFICATE TEST WIDGET */}
            <div className="ind-widget-card promo-widget cert-promo" onClick={() => navigate('/typing-certificate-test')}>
              <div className="promo-header">
                <div className="promo-icon-box cert"><FontAwesomeIcon icon={faAward} /></div>
                <div>
                  <h4>Official Speed Certificate</h4>
                  <span className="promo-sub">ISO-Standard WPM Verification</span>
                </div>
              </div>
              <p className="ind-widget-text">
                Claim a shareable, official WPM &amp; accuracy certificate for your job applications &amp; resume.
              </p>
              <button className="ind-cta-btn promo-btn cert">
                Get Certificate <FontAwesomeIcon icon={faChevronRight} />
              </button>
            </div>

            {/* 4. CUSTOM TEST CREATOR WIDGET */}
            <div className="ind-widget-card promo-widget custom-promo" onClick={() => navigate('/create-test')}>
              <div className="promo-header">
                <div className="promo-icon-box custom"><FontAwesomeIcon icon={faSlidersH} /></div>
                <div>
                  <h4>Custom Test Builder</h4>
                  <span className="promo-sub">Practice Your Own Passages</span>
                </div>
              </div>
              <p className="ind-widget-text">
                Paste any custom text, PDF notes, or legal passages to create a personalized timed typing test.
              </p>
              <button className="ind-cta-btn promo-btn custom">
                Create Custom Test <FontAwesomeIcon icon={faChevronRight} />
              </button>
            </div>

            {/* 5. TYPEGEAR STORE WIDGET */}
            <div className="ind-widget-card promo-widget store-promo" onClick={() => navigate('/typegear')}>
              <div className="promo-header">
                <div className="promo-icon-box store"><FontAwesomeIcon icon={faShoppingBag} /></div>
                <div>
                  <h4>TypeGear Hardware Shop</h4>
                  <span className="promo-sub">Mechanical Keyboards &amp; Gear</span>
                </div>
              </div>
              <p className="ind-widget-text">
                Shop precision mechanical keyboards, custom switches, and wrist rests curated for peak speed.
              </p>
              <button className="ind-cta-btn promo-btn store">
                Explore TypeGear <FontAwesomeIcon icon={faChevronRight} />
              </button>
            </div>

            {/* Related Articles — Rendered as Individual Standalone Promo Cards */}
            {relatedBlogs.map(item => (
              <div 
                key={item._id} 
                className="ind-widget-card promo-widget article-promo" 
                onClick={() => navigate(`/blog/${item.slug || item._id}`)}
              >
                <div className="promo-header">
                  <div className="promo-icon-box cert"><FontAwesomeIcon icon={faNewspaper} /></div>
                  <div>
                    <h4 className="ind-related-card-title">{item.title}</h4>
                    <span className="promo-sub"><FontAwesomeIcon icon={faClock} /> {item.readTime || 4} min read</span>
                  </div>
                </div>
                {item.image && (
                  <div className="ind-related-card-img-box">
                    <img src={publicMediaUrl(item.image)} alt="" aria-hidden="true" className="ind-related-card-img" loading="lazy" decoding="async" />
                  </div>
                )}
                <button className="ind-cta-btn promo-btn cert" style={{ marginTop: '8px' }}>
                  Read Full Article <FontAwesomeIcon icon={faChevronRight} />
                </button>
              </div>
            ))}

          </aside>

        </div>

        <div className="th-scope">
        <section className="ind-ecosystem-banner" aria-labelledby="blog-eco-heading">
          <div className="ind-eco-header">
            <h2 className="ind-eco-heading" id="blog-eco-heading">
              <FontAwesomeIcon icon={faRocket} className="ind-eco-icon" aria-hidden="true" />
              <span>Explore TypingHub Learning &amp; Exam Ecosystem</span>
            </h2>
            <p className="ind-eco-subtext">
              The same practice tools as Home, Typing Test and Exam Wise Test.
            </p>
          </div>
          <div className="ind-eco-grid">
            <Link to="/exam-wise-test" className="ind-eco-card blue">
              <div className="ind-eco-card-accent-bar"></div>
              <div className="th-icon blue"><FontAwesomeIcon icon={faBuilding} aria-hidden="true" /></div>
              <h3>Govt Exam Simulators</h3>
              <p>Practice SSC CGL DEST, RRB NTPC, &amp; High Court test interface with official timer.</p>
              <span className="th-btn th-btn--sm th-btn--soft th-btn--block">Practice Exams</span>
            </Link>
            <Link to="/typing-course" className="ind-eco-card green">
              <div className="ind-eco-card-accent-bar"></div>
              <div className="th-icon green"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /></div>
              <h3>Typing Masterclass</h3>
              <p>Guided 10-finger touch typing course from 0 to 70+ WPM with finger placement drills.</p>
              <span className="th-btn th-btn--sm th-btn--soft th-btn--block">Start Course</span>
            </Link>
            <Link to="/typing-certificate-test" className="ind-eco-card orange">
              <div className="ind-eco-card-accent-bar"></div>
              <div className="th-icon orange"><FontAwesomeIcon icon={faAward} aria-hidden="true" /></div>
              <h3>WPM Speed Certificate</h3>
              <p>Claim your official ISO-standard TypingHub speed &amp; accuracy certificate.</p>
              <span className="th-btn th-btn--sm th-btn--soft th-btn--block">Get Certificate</span>
            </Link>
            <Link to="/create-test" className="ind-eco-card purple">
              <div className="ind-eco-card-accent-bar"></div>
              <div className="th-icon purple"><FontAwesomeIcon icon={faSlidersH} aria-hidden="true" /></div>
              <h3>Custom Test Creator</h3>
              <p>Paste any custom passage or govt PDF text to build personalized timed tests.</p>
              <span className="th-btn th-btn--sm th-btn--soft th-btn--block">Create Test</span>
            </Link>
          </div>
        </section>
        </div>
      </div>
    </main>
  );
};

export default IndividualBlog;
