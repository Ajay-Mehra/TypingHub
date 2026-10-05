import {
  articleLinks,
  countWords,
  examLinkTargets,
  isTestPagePath,
  seoChecklist,
  slugify
} from '../blogSeo';

const byId = (checks: ReturnType<typeof seoChecklist>, id: string) => checks.find((c) => c.id === id)!;

describe('blogSeo', () => {
  it('counts words and normalises slugs like the server', () => {
    expect(countWords('<p>One two</p><p>three&nbsp;four</p>')).toBe(4);
    expect(countWords('&lt;p>Encoded words here&lt;/p>')).toBe(3);
    expect(slugify('  SSC CGL: Typing Tips!! ')).toBe('ssc-cgl-typing-tips');
    expect(slugify('Café Naïve')).toBe('cafe-naive');
  });

  it('recognises internal links and exam test pages', () => {
    const links = articleLinks('<a href="/ssc-cgl-test">a</a><a href="https://typinghub.in/typing-test/?x=1">b</a><a href="https://example.com">c</a>');
    expect(links.map((l) => l.internalPath)).toEqual(['/ssc-cgl-test', '/typing-test', null]);
    expect(isTestPagePath('/ssc-chsl-test')).toBe(true);
    expect(isTestPagePath('/about-us')).toBe(false);
    expect(examLinkTargets().some((t) => t.path === '/rrb-ntpc-test')).toBe(true);
  });

  it('passes a well-formed post and flags a thin one', () => {
    const body = `<p>SSC typing tips for beginners.</p><h2>Plan</h2><p>${'word '.repeat(820)}</p><h2>Practice</h2>`
      + '<p><a href="/ssc-cgl-test">CGL</a> and <a href="/ssc-chsl-test">CHSL</a></p>';
    const good = seoChecklist({
      title: 'SSC typing tips: a 30-day plan for beginners',
      metaDescription: 'A practical 30-day SSC typing plan: daily drills, speed targets and mock tests to move from 25 to 35 WPM with fewer errors before the skill test.',
      content: body,
      image: '/uploads/blog-images/cover.png',
      imageAlt: 'Typing practice on a keyboard',
      focusKeyword: 'SSC typing',
      faqs: [{ question: 'How long?', answer: '30 days.' }]
    });
    expect(good.filter((c) => c.level !== 'pass').map((c) => c.id)).toEqual([]);

    const thin = seoChecklist({ title: 'Hi', content: '<h1>Big</h1><p>Short.</p><h4>Deep</h4>' });
    expect(byId(thin, 'title').level).toBe('fail');
    expect(byId(thin, 'description').level).toBe('fail');
    expect(byId(thin, 'cover').level).toBe('fail');
    expect(byId(thin, 'test-links').level).toBe('fail');
    expect(byId(thin, 'headings').level).toBe('fail');
    expect(byId(thin, 'words').level).toBe('fail');
  });
});
