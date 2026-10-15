import React, { useEffect, useState, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import DOMPurify from 'dompurify';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faWhatsapp, 
  faFacebook, 
  faTwitter, 
  faTelegram 
} from '@fortawesome/free-brands-svg-icons';
import { 
  faSearch, 
  faClock, 
  faUser, 
  faCalendar, 
  faEye, 
  faHeart,
  faChevronDown,
  faChevronUp,
  faChevronLeft,
  faChevronRight,
  faCopy,
  faCheck,
  faStar,
  faBook,
  faGraduationCap,
  faBookmark as faBookmarkSolid,
  faFire
} from '@fortawesome/free-solid-svg-icons';
import { faBookmark as faBookmarkRegular } from '@fortawesome/free-regular-svg-icons';
import '../styles/th-system.css';
import './Blog.css';
import { API_CONFIG } from '../config/api';
import BlogCover from '../components/common/BlogCover';
import AdSlot from '../components/common/AdSlot';

interface Blog {
  _id: string;
  title: string;
  content: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
  category?: string;
  tags?: string[];
  readTime?: number;
  views?: number;
  likes?: number;
  featured?: boolean;
  slug?: string;
}

const Blog: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<Blog[]>([]);
  const [featuredBlogs, setFeaturedBlogs] = useState<Blog[]>([]);
  // Starts true: the first page is always being fetched on arrival.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedBlogs, setExpandedBlogs] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [blogsPerPage] = useState(6);
  const [hasMore, setHasMore] = useState(true);
  // Article pages link here with ?category= and ?search= (breadcrumb, topic
  // tags, strip search), so the list starts from — and follows — the URL.
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get('category') || 'all';
  const urlSearch = (searchParams.get('search') || '').slice(0, 80);
  const [searchTerm, setSearchTerm] = useState(urlSearch);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [sortBy, setSortBy] = useState('latest');
  const [observerTarget, setObserverTarget] = useState<HTMLDivElement | null>(null);
  const [copiedBlogId, setCopiedBlogId] = useState<string | null>(null);
  const [likedBlogs, setLikedBlogs] = useState<Set<string>>(new Set());
  const [viewedBlogs, setViewedBlogs] = useState<Set<string>>(new Set());
  const [bookmarkedBlogs, setBookmarkedBlogs] = useState<Set<string>>(new Set());

  const featuredSliderRef = React.useRef<HTMLDivElement>(null);
  const [isHoveringFeatured, setIsHoveringFeatured] = useState(false);

  const scrollFeaturedSlider = (direction: 'left' | 'right') => {
    if (featuredSliderRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      featuredSliderRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (isHoveringFeatured || featuredBlogs.length === 0) return;
    const autoScrollTimer = setInterval(() => {
      if (featuredSliderRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = featuredSliderRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          featuredSliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          featuredSliderRef.current.scrollBy({ left: 350, behavior: 'smooth' });
        }
      }
    }, 4000);
    return () => clearInterval(autoScrollTimer);
  }, [isHoveringFeatured, featuredBlogs]);

  const navigate = useNavigate();

  useEffect(() => {
    setSelectedCategory(urlCategory);
    setSearchTerm(urlSearch);
  }, [urlCategory, urlSearch]);

  const chooseCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
    const next = new URLSearchParams();
    if (categoryId && categoryId !== 'all') next.set('category', categoryId);
    if (searchTerm.trim()) next.set('search', searchTerm.trim());
    setSearchParams(next, { replace: true });
  };

  const categories = [
    { id: 'all', name: 'All Articles', icon: '📚' },
    { id: 'typing-tips', name: 'Typing Tips & Tricks', icon: '⌨️' },
    { id: 'speed-accuracy', name: 'Speed & Accuracy', icon: '⚡' },
    { id: 'learn-typing', name: 'Learn Typing', icon: '🎓' },
    { id: 'practice-drills', name: 'Practice & Drills', icon: '🎯' },
    { id: 'test-exam-guide', name: 'Test & Exam Guide', icon: '📝' },
    { id: 'motivation-challenges', name: 'Motivation & Challenges', icon: '🔥' }
  ];

  const sortOptions = [
    { id: 'latest', name: 'Latest Published', icon: '🕒' },
    { id: 'popular', name: 'Most Liked', icon: '🔥' },
    { id: 'most-read', name: 'Most Viewed', icon: '👁️' }
  ];

  useEffect(() => {
    fetchBlogs();
    try {
      const saved = localStorage.getItem('likedBlogs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setLikedBlogs(new Set(parsed));
        }
      }
    } catch (e) {}
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    if (!observerTarget) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMoreBlogs();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(observerTarget);
    return () => observer.disconnect();
  }, [observerTarget, hasMore, loading]);

  // Filter and sort blogs
  useEffect(() => {
    let filtered = [...blogs];

    if (searchTerm) {
      filtered = filtered.filter(blog =>
        blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        blog.content.replace(/<[^>]+>/g, '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (blog.tags && blog.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(blog => blog.category === selectedCategory);
    }

    switch (sortBy) {
      case 'latest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'popular':
        filtered.sort((a, b) => (b.likes || 0) - (a.likes || 0));
        break;
      case 'most-read':
        filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      default:
        break;
    }

    setFilteredBlogs(filtered);
    setCurrentPage(1);
    setHasMore(filtered.length > blogsPerPage);
  }, [blogs, searchTerm, selectedCategory, sortBy, blogsPerPage]);

  // Fetch blogs from API
  const fetchBlogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const blogList: Blog[] = [];
      let page = 1;
      let hasMorePages = true;
      while (hasMorePages && page <= 20) {
        const response = await axios.get(`${API_CONFIG.BASE_URL}/blogs?limit=100&page=${page}&_t=${Date.now()}`);
        const batch = Array.isArray(response.data) ? response.data : (response.data?.blogs || []);
        blogList.push(...batch);
        hasMorePages = Boolean(response.data?.hasMore);
        page += 1;
      }
      setBlogs(blogList);
      setFeaturedBlogs(blogList.filter((blog: Blog) => blog.featured));
    } catch (err: any) {
      console.error('Error fetching blogs:', err);
      if (err.code === 'ERR_NETWORK') {
        setError('Unable to connect to the server. Showing offline guides.');
      } else {
        setError('Failed to fetch articles. Please click retry.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMoreBlogs = useCallback(() => {
    if (loading || !hasMore) return;
    setCurrentPage(prev => prev + 1);
    setHasMore(filteredBlogs.length > currentPage * blogsPerPage);
  }, [loading, hasMore, filteredBlogs.length, currentPage, blogsPerPage]);

  const toggleBlogExpansion = (blogId: string) => {
    setExpandedBlogs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(blogId)) {
        newSet.delete(blogId);
      } else {
        newSet.add(blogId);
      }
      return newSet;
    });
  };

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

  const truncateContent = (content: string, title?: string, maxLines: number = 3): string => {
    let plainText = stripHtml(content).trim();
    if (title && plainText.toLowerCase().startsWith(title.trim().toLowerCase())) {
      plainText = plainText.substring(title.length).trim();
    }
    const maxChars = maxLines * 70;
    if (plainText.length <= maxChars) return plainText;

    let truncated = plainText.substring(0, maxChars);
    const lastSpaceIndex = truncated.lastIndexOf(' ');
    if (lastSpaceIndex > 0) {
      truncated = truncated.substring(0, lastSpaceIndex);
    }
    truncated = truncated.replace(/[,;:\-\s]+$/, '');
    return truncated + '...';
  };

  const isContentTruncated = (content: string, maxLines: number = 5): boolean => {
    const plainText = stripHtml(content);
    return plainText.length > maxLines * 80;
  };

  const getBlogUrl = (blog: Blog) => `/blog/${blog.slug || blog._id}`;

  const shareBlog = (blog: Blog, platform: string) => {
    const url = `${window.location.origin}${getBlogUrl(blog)}`;
    const title = blog.title;
    const text = stripHtml(blog.content).substring(0, 100) + '...';
    let shareUrl = '';
    switch (platform) {
      case 'whatsapp': shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title}\n\n${text}\n\n${url}`)}`; break;
      case 'facebook': shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`; break;
      case 'twitter': shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`; break;
      case 'telegram': shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`; break;
      default: return;
    }
    window.open(shareUrl, '_blank', 'width=600,height=400');
  };

  const copyBlogLink = async (blog: Blog) => {
    const blogUrl = `${window.location.origin}${getBlogUrl(blog)}`;
    try {
      await navigator.clipboard.writeText(blogUrl);
      setCopiedBlogId(blog._id);
      setTimeout(() => setCopiedBlogId(null), 2000);
    } catch {
      setCopiedBlogId(blog._id);
      setTimeout(() => setCopiedBlogId(null), 2000);
    }
  };

  const trackBlogView = async (blogId: string) => {
    if (viewedBlogs.has(blogId)) return;
    try {
      await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blogId}/view`);
      setViewedBlogs(prev => new Set([...Array.from(prev), blogId]));
    } catch {}
  };

  const toggleBlogLike = async (blogId: string) => {
    try {
      const targetBlog = blogs.find(b => b._id === blogId || b.slug === blogId);
      const actualBlogId = targetBlog ? targetBlog._id : blogId;
      const actualSlug = targetBlog?.slug;

      const isLiked = likedBlogs.has(actualBlogId) || (actualSlug ? likedBlogs.has(actualSlug) : false);
      const action = isLiked ? 'unlike' : 'like';

      // 1. Immediate Optimistic Update for instant feedback
      setLikedBlogs(prev => {
        const newSet = new Set(prev);
        if (isLiked) {
          newSet.delete(actualBlogId);
          if (actualSlug) newSet.delete(actualSlug);
        } else {
          newSet.add(actualBlogId);
          if (actualSlug) newSet.add(actualSlug);
        }
        localStorage.setItem('likedBlogs', JSON.stringify(Array.from(newSet)));
        return newSet;
      });

      setBlogs(prev => prev.map(b => {
        if (b._id === actualBlogId || (actualSlug && b.slug === actualSlug)) {
          const current = b.likes || 0;
          return { ...b, likes: isLiked ? Math.max(0, current - 1) : current + 1 };
        }
        return b;
      }));

      // 2. Network Request
      const response = await axios.post(`${API_CONFIG.BASE_URL}/blogs/${actualBlogId}/like`, {
        action,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });

      if (response.data?.likes !== undefined) {
        setBlogs(prev => prev.map(b => (b._id === actualBlogId || (actualSlug && b.slug === actualSlug)) ? { ...b, likes: response.data.likes } : b));
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const toggleBookmark = (blogId: string) => {
    setBookmarkedBlogs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(blogId)) { newSet.delete(blogId); } else { newSet.add(blogId); }
      localStorage.setItem('bookmarkedBlogs', JSON.stringify(Array.from(newSet)));
      return newSet;
    });
  };

  useEffect(() => {
    const savedLiked = localStorage.getItem('likedBlogs');
    if (savedLiked) { try { setLikedBlogs(new Set(JSON.parse(savedLiked))); } catch {} }
    const savedBookmarks = localStorage.getItem('bookmarkedBlogs');
    if (savedBookmarks) { try { setBookmarkedBlogs(new Set(JSON.parse(savedBookmarks))); } catch {} }
  }, []);

  useEffect(() => {
    if (blogs.length > 0) blogs.forEach(b => trackBlogView(b._id));
  }, [blogs]);

  const getRelatedBlogs = (currentBlog: Blog) => {
    return blogs.filter(b => b._id !== currentBlog._id && b.category === currentBlog.category).slice(0, 3);
  };

  // The prerendered snapshot lists every article so crawlers reach posts that
  // visitors load by scrolling; /blog is not hydrated, so this cannot mismatch.
  const isSnapshot = typeof navigator !== 'undefined' && navigator.webdriver === true;
  const currentBlogs = isSnapshot ? filteredBlogs : filteredBlogs.slice(0, currentPage * blogsPerPage);

  return (
    <main id="blog-page" className="main-content">
      <Helmet>
        <title>Typing Tips, SSC/RRB Exam Guides &amp; Speed Hacks — TypingHub Blog</title>
        <meta name="description" content="Explore expert typing speed guides, SSC CGL DEST rules, RRB NTPC formulas, Hindi Krutidev/Mangal tutorials, and aspirant success stories on TypingHub Blog." />
        <meta name="keywords" content="typing test blog, SSC typing guide, RRB typing speed, Net WPM formula, Hindi Krutidev tips, TypingHub articles" />
        <link rel="canonical" href="https://typinghub.in/blog" />
      </Helmet>

      {/* ── TypeGear-Style Knowledge Hub Header ── */}
      <div className="blog-store-header-wrap">
        <div className="blog-top-bar">
          <div className="blog-top-bar-inner">
            
            {/* Left: Info Widget */}
            <div className="blog-location-box" title="TypingHub Learning Center">
              <FontAwesomeIcon icon={faGraduationCap} className="blog-location-icon" />
              <div className="blog-location-text">
                <span className="blog-subtext">TypingHub Knowledge Hub</span>
                <h1 className="blog-maintext">Exam Guides &amp; Speed Hacks</h1>
              </div>
            </div>

            {/* Center: Integrated Merged Search Bar with Category Selector */}
            <div className="blog-search-container">
              <select 
                className="blog-category-dropdown"
                value={selectedCategory}
                onChange={(e) => chooseCategory(e.target.value)}
                aria-label="Select article category"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Search articles — SSC CGL, RRB NTPC, Net WPM Formula, Krutidev, Accuracy Tips..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="blog-search-input"
              />

              {searchTerm && (
                <button className="blog-clear-search" aria-label="Clear search" onClick={() => {
                  setSearchTerm('');
                  if (searchParams.has('search')) {
                    const next = new URLSearchParams(searchParams);
                    next.delete('search');
                    setSearchParams(next, { replace: true });
                  }
                }}>×</button>
              )}

              <button className="blog-search-submit-btn" title="Search Articles">
                <FontAwesomeIcon icon={faSearch} />
              </button>
            </div>

            {/* Right: Spacer to center the search bar perfectly */}
            <div className="blog-top-bar-spacer"></div>
          </div>
        </div>

        {/* Category Navigation Bar (Horizontal Scrollable Tabs) */}
        <div className="blog-category-bar">
          <div className="blog-category-bar-inner">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`blog-cat-tab ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => chooseCategory(cat.id)}
              >
                <span className="blog-cat-emoji">{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>


      {/* Main Content Area */}
      <div className="blog-main-content">
        
        {/* Featured Blogs Banner Slider */}
        {featuredBlogs.length > 0 && !searchTerm && selectedCategory === 'all' && (
          <section className="blog-featured-section">
            <div className="featured-section-header">
              <h2 className="blog-featured-title">
                <FontAwesomeIcon icon={faStar} className="featured-star" /> Featured Exam Articles
              </h2>
              <div className="slider-nav-buttons">
                <button 
                  className="slider-arrow-btn" 
                  onClick={() => scrollFeaturedSlider('left')} 
                  title="Scroll Left"
                >
                  <FontAwesomeIcon icon={faChevronLeft} />
                </button>
                <button 
                  className="slider-arrow-btn" 
                  onClick={() => scrollFeaturedSlider('right')} 
                  title="Scroll Right"
                >
                  <FontAwesomeIcon icon={faChevronRight} />
                </button>
              </div>
            </div>

            <div 
              className="featured-blogs-slider-row"
              ref={featuredSliderRef}
              onMouseEnter={() => setIsHoveringFeatured(true)}
              onMouseLeave={() => setIsHoveringFeatured(false)}
            >
              {featuredBlogs.map(blog => (
                <Link
                  key={`featured-${blog._id}`}
                  className="featured-blog-card"
                  to={getBlogUrl(blog)}
                >
                  <span className="featured-blog-img"><BlogCover blog={blog} alt="" sizes="320px" /></span>
                  <div className="featured-blog-info">
                    <span className="featured-cat-badge">{blog.category?.replace('-', ' ').toUpperCase()}</span>
                    <h3 className="featured-blog-title">{blog.title}</h3>
                    <div className="featured-blog-meta">
                      <span><FontAwesomeIcon icon={faClock} /> {blog.readTime || 4} min read</span>
                      <span><FontAwesomeIcon icon={faEye} /> {blog.views?.toLocaleString() || 0} views</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <AdSlot kind="display" />

        {/* Toolbar for Article Counter & Sorting */}
        <div className="blog-toolbar">
          <div className="blog-results-info">
            <span>Showing {currentBlogs.length} of {filteredBlogs.length} articles</span>
          </div>
          <div className="blog-sort-section">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="blog-sort-select"
              aria-label="Sort articles"
            >
              {sortOptions.map(option => (
                <option key={option.id} value={option.id}>
                  {option.icon} {option.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Blog Article Cards List */}
        <div className={`blog-list-section${loading && currentPage === 1 ? ' is-loading' : ''}`}>
          {loading && currentPage === 1 && <p className="blog-loading-text">Loading articles...</p>}
          {error && (
            <div className="blog-error-message">
              <strong>Note:</strong> {error}
              <button onClick={fetchBlogs} className="blog-retry-btn">Retry</button>
            </div>
          )}
          
          {currentBlogs.map(blog => (
            <Link 
              key={blog._id} 
              className={`blog-card clickable ${blog.featured ? 'blog-card-featured' : ''}`}
              to={getBlogUrl(blog)}
              title="Click anywhere to read full article"
            >
              <div className="blog-image-container">
                <BlogCover blog={blog} alt="" className="blog-image" sizes="(max-width: 900px) 100vw, 260px" />
              </div>
              <div className="blog-content-container">
                <header className="blog-header">
                  <div className="blog-meta-top">
                    {blog.featured && <span className="blog-featured-badge"><FontAwesomeIcon icon={faStar} /> Featured</span>}
                    <span className="blog-category">{blog.category?.replace('-', ' ').toUpperCase()}</span>
                    <span className="blog-read-time">
                      <FontAwesomeIcon icon={faClock} /> {blog.readTime || 4} min read
                    </span>
                  </div>
                  <h3 className="blog-title">
                    {blog.title}
                  </h3>
                  <div className="blog-meta-info">
                    <div className="blog-author">
                      <FontAwesomeIcon icon={faUser} className="author-avatar" />
                      <span className="author-name">TypingHub Editorial</span>
                    </div>
                    <div className="blog-date">
                      <FontAwesomeIcon icon={faCalendar} className="date-icon" />
                      {new Date(blog.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </div>
                  </div>
                </header>
                
                <div className="blog-content-text">
                  <p>{truncateContent(blog.content, blog.title)}</p>
                </div>
                
                {blog.tags && blog.tags.length > 0 && (
                  <div className="blog-tags">
                    {blog.tags.map((tag, index) => (
                      <span key={index} className="blog-tag">#{tag}</span>
                    ))}
                  </div>
                )}
                
                <div className="blog-actions">
                  <div className="blog-actions-left"></div>
                  
                  <div className="blog-actions-right">
                    <div className="blog-stats">
                      <div className="blog-stat" title="Views">
                        <FontAwesomeIcon icon={faEye} className="stat-icon" />
                        <span>{blog.views?.toLocaleString() || 0}</span>
                      </div>
                      <button 
                        className={`like-btn ${likedBlogs.has(blog._id) || (blog.slug && likedBlogs.has(blog.slug)) ? 'liked' : ''}`}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleBlogLike(blog._id); }}
                        title={likedBlogs.has(blog._id) || (blog.slug && likedBlogs.has(blog.slug)) ? 'Unlike' : 'Like'}
                      >
                        <FontAwesomeIcon icon={faHeart} className="like-icon" />
                        <span className="like-count">{blog.likes || 0}</span>
                      </button>
                    </div>
                    
                    {/* Share Buttons */}
                    <div className="share-section">
                      <span className="share-label">Share:</span>
                      <div className="share-buttons">
                        <button className="share-btn whatsapp" onClick={(e) => { e.preventDefault(); e.stopPropagation(); shareBlog(blog, 'whatsapp'); }} title="Share on WhatsApp">
                          <FontAwesomeIcon icon={faWhatsapp} />
                        </button>
                        <button className="share-btn facebook" onClick={(e) => { e.preventDefault(); e.stopPropagation(); shareBlog(blog, 'facebook'); }} title="Share on Facebook">
                          <FontAwesomeIcon icon={faFacebook} />
                        </button>
                        <button className="share-btn twitter" onClick={(e) => { e.preventDefault(); e.stopPropagation(); shareBlog(blog, 'twitter'); }} title="Share on Twitter">
                          <FontAwesomeIcon icon={faTwitter} />
                        </button>
                        <button className="share-btn telegram" onClick={(e) => { e.preventDefault(); e.stopPropagation(); shareBlog(blog, 'telegram'); }} title="Share on Telegram">
                          <FontAwesomeIcon icon={faTelegram} />
                        </button>
                      </div>
                      
                      <button 
                        className={`copy-link-btn ${copiedBlogId === blog._id ? 'copied' : ''}`}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); copyBlogLink(blog); }}
                        title={copiedBlogId === blog._id ? 'Link Copied!' : 'Copy Link'}
                      >
                        <FontAwesomeIcon icon={copiedBlogId === blog._id ? faCheck : faCopy} />
                        <span className="copy-text">
                          {copiedBlogId === blog._id ? 'Copied!' : 'Copy'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Related Blogs */}
                {expandedBlogs.has(blog._id) && (
                  <div className="related-blogs">
                    <h4 className="related-title">Related Articles</h4>
                    <div className="related-blogs-grid">
                      {getRelatedBlogs(blog).map(relatedBlog => (
                        <div key={relatedBlog._id} className="related-blog-card">
                          <span className="related-blog-image"><BlogCover blog={relatedBlog} alt="" /></span>
                          <div className="related-blog-content">
                            <h5 className="related-blog-title clickable" onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(getBlogUrl(relatedBlog)); }}>
                              {relatedBlog.title}
                            </h5>
                            <span className="related-blog-category">{relatedBlog.category}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Link>
          ))}
          
          {currentBlogs.length === 0 && !loading && !error && (
            <div className="no-blogs">
              <p>No articles found matching your criteria.</p>
              <button onClick={() => { setSearchTerm(''); setSelectedCategory('all'); setSortBy('latest'); setSearchParams(new URLSearchParams(), { replace: true }); }} className="reset-filters-btn">
                Reset Filters
              </button>
            </div>
          )}
        </div>
        
        {/* Infinite Scroll Observer */}
        {hasMore && !isSnapshot && (
          <div
            ref={setObserverTarget} 
            className="blog-infinite-scroll-trigger" 
            style={{ height: '40px', margin: '20px 0', textAlign: 'center' }}
          >
            {loading && <p className="blog-loading-text">Loading more articles...</p>}
          </div>
        )}
        {/* Only once the list has stopped growing, so the unit does not jump. */}
        {!hasMore && <AdSlot kind="multiplex" />}
      </div>
    </main>
  );
};

export default Blog;
