import { buildParagraphReview } from '../paragraphReview';

describe('buildParagraphReview', () => {
  it('handles empty text gracefully', () => {
    const res = buildParagraphReview('', '');
    expect(res.hasData).toBe(false);
    expect(res.typedTokens).toEqual([]);
  });

  it('correctly marks exact matches', () => {
    const p = 'The quick brown fox';
    const t = 'The quick brown fox';
    const res = buildParagraphReview(p, t);

    expect(res.hasData).toBe(true);
    expect(res.stats.correctWords).toBe(4);
    expect(res.stats.wrongWords).toBe(0);
    expect(res.typedTokens.every(tok => tok.status === 'correct')).toBe(true);
  });

  it('identifies misspelled words with expected text', () => {
    const p = 'government examination authority';
    const t = 'goverment examination autority';
    const res = buildParagraphReview(p, t);

    expect(res.hasData).toBe(true);
    expect(res.stats.correctWords).toBe(1); // examination
    expect(res.stats.wrongWords).toBe(2); // goverment, autority

    const wrongTokens = res.typedTokens.filter(tok => tok.status === 'wrong');
    expect(wrongTokens.length).toBe(2);
    expect(wrongTokens[0].text).toBe('goverment');
    expect(wrongTokens[0].expected).toBe('government');
    expect(wrongTokens[1].text).toBe('autority');
    expect(wrongTokens[1].expected).toBe('authority');
  });

  it('identifies skipped words as missing tokens', () => {
    const p = 'The supreme court of india decided';
    const t = 'The supreme of india decided'; // skipped 'court'
    const res = buildParagraphReview(p, t);

    expect(res.hasData).toBe(true);
    const missing = res.typedTokens.filter(tok => tok.status === 'missing');
    expect(missing.length).toBe(1);
    expect(missing[0].text).toBe('court');
  });

  it('works seamlessly with Hindi Devanagari text', () => {
    const p = 'भारत सरकार के नियम';
    const t = 'भारत सरकर के नियम'; // 'सरकर' typo
    const res = buildParagraphReview(p, t);

    expect(res.hasData).toBe(true);
    expect(res.stats.correctWords).toBe(3);
    expect(res.stats.wrongWords).toBe(1);

    const wrong = res.typedTokens.find(tok => tok.status === 'wrong');
    expect(wrong).toBeDefined();
    expect(wrong?.text).toBe('सरकर');
    expect(wrong?.expected).toBe('सरकार');
  });
});
