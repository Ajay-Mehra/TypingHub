/* ============================================================================
   blogSeo - pure helpers for the Blog Manager editor: word count, slug
   preview, the SEO checklist and the internal-link targets. No React here so
   the rules can be unit tested.
   ========================================================================== */
import { examUniqueCopy } from '../../../data/examUniqueCopy';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SeoInput {
  title?: string;
  metaTitle?: string;
  metaDescription?: string;
  summary?: string;
  slug?: string;
  content?: string;
  image?: string;
  imageAlt?: string;
  focusKeyword?: string;
  faqs?: FaqItem[];
}

export type CheckLevel = 'pass' | 'warn' | 'fail';

export interface SeoCheck {
  id: string;
  label: string;
  detail: string;
  level: CheckLevel;
}

export interface LinkTarget {
  path: string;
  label: string;
  group: 'Exam tests' | 'Practice & courses' | 'Blog posts';
}

/** Text of an HTML fragment (tags removed, entities collapsed to spaces). */
export const htmlToText = (html?: string): string => (html || '')
  .replace(/&lt;/g, '<')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&[a-z#0-9]+;/gi, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export const countWords = (html?: string): number => {
  const text = htmlToText(html);
  return text ? text.split(' ').length : 0;
};

export const readMinutes = (html?: string): number => Math.max(1, Math.ceil(countWords(html) / 200));

/** Same normalisation as the server (utils/blogAdmin.js toSlug). */
export const slugify = (value?: string): string => (value || '')
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .trim()
  .replace(/[^a-z0-9\s_-]/g, '')
  .replace(/[\s_]+/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 120)
  .replace(/-+$/g, '');

const SITE_HOST = /^https?:\/\/(www\.)?typinghub\.in/i;

/** Every href in the article, internal ones reduced to a site path. */
export const articleLinks = (html?: string): { href: string; internalPath: string | null }[] => {
  const links: { href: string; internalPath: string | null }[] = [];
  const pattern = /<a\b[^>]*\bhref\s*=\s*("([^"]*)"|'([^']*)')/gi;
  let match: RegExpExecArray | null;
  const source = (html || '').replace(/&lt;/g, '<');
  while ((match = pattern.exec(source)) !== null) {
    const href = (match[2] ?? match[3] ?? '').trim();
    let internalPath: string | null = null;
    if (href.startsWith('/') && !href.startsWith('//')) internalPath = href;
    else if (SITE_HOST.test(href)) internalPath = href.replace(SITE_HOST, '') || '/';
    if (internalPath) internalPath = internalPath.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
    links.push({ href, internalPath });
  }
  return links;
};

const STATIC_TARGETS: LinkTarget[] = [
  { path: '/typing-test', label: 'Free typing test', group: 'Practice & courses' },
  { path: '/exam-wise-test', label: 'Exam-wise typing tests', group: 'Practice & courses' },
  { path: '/typing-certificate-test', label: 'Typing certificate test', group: 'Practice & courses' },
  { path: '/live-typing-test', label: 'Daily live typing test', group: 'Practice & courses' },
  { path: '/typing-level-practice', label: 'Level-wise typing practice', group: 'Practice & courses' },
  { path: '/create-test', label: 'Create your own typing test', group: 'Practice & courses' },
  { path: '/typing-course', label: 'Typing courses', group: 'Practice & courses' },
  { path: '/courses/complete-typing-course', label: 'Complete typing course', group: 'Practice & courses' }
];

/** Exam test pages, from the same data the exam pages and crawler use. */
export const examLinkTargets = (): LinkTarget[] => Object.entries(examUniqueCopy)
  .map(([route, copy]) => ({
    path: `/${route}`,
    label: (copy.heading || route).replace(/\s*Typing Test$/i, '') + ' typing test',
    group: 'Exam tests' as const
  }))
  .sort((a, b) => a.label.localeCompare(b.label));

export const staticLinkTargets = (): LinkTarget[] => STATIC_TARGETS;

const EXAM_PATHS = new Set(Object.keys(examUniqueCopy).map((route) => `/${route}`));

/** True for exam / practice pages (the links the checklist asks for). */
export const isTestPagePath = (path: string): boolean => (
  EXAM_PATHS.has(path) || /-test$/.test(path) || STATIC_TARGETS.some((t) => t.path === path)
);

const headingLevels = (html?: string): number[] => {
  const levels: number[] = [];
  const pattern = /<h([1-6])\b/gi;
  let match: RegExpExecArray | null;
  const source = (html || '').replace(/&lt;/g, '<');
  while ((match = pattern.exec(source)) !== null) levels.push(Number(match[1]));
  return levels;
};

const imagesWithoutAlt = (html?: string): number => {
  const source = (html || '').replace(/&lt;/g, '<');
  const images = source.match(/<img\b[^>]*>/gi) || [];
  return images.filter((tag) => !/\balt\s*=\s*("[^"]+"|'[^']+')/i.test(tag)).length;
};

const level = (ok: boolean, warnOnly = false): CheckLevel => (ok ? 'pass' : (warnOnly ? 'warn' : 'fail'));

/** The editor's SEO checklist. Order is the order shown. */
export const seoChecklist = (input: SeoInput): SeoCheck[] => {
  const checks: SeoCheck[] = [];
  const seoTitle = (input.metaTitle || input.title || '').trim();
  const description = (input.metaDescription || input.summary || '').trim();
  const slug = (input.slug || '').trim() || slugify(input.title);
  const words = countWords(input.content);
  const links = articleLinks(input.content);
  const testLinks = new Set(links.map((l) => l.internalPath).filter((p): p is string => !!p && isTestPagePath(p)));
  const internalCount = links.filter((l) => l.internalPath).length;
  const levels = headingLevels(input.content);
  const keyword = (input.focusKeyword || '').trim().toLowerCase();

  checks.push({
    id: 'title',
    label: 'Search title length',
    detail: `${seoTitle.length} characters (aim for 30-60).`,
    level: seoTitle.length >= 30 && seoTitle.length <= 60 ? 'pass' : (seoTitle.length >= 15 && seoTitle.length <= 70 ? 'warn' : 'fail')
  });
  checks.push({
    id: 'description',
    label: 'Meta description length',
    detail: description
      ? `${description.length} characters (aim for 120-160).${input.metaDescription ? '' : ' Using the summary.'}`
      : 'Missing. Google will pick text from the article.',
    level: description.length >= 120 && description.length <= 160 ? 'pass' : (description ? 'warn' : 'fail')
  });
  checks.push({
    id: 'slug',
    label: 'URL slug',
    detail: slug ? `/blog/${slug}${slug.length > 75 ? ' (long; keep it under 75)' : ''}` : 'Empty. Add a title or a slug.',
    level: slug ? level(slug.length <= 75, true) : 'fail'
  });
  checks.push({
    id: 'cover',
    label: 'Cover image with alt text',
    detail: !input.image ? 'No cover image.' : (input.imageAlt?.trim() ? 'Cover and alt text set.' : 'Add alt text describing the cover.'),
    level: input.image && input.imageAlt?.trim() ? 'pass' : (input.image ? 'warn' : 'fail')
  });
  checks.push({
    id: 'test-links',
    label: 'Links to TypingHub test pages',
    detail: `${testLinks.size} distinct test/practice page${testLinks.size === 1 ? '' : 's'} linked (need 2). ${internalCount} internal link${internalCount === 1 ? '' : 's'} in total.`,
    level: testLinks.size >= 2 ? 'pass' : (testLinks.size === 1 ? 'warn' : 'fail')
  });

  const h2Count = levels.filter((l) => l === 2).length;
  const hasH1 = levels.includes(1);
  let skipped = false;
  for (let i = 1; i < levels.length; i += 1) {
    if (levels[i] > levels[i - 1] + 1) skipped = true;
  }
  const headingProblems = [
    hasH1 ? 'remove Heading 1 from the body (the post title is the H1)' : '',
    h2Count < 2 ? `use at least 2 Heading 2 sections (found ${h2Count})` : '',
    skipped ? 'do not skip levels (H2 then H4)' : ''
  ].filter(Boolean);
  checks.push({
    id: 'headings',
    label: 'Heading structure',
    detail: headingProblems.length ? `To fix: ${headingProblems.join('; ')}.` : `${h2Count} sections, levels in order.`,
    level: headingProblems.length === 0 ? 'pass' : (hasH1 || h2Count === 0 ? 'fail' : 'warn')
  });

  checks.push({
    id: 'words',
    label: 'Article length',
    detail: `${words} words, about ${readMinutes(input.content)} min read (aim for 800+ for a full guide).`,
    level: words >= 800 ? 'pass' : (words >= 500 ? 'warn' : 'fail')
  });

  const missingAlt = imagesWithoutAlt(input.content);
  if (missingAlt > 0) {
    checks.push({
      id: 'body-alt',
      label: 'Images in the article',
      detail: `${missingAlt} image${missingAlt === 1 ? ' has' : 's have'} no alt text.`,
      level: 'warn'
    });
  }

  if (keyword) {
    const firstPara = htmlToText(((input.content || '').replace(/&lt;/g, '<').match(/<p\b[^>]*>[\s\S]*?<\/p>/i) || [''])[0]).toLowerCase();
    const where = [
      seoTitle.toLowerCase().includes(keyword) ? 'title' : '',
      description.toLowerCase().includes(keyword) ? 'description' : '',
      firstPara.includes(keyword) ? 'first paragraph' : '',
      slug.includes(slugify(keyword)) ? 'slug' : ''
    ].filter(Boolean);
    checks.push({
      id: 'keyword',
      label: 'Focus keyword placement',
      detail: where.length ? `Found in: ${where.join(', ')}.` : 'Not found in the title, description, first paragraph or slug.',
      level: where.length >= 3 ? 'pass' : (where.length ? 'warn' : 'fail')
    });
  }

  const faqCount = (input.faqs || []).filter((f) => f.question.trim() && f.answer.trim()).length;
  checks.push({
    id: 'faqs',
    label: 'FAQ section (optional)',
    detail: faqCount ? `${faqCount} question${faqCount === 1 ? '' : 's'} for the FAQ block.` : 'None added. Optional.',
    level: faqCount ? 'pass' : 'warn'
  });

  return checks;
};

export const checklistScore = (checks: SeoCheck[]): { pass: number; total: number } => ({
  pass: checks.filter((c) => c.level === 'pass').length,
  total: checks.length
});
