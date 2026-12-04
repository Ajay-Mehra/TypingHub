import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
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
const Location = () => <output data-testid="location">{useLocation().pathname}</output>;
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

test('bootstrapped legacy article IDs still navigate to the canonical slug', async () => {
  show(article._id);
  expect(document.querySelector('.ind-article-body')?.textContent).toContain('Public article body.');
  await waitFor(() => expect(screen.getByTestId('location').textContent).toBe(`/blog/${article.slug}`));
  expect(screen.queryByText('Loading article…')).toBeNull();
});
