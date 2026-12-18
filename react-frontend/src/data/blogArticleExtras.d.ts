export interface ArticleLike {
  _id?: string;
  slug?: string;
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  image?: string | null;
  ogImage?: string | null;
  author?: string;
  readTime?: number;
  metaDescription?: string;
  summary?: string;
  publishedAt?: string | Date | null;
  contentUpdatedAt?: string | Date | null;
  imageAlt?: string;
  faqs?: { question: string; answer: string }[];
  relatedPosts?: string[];
  createdAt?: string | Date;
}

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface PracticeLink {
  route: string;
  label: string;
  desc: string;
  tone: 'blue' | 'green' | 'orange' | 'purple';
  exam: boolean;
}

export const SITE: string;
export const BLOG_CATEGORY_NAMES: Record<string, string>;
export function blogCategoryName(id?: string): string;
export function blogCategoryLook(id?: string): { tone: 'blue' | 'orange' | 'green' | 'purple' | 'navy' | 'rose'; icon: 'keyboard' | 'bolt' | 'graduation' | 'bullseye' | 'clipboard' | 'fire' };
export function decodeEscapedArticle(html?: string): string;
export function htmlToText(html?: string): string;
export function prepareArticleHeadings(html: string, title?: string): { html: string; toc: TocItem[] };
export function extractArticleFaqs(html: string): ArticleFaq[];
export function practiceLinksFor(blog: ArticleLike, max?: number): PracticeLink[];
export function pickRelatedArticles<T extends ArticleLike>(current: ArticleLike, catalog: T[], max?: number): T[];
export function adjacentArticles<T extends ArticleLike>(current: ArticleLike, catalog: T[]): { previous: T | null; next: T | null };
export function buildBlogSchema(blog: ArticleLike, faqs?: ArticleFaq[]): Record<string, unknown>;
export function articleDescription(blog: ArticleLike): string;
export interface ArticleCover {
  display: string;
  alt: string;
  social: string;
  branded: boolean;
  width: number;
  height: number;
}
export function articleCover(blog: ArticleLike): ArticleCover;
export function isReplacedCoverImage(blog: ArticleLike, src: string): boolean;
export function articleLead(blog: ArticleLike): string;
export function articleFaqs(blog: ArticleLike, preparedHtml: string): { faqs: ArticleFaq[]; separate: boolean };
export function modifiedTime(blog: ArticleLike): number;
export function visibleUpdateTime(blog: ArticleLike): number;
export function formatDate(time: number): string;
export function articleAuthorName(blog: ArticleLike): string;
export function resizedImageUrl(src: string, width: number): string;
export function formatArticleDate(blog: ArticleLike): string;
export function splitTitleHighlight(title?: string): [string, string];
export function readMinutes(blog: ArticleLike): number;
export function publishedTime(blog: ArticleLike): number;
