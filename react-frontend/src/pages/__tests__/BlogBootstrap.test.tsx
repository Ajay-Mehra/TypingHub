import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import IndividualBlog from '../IndividualBlog';
import axios from 'axios';

jest.mock('axios');
jest.mock('react-helmet-async', () => ({ Helmet: () => null }));
jest.mock('../../components/common/AdSlot', () => ({ __esModule: true, default: () => null, createAdSlotBox: () => globalThis.document.createElement('div'), observeAndMountAdUnit: () => () => {} }));
const mockCache = new Map<string, unknown>();
jest.mock('../../utils/queryCache', () => ({ queryCache: {
  get: (key: string) => mockCache.get(key), set: (key: string, value: unknown) => mockCache.set(key, value)
} }));
const article = { _id: '111111111111111111111111', slug: 'public-first-paint', title: 'Public typing article', content: '<p>Public article body.</p>', createdAt: '2026-12-01', updatedAt: '2026-12-01', author: 'TypingHub Editorial', category: 'typing-tips' };
const Location = () => <><output data-testid="location">{useLocation().pathname}</output><Link to="/blog/next-public-article">Next fixture article</Link></>;
beforeEach(() => {
  mockCache.clear();
  window.scrollTo = jest.fn();
  (axios.get as jest.Mock).mockImplementation((url: string) => Promise.resolve({ data: url.endsWith('/comments') ? { comments: [] } : { blogs: [] } }));
  (axios.post as jest.Mock).mockResolvedValue({ data: { views: 1 } });
  const initial = document.createElement('script');
  initial.id = 'th-blog-bootstrap'; initial.type = 'application/json';
  initial.textContent = JSON.stringify({ generatedAt: Date.now(), blog: article, catalog: [article] });
  document.head.append(initial);
});
afterEach(() => { document.getElementById('th-blog-bootstrap')?.remove(); jest.clearAllMocks(); });

function show(identifier: string) {
  return render(<MemoryRouter initialEntries={[`/blog/${identifier}`]}>
    <Location /><Routes><Route path="/blog/:id" element={<IndividualBlog />} /></Routes>
  </MemoryRouter>);
}

test('published bootstrap paints the article immediately without full article/catalogue fetches', async () => {
  show(article.slug);
  expect(document.querySelector('.ind-article-body')?.textContent).toContain('Public article body.');
  expect(screen.queryByText('Loading article…')).toBeNull();
  await waitFor(() => expect(axios.get).toHaveBeenCalled());
  expect((axios.get as jest.Mock).mock.calls.every(([url]) => String(url).endsWith('/comments'))).toBe(true);
});

test('the article cover uses the uploaded image description instead of repeating the headline', async () => {
  const blog = { ...article, image: '/uploads/blog-images/chart.png', imageAlt: 'Gross and net WPM over five minutes' };
  document.getElementById('th-blog-bootstrap')!.textContent = JSON.stringify({ generatedAt: Date.now(), blog, catalog: [blog] });
  show(blog.slug);
  expect(await screen.findByRole('img', { name: blog.imageAlt })).toBeTruthy();
});

test('bootstrapped legacy article IDs still navigate to the canonical slug', async () => {
  show(article._id);
  expect(document.querySelector('.ind-article-body')?.textContent).toContain('Public article body.');
  await waitFor(() => expect(screen.getByTestId('location').textContent).toBe(`/blog/${article.slug}`));
  expect(screen.queryByText('Loading article…')).toBeNull();
});

test('an older CDN bootstrap stays visible during its background article refresh', async () => {
  document.getElementById('th-blog-bootstrap')!.textContent = JSON.stringify({ generatedAt: Date.now() - 600000, blog: article, catalog: [article] });
  let refresh!: (value: unknown) => void;
  (axios.get as jest.Mock).mockImplementation((url: string) => url.includes(`/blogs/slug/${article.slug}`)
    ? new Promise(resolve => { refresh = resolve; })
    : Promise.resolve({ data: url.endsWith('/comments') ? { comments: [] } : { blogs: [] } }));
  show(article.slug);
  await waitFor(() => expect(refresh).toBeDefined());
  expect(document.querySelector('.ind-article-body')?.textContent).toContain('Public article body.');
  expect(screen.queryByText('Loading article…')).toBeNull();
  await act(async () => { refresh({ data: { ...article, content: '<p>Refreshed public article.</p>' } }); });
  expect(document.querySelector('.ind-article-body')?.textContent).toContain('Refreshed public article.');
  expect((axios.get as jest.Mock).mock.calls.some(([url]) => /\/blogs(?:\?|$)/.test(String(url)))).toBe(false);
});

test('navigating to another slug clears the previous body while that article loads', async () => {
  let finishNext!: (value: unknown) => void;
  (axios.get as jest.Mock).mockImplementation((url: string) => url.includes('/blogs/slug/next-public-article')
    ? new Promise(resolve => { finishNext = resolve; })
    : Promise.resolve({ data: url.endsWith('/comments') ? { comments: [] } : { blogs: [] } }));
  show(article.slug);
  expect(document.querySelector('.ind-article-body')?.textContent).toContain('Public article body.');
  fireEvent.click(screen.getByRole('link', { name: 'Next fixture article' }));
  await waitFor(() => expect(finishNext).toBeDefined());
  expect(document.querySelector('.ind-article-body')).toBeNull();
  expect(screen.getByText('Loading article…')).toBeTruthy();
  await act(async () => { finishNext({ data: { ...article, _id: '222222222222222222222222', slug: 'next-public-article', content: '<p>Next public article body.</p>' } }); });
  expect(document.querySelector('.ind-article-body')?.textContent).toContain('Next public article body.');
});
