import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faBolt,
  faBullseye,
  faClipboardCheck,
  faFire,
  faGraduationCap,
  faKeyboard
} from '@fortawesome/free-solid-svg-icons';
import { publicMediaUrl } from '../../config/api';
import { articleCover, blogCategoryLook, blogCategoryName, ArticleLike } from '../../data/blogArticleExtras';
import './BlogCover.css';

/** Topic icons for the category families in blogArticleExtras (blogCategoryLook). */
export const CATEGORY_ICONS: Record<string, IconDefinition> = {
  keyboard: faKeyboard,
  bolt: faBolt,
  graduation: faGraduationCap,
  bullseye: faBullseye,
  clipboard: faClipboardCheck,
  fire: faFire
};

interface BlogCoverProps {
  blog: ArticleLike;
  className?: string;
  /** The article hero: loads eagerly with high priority. Everything else is lazy. */
  priority?: boolean;
  sizes?: string;
  /** Decorative copies (cards whose title is already next to the image) pass ''. */
  alt?: string;
}

/**
 * A post's cover: the branded /images/blog-covers/<slug>.webp when one exists,
 * else the admin-uploaded image, else a CSS cover (category colour, topic icon
 * and the title) so new posts never show an empty box.
 */
const BlogCover: React.FC<BlogCoverProps> = ({ blog, className = '', priority = false, sizes, alt }) => {
  const cover = articleCover(blog);
  const src = cover.display ? publicMediaUrl(cover.display) : '';
  const label = alt === undefined ? (blog.imageAlt || blog.title || '') : alt;

  if (src) {
    return (
      <img
        className={`blog-cover-img ${className}`.trim()}
        src={src}
        alt={label}
        width={cover.width}
        height={cover.height}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        {...(priority ? { fetchpriority: 'high' } : {})}
      />
    );
  }

  const look = blogCategoryLook(blog.category);
  return (
    <div className={`blog-cover-css tone-${look.tone} ${className}`.trim()} role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true}>
      <span className="blog-cover-css-icon"><FontAwesomeIcon icon={CATEGORY_ICONS[look.icon]} /></span>
      <span className="blog-cover-css-cat">{blogCategoryName(blog.category)}</span>
      <span className="blog-cover-css-title">{blog.title}</span>
      <span className="blog-cover-css-brand">TypingHub</span>
    </div>
  );
};

export default BlogCover;
