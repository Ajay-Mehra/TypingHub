import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import DOMPurify from 'dompurify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp, faTelegram } from '@fortawesome/free-brands-svg-icons';
import {
  faArrowLeft,
  faArrowRight,
  faBookOpen,
  faCalendarAlt,
  faCheck,
  faChevronRight,
  faClock,
  faComments,
  faFolderOpen,
  faHeart,
  faKeyboard,
  faLink,
  faListUl,
  faNewspaper,
  faPaperPlane,
  faSearch,
  faSpinner,
  faUserEdit,
  faBolt,
  faCircleQuestion
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import { API_CONFIG } from '../config/api';
import { queryCache } from '../utils/queryCache';
import { readPublicBootstrap } from '../utils/publicPageBootstrap';
import {
  SITE,
  adjacentArticles,
  articleAuthorName,
  articleDescription,
  articleFaqs,
  articleLead,
  blogCategoryName,
  buildBlogSchema,
  formatArticleDate,
  formatDate,
  pickRelatedArticles,
  practiceLinksFor,
  prepareArticleHeadings,
  readMinutes,
  articleCover,
  decodeEscapedArticle,
  isReplacedCoverImage,
  splitTitleHighlight,
  visibleUpdateTime,
  TocItem
} from '../data/blogArticleExtras';
import BlogCover from '../components/common/BlogCover';
import ExamCardArt from '../components/common/ExamCardArt';
import { artForTestPath } from '../data/examCardArt';
import { courseForTestPath } from '../utils/examCourseMap';
import { getCourseRoute } from '../utils/coursePlans';
import { coursePassageTotal } from '../utils/coursePassages';
import './Blog.css';
import AdSlot, { createAdSlotBox, observeAndMountAdUnit } from '../components/common/AdSlot';
import './IndividualBlog.css';

interface BlogComment {
  _id: string;
  user: string;
  text: string;
  date: string;
  approved?: boolean;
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
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  // Optional editorial fields from the Blog Manager.
  summary?: string;
  imageAlt?: string;
  faqs?: { question: string; answer: string }[];
  relatedPosts?: string[];
  contentUpdatedAt?: string | null;
  /** Live admin-picked related posts, in order (public API). */
  related?: any[];
}

/** The fields related cards and previous/next need; article bodies are dropped. */
interface CatalogItem {
  _id: string;
  slug: string;
  title: string;
  category?: string;
  tags?: string[];
  image?: string;
  readTime: number;
  excerpt: string;
  publishedAt?: string | null;
  createdAt?: string;
}

interface ProcessedArticle {
  html: string;
  /** Sanitised body with heading ids, before DOM clean-up (used for FAQ detection). */
  prepared: string;
  toc: TocItem[];
}

// One sanitize config for the article body. iframes pass so the editor's video
// embeds survive; processArticle() then restricts them to trusted players.
const SANITIZE_CONFIG = {
  ADD_TAGS: ['iframe'],
  ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'style', 'class', 'data-list'],
};

const VIDEO_HOSTS = /^https:\/\/(www\.)?(youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)/;
const SITE_LINK = /^https?:\/\/(www\.)?typinghub\.in(?=\/|$|\?|#)/i;
const TELEGRAM_CHANNEL = 'https://t.me/TypingHubOfficial';
const CATALOG_KEY = 'blogs:catalog';

// Old-admin posts are stored HTML-escaped; the shared rule decodes only those.
const decodeHtml = (html: string): string => decodeEscapedArticle(html);

const plainWords = (html: string): number => {
  try {
    const doc = new DOMParser().parseFromString(decodeHtml(html), 'text/html');
    return (doc.body.textContent || '').split(/\s+/).filter(Boolean).length;
  } catch {
    return html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  }
};

/**
 * Sanitises the stored article and prepares it for the locked article styles:
 * author visual overrides removed, heading anchors added (shared with the
 * crawler snapshot), images lazy-loaded, tables wrapped so they scroll on
 * phones, site links made relative and outside links opened safely.
 */
const processArticle = (blog: Blog): ProcessedArticle => {
  const rawHtml = blog.content;
  const title = blog.title;
  const sanitized = DOMPurify.sanitize(decodeHtml(rawHtml), SANITIZE_CONFIG) as string;
  const prepared = prepareArticleHeadings(sanitized, title);
  if (!prepared.html) return { html: '', prepared: '', toc: [] };

  let html = prepared.html;
  try {
    const doc = new DOMParser().parseFromString(prepared.html, 'text/html');

    // Public CSS owns type, colour and measure. Strip author visual overrides.
    const KEEP_WIDTH = new Set(['IMG', 'IFRAME', 'VIDEO', 'TABLE', 'COL', 'COLGROUP', 'SVG']);
    const KEEP_BG = new Set(['DIV', 'BLOCKQUOTE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'FIGURE']);
    doc.querySelectorAll('[style]').forEach((el) => {
      const original = el.getAttribute('style') || '';
      // A box with its own background (e.g. a dark CTA callout) keeps its
      // text colours, and so does everything inside it; stripping only the
      // colour left dark text on a dark background.
      const isCallout = KEEP_BG.has(el.tagName) && /background/i.test(original);
      if (isCallout) el.setAttribute('data-ib-callout', '');
      const keepColours = isCallout || Boolean(el.closest('[data-ib-callout]'));
      let cleaned = original
        .replace(/white-space\s*:\s*[^;]+;?/gi, '')
        .replace(/font-family\s*:\s*[^;]+;?/gi, '')
        .replace(/font-size\s*:\s*[^;]+;?/gi, '')
        .replace(/line-height\s*:\s*[^;]+;?/gi, '');
      cleaned = keepColours
        // Inline !important beats the article's colour rules.
        ? cleaned.replace(/(^|;)\s*color\s*:\s*([^;!]+?)\s*(?:!important)?\s*(?=;|$)/gi, '$1color:$2 !important')
        : cleaned.replace(/(?:^|;)\s*color\s*:\s*[^;]+;?/gi, ';');
      if (!KEEP_WIDTH.has(el.tagName)) {
        cleaned = cleaned
          .replace(/(?:max-|min-)?width\s*:\s*[^;]+;?/gi, '')
          .replace(/float\s*:\s*[^;]+;?/gi, '');
      }
      if (!KEEP_BG.has(el.tagName) && !keepColours) {
        cleaned = cleaned.replace(/background(?:-color)?\s*:\s*[^;]+;?/gi, '');
      }
      cleaned = cleaned.replace(/^;+|;+$/g, '').replace(/;;+/g, ';').trim();
      if (cleaned) el.setAttribute('style', cleaned);
      else el.removeAttribute('style');
    });

    doc.querySelectorAll('span').forEach((span) => {
      if (span.attributes.length) return;
      const parent = span.parentNode;
      if (!parent) return;
      while (span.firstChild) parent.insertBefore(span.firstChild, span);
      parent.removeChild(span);
    });

    doc.querySelectorAll('p').forEach((p) => {
      const text = (p.textContent || '').replace(/ /g, ' ').trim();
      if (!text && !p.querySelector('img, iframe, video, table')) p.remove();
    });

    // Stored paths look like "/uploads/blog-images/x.png"; serve them from the API origin.
    const backendBase = API_CONFIG.STATIC_URL.replace(/\/uploads\/?$/, '');
    doc.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      // The old stock photo that a branded cover replaced: hide, keep stored content.
      if (isReplacedCoverImage(blog, src)) {
        const holder = img.closest('figure') || img;
        holder.setAttribute('hidden', '');
        holder.classList.add('ib-replaced-cover');
      }
      if (src && !/^(https?:|data:)/i.test(src)) {
        img.setAttribute('src', `${backendBase}${src.startsWith('/') ? src : `/${src}`}`);
      }
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      if (!img.hasAttribute('alt')) {
        const caption = img.closest('figure')?.querySelector('figcaption')?.textContent?.trim();
        img.setAttribute('alt', caption || '');
      }
    });

    doc.querySelectorAll('iframe').forEach((frame) => {
      if (!VIDEO_HOSTS.test(frame.getAttribute('src') || '')) {
        frame.remove();
        return;
      }
      frame.setAttribute('loading', 'lazy');
      frame.setAttribute('allowfullscreen', 'true');
      if (!frame.getAttribute('title')) frame.setAttribute('title', 'Embedded video');
    });

    doc.querySelectorAll('table').forEach((table) => {
      const parent = table.parentElement;
      if (parent && parent.classList.contains('ib-table-scroll')) return;
      const wrap = doc.createElement('div');
      wrap.className = 'ib-table-scroll';
      table.replaceWith(wrap);
      wrap.appendChild(table);
    });

    doc.querySelectorAll('a[href]').forEach((anchor) => {
      const href = (anchor.getAttribute('href') || '').trim();
      if (SITE_LINK.test(href)) {
        anchor.setAttribute('href', href.replace(SITE_LINK, '') || '/');
        anchor.removeAttribute('target');
        return;
      }
      if (/^https?:\/\//i.test(href)) {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
      }
    });

    html = doc.body.innerHTML;
  } catch {
    // Fall back to the sanitised, heading-prepared markup.
  }
  return { html, prepared: prepared.html, toc: prepared.toc };
};

const toCatalogItem = (raw: any): CatalogItem => ({
  _id: String(raw._id || raw.slug || ''),
  slug: String(raw.slug || raw._id || ''),
  title: String(raw.title || ''),
  category: raw.category || 'typing-tips',
  tags: Array.isArray(raw.tags) ? raw.tags : [],
  image: raw.image || '',
  readTime: readMinutes(raw),
  excerpt: articleDescription(raw),
  publishedAt: raw.publishedAt || null,
  createdAt: raw.createdAt
});

const loadCatalog = async (): Promise<CatalogItem[]> => {
  const cached = queryCache.get(CATALOG_KEY, 300000);
  if (cached) return cached;
  const response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/catalog`);
  const items = (response.data?.blogs || []).filter((b: any) => b && (b.slug || b._id) && b.title).map(toCatalogItem);
  queryCache.set(CATALOG_KEY, items, 600000);
  return items;
};

const readLikedList = (): string[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem('likedBlogs') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const IndividualBlog: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isPreviewRoute = location.pathname === '/blog/preview';
  const initial = readPublicBootstrap('th-blog-bootstrap');
  const initialBlog: Blog | null = !isPreviewRoute && initial?.blog
    && (initial.blog.slug === id || initial.blog._id === id) ? initial.blog : null;

  const [blog, setBlog] = useState<Blog | null>(() => initialBlog);
  const [loading, setLoading] = useState(() => !initialBlog);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [catalog, setCatalog] = useState<CatalogItem[]>(() => initialBlog && Array.isArray(initial?.catalog) ? initial.catalog.map(toCatalogItem) : []);
  const [navSearch, setNavSearch] = useState('');
  const articleRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [comments, setComments] = useState<BlogComment[]>([]);
  const [commentForm, setCommentForm] = useState({ user: '', email: '', text: '' });
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentMessage, setCommentMessage] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const fetchComments = useCallback(async (blogId: string) => {
    try {
      const response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/${blogId}/comments`);
      setComments(response.data.comments || []);
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  }, []);

  const trackBlogView = useCallback(async (blogId: string) => {
    const sessionKey = `viewed_blog_${blogId}`;
    try {
      if (sessionStorage.getItem(sessionKey)) return;
    } catch { /* storage blocked: still count the view */ }
    try {
      const response = await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blogId}/view`, {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer
      });
      if (response.data?.views !== undefined) {
        setBlog(prev => (prev && prev._id === blogId ? { ...prev, views: response.data.views } : prev));
        try { sessionStorage.setItem(sessionKey, 'true'); } catch { /* ignore */ }
      }
    } catch (err) {
      console.error('Error tracking view:', err);
    }
  }, []);

  const afterLoad = useCallback((loaded: Blog) => {
    const saved = readLikedList();
    setLiked(saved.includes(loaded._id) || Boolean(loaded.slug && saved.includes(loaded.slug)));
    if (loaded._id !== 'preview') {
      trackBlogView(loaded._id);
      fetchComments(loaded._id);
    } else {
      setComments([]);
    }
    loadCatalog().then(setCatalog).catch((err) => console.error('Error fetching related articles:', err));
  }, [fetchComments, trackBlogView]);

  const fetchBlog = useCallback(async (identifier: string) => {
    setLoading(true);
    setError(null);
    setNotFound(false);

    const cacheKey = `blog:${identifier}`;
    const initial = readPublicBootstrap('th-blog-bootstrap');
    if (initial?.blog && Date.now() - initial.generatedAt < 120000
      && (initial.blog.slug === identifier || initial.blog._id === identifier) && !queryCache.get(cacheKey, 120000)) {
      queryCache.set(cacheKey, initial.blog, 600000);
      if (Array.isArray(initial.catalog)) queryCache.set(CATALOG_KEY, initial.catalog.map(toCatalogItem), 600000);
    }
    const cached = queryCache.get(cacheKey, 120000);
    if (cached) {
      setBlog(cached);
      setLoading(false);
      if (cached.slug && cached.slug !== identifier) {
        navigate(`/blog/${cached.slug}${window.location.hash}`, { replace: true });
      }
      afterLoad(cached);
      return;
    }

    try {
      let response;
      try {
        response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/slug/${encodeURIComponent(identifier)}`);
      } catch (lookupError) {
        // Only try the legacy ID endpoint when the slug really is missing.
        if (!axios.isAxiosError(lookupError) || lookupError.response?.status !== 404) throw lookupError;
        response = await axios.get(`${API_CONFIG.BASE_URL}/blogs/${encodeURIComponent(identifier)}`);
      }
      const data = response.data;
      const loaded: Blog = {
        ...data,
        category: data.category || 'typing-tips',
        tags: Array.isArray(data.tags) ? data.tags : [],
        readTime: data.readTime || Math.max(1, Math.ceil(plainWords(data.content || '') / 200)),
        views: data.views || 0,
        likes: data.likes || 0,
        author: data.author || 'TypingHub Editorial'
      };
      setBlog(loaded);
      queryCache.set(cacheKey, loaded, 600000);
      // A renamed post answers on its old slug; move the address bar to the new one.
      if (loaded.slug && loaded.slug !== identifier) {
        queryCache.set(`blog:${loaded.slug}`, loaded, 600000);
        navigate(`/blog/${loaded.slug}${window.location.hash}`, { replace: true });
      }
      afterLoad(loaded);
    } catch (err: any) {
      console.error('Error fetching blog:', err);
      if (err.response?.status === 404) {
        setNotFound(true);
        setError('This article does not exist or is no longer published.');
      } else {
        setError('We could not load this article. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [afterLoad, navigate]);

  const loadPreviewData = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const saved = localStorage.getItem('draft_blog_preview');
      if (!saved) {
        setError('No preview data found. Please trigger preview from the admin dashboard.');
        return;
      }
      const parsed = JSON.parse(saved);
      const now = new Date().toISOString();
      const preview: Blog = {
        _id: 'preview',
        slug: 'preview',
        title: parsed.title || 'Untitled Blog',
        content: parsed.content || '',
        image: parsed.image || '',
        ogImage: parsed.ogImage || parsed.image || '',
        category: parsed.category || 'typing-tips',
        tags: parsed.tags || [],
        metaDescription: parsed.metaDescription || '',
        summary: parsed.summary || '',
        imageAlt: parsed.imageAlt || '',
        faqs: Array.isArray(parsed.faqs) ? parsed.faqs : [],
        readTime: parsed.readTime || Math.max(1, Math.ceil(plainWords(parsed.content || '') / 200)),
        views: 0,
        likes: 0,
        author: parsed.author || 'TypingHub Editorial',
        publishedAt: parsed.publishedAt || null,
        createdAt: parsed.createdAt || now,
        updatedAt: parsed.createdAt || now
      };
      setBlog(preview);
      afterLoad(preview);
    } catch {
      setError('Failed to load preview data.');
    } finally {
      setLoading(false);
    }
  }, [afterLoad]);

  useEffect(() => {
    // Keep this URL's visible HTML while expired bootstrap data refreshes.
    // A different URL must still clear the previous article immediately.
    setBlog(current => !isPreviewRoute && current && (current.slug === id || current._id === id) ? current : null);
    setComments([]);
    if (isPreviewRoute) loadPreviewData();
    else if (id) fetchBlog(id);
  }, [id, isPreviewRoute, fetchBlog, loadPreviewData]);

  const article = useMemo<ProcessedArticle>(
    () => (blog ? processArticle(blog) : { html: '', prepared: '', toc: [] }),
    [blog?.content, blog?.title, blog?.slug, blog?.image] // eslint-disable-line react-hooks/exhaustive-deps
  );
  // Two in-article ad slots inside the article text (after the 3rd paragraph
  // and at about 60%). The body is HTML set outside React, so the slot boxes
  // are added to it after each render of a new article.
  const articleBodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const body = articleBodyRef.current;
    if (!body || !article.html) return undefined;
    const paragraphs = Array.from(body.children).filter((el) => el.tagName === 'P' && (el.textContent || '').trim().length > 80);
    if (paragraphs.length < 6) return undefined;
    const spots = [paragraphs[2], paragraphs[Math.floor(paragraphs.length * 0.6)]];
    const cleanups: Array<() => void> = [];
    spots.forEach((p) => {
      if (!p || (p.nextElementSibling && p.nextElementSibling.classList.contains('th-ad-slot'))) return;
      const box = createAdSlotBox('in-article');
      p.after(box);
      cleanups.push(observeAndMountAdUnit(box, 'in-article'));
    });
    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [article.html]);

  const faqInfo = useMemo(
    () => (blog ? articleFaqs(blog, article.prepared) : { faqs: [], separate: false }),
    [blog, article.prepared]
  );

  // Reading progress: written straight to the bar so scrolling never re-renders the page.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = articleRef.current;
      const bar = progressRef.current;
      if (!el || !bar) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const ratio = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Open a shared "#section" link once the article has rendered.
  useEffect(() => {
    if (!article.html || !location.hash) return;
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) window.setTimeout(() => target.scrollIntoView({ block: 'start' }), 60);
  }, [article.html, location.hash]);

  // The crawler snapshot puts its own JSON-LD in <head>; Helmet renders the
  // live copy below, so drop the static one to keep a single article schema.
  useEffect(() => {
    if (!blog) return;
    document.querySelectorAll('script[data-blog-schema]').forEach((el) => el.remove());
  }, [blog]);

  // Admin picks (from the API, already filtered to live posts) first, then
  // the same-category / shared-topic fill from the catalog.
  const related = useMemo(() => {
    if (!blog) return [];
    const picks = (Array.isArray(blog.related) ? blog.related : [])
      .filter((r) => r && r.slug && r.title && r.slug !== blog.slug)
      .map(toCatalogItem);
    const taken = new Set(picks.map((r) => r.slug));
    const fill = pickRelatedArticles(blog, catalog, 4 + picks.length).filter((r) => !taken.has(r.slug));
    return [...picks, ...fill].slice(0, 4);
  }, [blog, catalog]);
  const neighbours = useMemo(
    () => (blog && blog._id !== 'preview' ? adjacentArticles(blog, catalog) : { previous: null, next: null }),
    [blog, catalog]
  );
  const practice = useMemo(() => (blog ? practiceLinksFor(blog, 4) : []), [blog]);

  const publicUrl = blog ? `${SITE}/blog/${blog.slug || blog._id}` : SITE;

  const scrollToHeading = (headingId: string) => {
    const target = document.getElementById(headingId);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try { window.history.replaceState(window.history.state, '', `#${headingId}`); } catch { /* ignore */ }
  };

  // Links inside the stored article are plain anchors; keep site links in the SPA.
  const onBodyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('#')) {
      e.preventDefault();
      scrollToHeading(decodeURIComponent(href.slice(1)));
      return;
    }
    if (href.startsWith('/') && !href.startsWith('//') && anchor.target !== '_blank' && !/^\/(api|uploads)\//.test(href)) {
      e.preventDefault();
      navigate(href);
    }
  };

  const toggleLike = async () => {
    if (!blog) return;
    if (blog._id === 'preview') {
      alert('Likes are disabled in preview mode.');
      return;
    }
    const wasLiked = liked;
    setLiked(!wasLiked);
    setBlog(prev => (prev ? { ...prev, likes: Math.max(0, (prev.likes || 0) + (wasLiked ? -1 : 1)) } : prev));
    try {
      const response = await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blog._id}/like`, {
        action: wasLiked ? 'unlike' : 'like',
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });
      if (response.data?.likes !== undefined) {
        setBlog(prev => (prev ? { ...prev, likes: response.data.likes } : prev));
      }
      const set = new Set(readLikedList());
      [blog._id, blog.slug].filter(Boolean).forEach((key) => {
        if (wasLiked) set.delete(key as string);
        else set.add(key as string);
      });
      try { localStorage.setItem('likedBlogs', JSON.stringify(Array.from(set))); } catch { /* ignore */ }
    } catch (err) {
      console.error('Error toggling like:', err);
      setLiked(wasLiked);
      setBlog(prev => (prev ? { ...prev, likes: Math.max(0, (prev.likes || 0) + (wasLiked ? 1 : -1)) } : prev));
    }
  };

  const shareTo = (platform: 'whatsapp' | 'telegram') => {
    if (!blog) return;
    const text = blog.title;
    const shareUrl = platform === 'whatsapp'
      ? `https://wa.me/?text=${encodeURIComponent(`${text}\n${publicUrl}`)}`
      : `https://t.me/share/url?url=${encodeURIComponent(publicUrl)}&text=${encodeURIComponent(text)}`;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = publicUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blog || !commentForm.user.trim() || !commentForm.text.trim()) return;
    if (blog._id === 'preview') {
      alert('Comments are disabled in preview mode.');
      return;
    }
    setCommentSubmitting(true);
    setCommentMessage(null);
    try {
      await axios.post(`${API_CONFIG.BASE_URL}/blogs/${blog._id}/comments`, {
        user: commentForm.user.trim(),
        email: commentForm.email.trim(),
        text: commentForm.text.trim()
      });
      setCommentMessage({ text: 'Thanks! Your comment will appear after a moderator approves it.', ok: true });
      setCommentForm({ user: '', email: '', text: '' });
      fetchComments(blog._id);
    } catch (err: any) {
      setCommentMessage({ text: err.response?.data?.message || 'Failed to submit comment', ok: false });
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleNavSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = navSearch.trim();
    navigate(term ? `/blog?search=${encodeURIComponent(term)}` : '/blog');
  };

  const strip = (
    <div className="ib-strip">
      <div className="ib-strip-inner">
        <Link to="/blog" className="ib-strip-badge">
          <FontAwesomeIcon icon={faBookOpen} className="ib-strip-badge-icon" aria-hidden="true" />
          <div>
            <span>TypingHub Blog</span>
            <strong>Exam guides &amp; typing practice</strong>
          </div>
        </Link>
        <form className="ib-strip-search" role="search" onSubmit={handleNavSearchSubmit}>
          <input
            type="search"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Search guides: SSC CGL, RRB NTPC, accuracy..."
            aria-label="Search blog articles"
          />
          <button type="submit" aria-label="Search">
            <FontAwesomeIcon icon={faSearch} />
          </button>
        </form>
      </div>
    </div>
  );

  if (loading && !blog) {
    return (
      <main id="blog-page" className="main-content individual-blog-page" aria-busy="true">
        {strip}
        <div className="ib-wrap">
          <section className="ib-card ib-hero" aria-label="Loading article">
            <span className="ib-skeleton" style={{ width: 220, height: 14, marginBottom: 14 }} />
            <span className="ib-skeleton" style={{ width: '70%', height: 28, marginBottom: 10 }} />
            <span className="ib-skeleton" style={{ width: '90%', height: 14, marginBottom: 8 }} />
            <span className="ib-skeleton" style={{ width: '55%', height: 14 }} />
          </section>
          <div className="ib-card ib-article ib-state">
            <FontAwesomeIcon icon={faSpinner} spin aria-hidden="true" /> <span>Loading article…</span>
          </div>
        </div>
      </main>
    );
  }

  if (error || !blog) {
    return (
      <main id="blog-page" className="main-content individual-blog-page">
        <Helmet>
          <title>{notFound ? 'Article Not Found' : 'Article Temporarily Unavailable'} - TypingHub Blog</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        {strip}
        <div className="ib-wrap">
          <section className="ib-card ib-state">
            <h1>{notFound ? 'Article not found' : 'Article temporarily unavailable'}</h1>
            <p>{error || 'The article you are looking for does not exist.'}</p>
            <div className="ib-state-actions">
              {!notFound && id && (
                <button type="button" onClick={() => fetchBlog(id)} className="ib-btn ib-btn--primary">Try again</button>
              )}
              <Link to="/blog" className="ib-btn"><FontAwesomeIcon icon={faArrowLeft} /> All articles</Link>
              <Link to="/typing-test" className="ib-btn"><FontAwesomeIcon icon={faKeyboard} /> Free typing test</Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const isPreview = blog._id === 'preview';
  const seoTitle = blog.metaTitle || blog.title;
  const seoDescription = articleDescription(blog);
  const seoImage = articleCover(blog).social;
  const categoryName = blogCategoryName(blog.category);
  const categoryHref = `/blog?category=${encodeURIComponent(blog.category || 'all')}`;
  const publishedLabel = formatArticleDate(blog);
  const publishedIso = blog.publishedAt || blog.createdAt;
  const updatedTime = visibleUpdateTime(blog);
  const lead = articleLead(blog);
  const minutes = readMinutes(blog);
  const [titleMain, titleHighlight] = splitTitleHighlight(blog.title);
  const sectionCount = article.toc.filter((t) => t.level === 2).length;
  const schema = isPreview ? null : buildBlogSchema(blog, faqInfo.faqs);

  const tocList = (
    <ol className="ib-toc-list">
      {article.toc.map((item) => (
        <li key={item.id} className={`level-${item.level}`}>
          <a href={`#${item.id}`} onClick={(e) => { e.preventDefault(); scrollToHeading(item.id); }}>
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <main id="blog-page" className="main-content individual-blog-page">
      <Helmet>
        <title>{`${seoTitle} - TypingHub Blog`}</title>
        <meta name="description" content={seoDescription} />
        {blog.tags && blog.tags.length > 0 && <meta name="keywords" content={blog.tags.join(', ')} />}
        <meta name="robots" content={isPreview ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'} />
        {!isPreview && <link rel="canonical" href={publicUrl} />}
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        {!isPreview && <meta property="og:url" content={publicUrl} />}
        <meta property="og:image" content={seoImage} />
        <meta property="og:image:alt" content={blog.title} />
        {publishedIso && <meta property="article:published_time" content={new Date(publishedIso).toISOString()} />}
        <meta property="article:section" content={categoryName} />
        {(blog.tags || []).slice(0, 6).map((tag) => <meta key={tag} property="article:tag" content={tag} />)}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={seoImage} />
        {!isPreview && <meta name="twitter:url" content={publicUrl} />}
        {schema && <script type="application/ld+json">{JSON.stringify(schema)}</script>}
      </Helmet>

      {isPreview && (
        <div className="ib-preview-banner" role="status">
          Draft preview: this is how the article will look on the live site.
        </div>
      )}

      <div className="reading-progress-bar" ref={progressRef} aria-hidden="true" />

      {strip}

      <div className="ib-wrap">
        {/* Hero: breadcrumb, status pill, title, excerpt, facts */}
        <section className="ib-card ib-hero" aria-labelledby="ib-title">
          <div className="ib-hero-top">
            <nav className="ib-breadcrumb" aria-label="Breadcrumb">
              <ol>
                <li><Link to="/">Home</Link><FontAwesomeIcon icon={faChevronRight} className="ib-bc-sep" aria-hidden="true" /></li>
                <li><Link to="/blog">Blog</Link><FontAwesomeIcon icon={faChevronRight} className="ib-bc-sep" aria-hidden="true" /></li>
                <li><Link to={categoryHref}>{categoryName}</Link></li>
              </ol>
            </nav>
            <span className="ib-status-pill">
              <span className="ib-status-dot" aria-hidden="true" />
              {`Free guide · ${minutes} min read`}
            </span>
          </div>

          <div className="ib-hero-main">
            <div className="ib-hero-text">
              <h1 id="ib-title" className="ib-title">
                {titleHighlight ? <>{titleMain}<span className="ib-title-hl">{titleHighlight}</span></> : titleMain}
              </h1>
              {lead && <p className="ib-lead">{lead}</p>}
              <ul className="ib-chips">
                <li className="ib-chip"><FontAwesomeIcon icon={faUserEdit} aria-hidden="true" />{`By ${articleAuthorName(blog)}`}</li>
                {publishedLabel && (
                  <li className="ib-chip">
                    <FontAwesomeIcon icon={faCalendarAlt} aria-hidden="true" />
                    <time dateTime={new Date(publishedIso as string).toISOString()}>{`Published ${publishedLabel}`}</time>
                  </li>
                )}
                {updatedTime > 0 && (
                  <li className="ib-chip">
                    <FontAwesomeIcon icon={faClock} aria-hidden="true" />
                    <time dateTime={new Date(updatedTime).toISOString()}>{`Updated ${formatDate(updatedTime)}`}</time>
                  </li>
                )}
                <li><Link to={categoryHref} className="ib-chip"><FontAwesomeIcon icon={faFolderOpen} aria-hidden="true" />{categoryName}</Link></li>
                {sectionCount > 2 && (
                  <li className="ib-chip"><FontAwesomeIcon icon={faListUl} aria-hidden="true" />{`${sectionCount} sections`}</li>
                )}
              </ul>
            </div>
            <figure className="ib-hero-figure">
              <BlogCover blog={blog} priority alt={blog.title} sizes="(max-width: 900px) calc(100vw - 32px), 400px" />
            </figure>
          </div>
        </section>

        <article id="individual-blog-page" className="ib-card ib-article" ref={articleRef} aria-labelledby="ib-title">
              {article.toc.length > 1 && (
                <details className="ib-toc">
                  <summary>
                    <span className="ib-toc-label"><FontAwesomeIcon icon={faListUl} aria-hidden="true" />In this article</span>
                    <span className="ib-count-badge">{`${sectionCount || article.toc.length} sections`}</span>
                  </summary>
                  {tocList}
                </details>
              )}

              <div
                ref={articleBodyRef}
                className="ind-article-body prevent-copy-select"
                dangerouslySetInnerHTML={{ __html: article.html }}
                onClick={onBodyClick}
                onCopy={(e) => e.preventDefault()}
                onContextMenu={(e) => { if (!(e.target as HTMLElement).closest('a')) e.preventDefault(); }}
              />

              {blog.tags && blog.tags.length > 0 && (
                <div className="ib-tags">
                  <span className="ib-tags-label">Topics:</span>
                  {blog.tags.map((tag) => (
                    <Link key={tag} to={`/blog?search=${encodeURIComponent(tag)}`} className="ib-tag">#{tag}</Link>
                  ))}
                </div>
              )}

              <div className="ib-share">
                <span className="ib-share-label">Found this useful? Share it with a fellow aspirant.</span>
                <div className="ib-share-actions">
                  <button type="button" className={`ib-btn${liked ? ' liked' : ''}`} onClick={toggleLike} aria-pressed={liked}>
                    <FontAwesomeIcon icon={faHeart} aria-hidden="true" />
                    <span>{liked ? 'Liked' : 'Like'}{blog.likes ? ` · ${blog.likes}` : ''}</span>
                  </button>
                  <button type="button" className={`ib-btn${copied ? ' copied' : ''}`} onClick={copyLink}>
                    <FontAwesomeIcon icon={copied ? faCheck : faLink} aria-hidden="true" />
                    <span>{copied ? 'Link copied' : 'Copy link'}</span>
                  </button>
                  <button type="button" className="ib-btn whatsapp" onClick={() => shareTo('whatsapp')}>
                    <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /><span>WhatsApp</span>
                  </button>
                  <button type="button" className="ib-btn telegram" onClick={() => shareTo('telegram')}>
                    <FontAwesomeIcon icon={faTelegram} aria-hidden="true" /><span>Telegram</span>
                  </button>
                </div>
              </div>
        </article>

        <AdSlot kind="display" />

        {faqInfo.separate && (
          <section className="ib-card ib-section ib-faq" aria-labelledby="ib-faq-title">
            <div className="ib-section-head">
              <div>
                <h2 id="ib-faq-title"><FontAwesomeIcon icon={faCircleQuestion} className="ib-head-icon" aria-hidden="true" />Frequently asked questions</h2>
                <p>Short answers to what candidates ask about this topic.</p>
              </div>
              <span className="ib-count-badge">{`${faqInfo.faqs.length} questions`}</span>
            </div>
            <dl className="ib-faq-list">
              {faqInfo.faqs.map((f) => (
                <div key={f.question} className="ib-faq-item">
                  <dt>{f.question}</dt>
                  <dd>{f.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {practice.length > 0 && (
          <section className="ib-card ib-section ib-practice-section" aria-labelledby="ib-practice-title">
            <div className="ib-section-head">
              <div>
                <h2 id="ib-practice-title"><FontAwesomeIcon icon={faBolt} className="ib-head-icon" aria-hidden="true" />Practise what you just read</h2>
                <p>Free tests on TypingHub that match this guide.</p>
              </div>
              <span className="ib-count-badge">{`${practice.length} free tests`}</span>
            </div>
            <div className="ib-card-grid">
              {practice.map((item) => {
                const courseId = courseForTestPath(item.route);
                let courseRoute = courseId ? getCourseRoute(courseId) : null;
                let ribbonLabel = 'View Paid Course';
                let passageLabel = courseId ? `${coursePassageTotal(courseId) || '200+'} passages in the paid course` : '';

                if (!courseRoute) {
                  if (item.route === '/typing-test') {
                    courseRoute = '/courses/complete-typing-course';
                    ribbonLabel = 'View Paid Course';
                    passageLabel = '30 structured course levels';
                  } else if (item.route === '/exam-wise-test') {
                    courseRoute = '/courses';
                    ribbonLabel = 'Explore Courses';
                    passageLabel = '50+ exam courses available';
                  } else if (item.route === '/live-typing-test') {
                    courseRoute = '/courses';
                    ribbonLabel = 'Explore Courses';
                    passageLabel = 'Practice with paid courses';
                  } else if (item.route === '/typing-certificate-test') {
                    courseRoute = '/courses/complete-typing-course';
                    ribbonLabel = 'View Paid Course';
                    passageLabel = 'Certified complete typing course';
                  }
                }

                let buttonText = 'Start Free Typing Test';
                if (item.route === '/typing-test') {
                  buttonText = 'Start General Typing Test';
                } else if (item.route === '/exam-wise-test') {
                  buttonText = 'Explore Free Typing Test';
                } else if (item.route === '/live-typing-test') {
                  buttonText = 'Explore Live Typing Test';
                }

                return (
                  <article key={item.route} className="ib-exam-card has-exam-art">
                    {courseRoute && (
                      <Link
                        to={courseRoute}
                        className="ib-card-course-ribbon"
                        aria-label={`${ribbonLabel} for ${item.label}`}
                      >
                        <span>{ribbonLabel}</span>
                        <span aria-hidden="true">↗</span>
                      </Link>
                    )}
                    <ExamCardArt scene={artForTestPath(item.route)} />
                    <h3 className="ib-exam-title">{item.label}</h3>
                    <p className="ib-exam-desc">{item.desc}</p>
                    <div className="ib-card-actions">
                      {passageLabel && (
                        <span className="ib-card-passage-count">{passageLabel}</span>
                      )}
                      <Link
                        to={item.route}
                        className="ib-exam-start"
                        aria-label={`${buttonText} for ${item.label}`}
                      >
                        {buttonText}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <AdSlot kind="multiplex" />

        {related.length > 0 && (
          <section className="ib-card ib-section" aria-labelledby="ib-related-title">
            <div className="ib-section-head">
              <div>
                <h2 id="ib-related-title"><FontAwesomeIcon icon={faNewspaper} className="ib-head-icon" aria-hidden="true" />Related articles</h2>
                <p>{`More from ${categoryName} and guides on the same exams.`}</p>
              </div>
              <Link to={categoryHref} className="ib-count-badge">{`View ${categoryName}`}</Link>
            </div>
            {/* Same card as "Featured Exam Articles" on /blog (Blog.css) */}
            <div className="ib-related-row">
              {related.map((item) => (
                <Link key={item.slug} to={`/blog/${item.slug}`} className="featured-blog-card">
                  <span className="featured-blog-img"><BlogCover blog={item} alt="" sizes="(max-width: 640px) 300px, 340px" /></span>
                  <div className="featured-blog-info">
                    <span className="featured-cat-badge">{item.category?.replace('-', ' ').toUpperCase()}</span>
                    <h3 className="featured-blog-title">{item.title}</h3>
                    <div className="featured-blog-meta">
                      <span><FontAwesomeIcon icon={faClock} aria-hidden="true" /> {`${item.readTime} min read`}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {(neighbours.previous || neighbours.next) && (
          <nav className="ib-prevnext" aria-label="More guides">
            {neighbours.previous ? (
              <Link to={`/blog/${neighbours.previous.slug}`} className="ib-step-card" rel="prev">
                <span className="ib-step-label"><FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Previous guide</span>
                <span className="ib-step-title">{neighbours.previous.title}</span>
              </Link>
            ) : <span aria-hidden="true" />}
            {neighbours.next ? (
              <Link to={`/blog/${neighbours.next.slug}`} className="ib-step-card is-next" rel="next">
                <span className="ib-step-label">Next guide <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></span>
                <span className="ib-step-title">{neighbours.next.title}</span>
              </Link>
            ) : <span aria-hidden="true" />}
          </nav>
        )}

        <section className="ib-support-strip" aria-labelledby="ib-support-heading">
          <div className="ib-support-icon" aria-hidden="true"><FontAwesomeIcon icon={faTelegram} /></div>
          <div className="ib-support-copy">
            <span className="ib-support-eyebrow">TypingHub on Telegram</span>
            <h2 id="ib-support-heading">Get new guides and live test alerts</h2>
            <p>One channel for new articles and daily live typing test announcements.</p>
          </div>
          <div className="ib-support-actions">
            <a href={TELEGRAM_CHANNEL} target="_blank" rel="noopener noreferrer" className="ib-btn ib-btn--primary">
              <span>Join Telegram</span>
              <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="ib-card ib-section" aria-labelledby="ib-comments-title">
          <div className="ib-section-head">
            <div>
              <h2 id="ib-comments-title"><FontAwesomeIcon icon={faComments} className="ib-head-icon" aria-hidden="true" />Discussion</h2>
              <p>Ask a doubt or share how this guide helped your preparation.</p>
            </div>
            <span className="ib-count-badge">{`${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`}</span>
          </div>

          <form onSubmit={handleCommentSubmit} className="ib-comment-form">
            <div className="ib-form-row">
              <input
                type="text"
                placeholder="Your name *"
                aria-label="Your name"
                value={commentForm.user}
                onChange={(e) => setCommentForm({ ...commentForm, user: e.target.value })}
                maxLength={80}
                required
              />
              <input
                type="email"
                placeholder="Email (optional, never shown)"
                aria-label="Email (optional)"
                value={commentForm.email}
                onChange={(e) => setCommentForm({ ...commentForm, email: e.target.value })}
              />
            </div>
            <textarea
              placeholder="Write your question or comment…"
              aria-label="Comment"
              value={commentForm.text}
              onChange={(e) => setCommentForm({ ...commentForm, text: e.target.value })}
              rows={3}
              maxLength={2000}
              required
            />
            <div className="ib-comment-submit">
              <button type="submit" disabled={commentSubmitting} className="ib-btn ib-btn--primary">
                <FontAwesomeIcon icon={commentSubmitting ? faSpinner : faPaperPlane} spin={commentSubmitting} aria-hidden="true" />
                <span>{commentSubmitting ? 'Posting…' : 'Post comment'}</span>
              </button>
              {commentMessage && (
                <p className={`ib-comment-msg${commentMessage.ok ? '' : ' is-error'}`} role="status">{commentMessage.text}</p>
              )}
            </div>
          </form>

          {comments.length === 0 ? (
            <p className="ib-empty">No comments yet. Start the conversation.</p>
          ) : (
            <ul className="ib-comments-list">
              {comments.map((c) => (
                <li key={c._id} className="ib-comment">
                  <span className="ib-avatar" aria-hidden="true">{(c.user || '?').charAt(0).toUpperCase()}</span>
                  <div>
                    <div className="ib-comment-meta">
                      <strong>{c.user}</strong>
                      <time dateTime={c.date}>{new Date(c.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</time>
                    </div>
                    <p>{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default IndividualBlog;
