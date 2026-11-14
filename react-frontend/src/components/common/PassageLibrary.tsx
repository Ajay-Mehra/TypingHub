import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DIFFICULTY_LABELS, SOURCE_LABELS, PassageDetails, passageFreshness, passageOptionLabel, orderedPassageChoices, passageDisplayTitle } from '../../utils/passagePresentation';
import './PassageLibrary.css';
import PassageAttribution from './PassageAttribution';

interface Props {
  passages: PassageDetails[];
  selectedIndex: number;
  disabled: boolean;
  onChange: (index: number) => void;
  children?: React.ReactNode;
  dailyPractice?: { scope: 'today' | 'all'; day: string; total: number; onScopeChange: (scope: 'today' | 'all') => void };
}

const passageTitle = (passage: PassageDetails, position: number) => `${position + 1}. ${passageDisplayTitle(passage)}`;
const PassageTags: React.FC<{ passage?: PassageDetails; now: number }> = ({ passage, now }) => {
  const fresh = passage && passageFreshness(passage, now);
  return <span className="th-passage-tags">
    {passage?.difficulty && <span className={`th-passage-tag th-passage-tag--${passage.difficulty}`}>{DIFFICULTY_LABELS[passage.difficulty]}</span>}
    {fresh && <span className="th-passage-tag th-passage-tag--fresh">{fresh}</span>}
  </span>;
};

const PassageLibrary: React.FC<Props> = ({ passages, selectedIndex, disabled, onChange, children, dailyPractice }) => {
  const [open, setOpen] = useState(false);
  const dialogId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [difficulty, setDifficulty] = useState('');
  const [freshness, setFreshness] = useState('');
  const [query, setQuery] = useState('');
  const [sourceType, setSourceType] = useState('');
  const [now] = useState(() => Date.now());
  const ordered = useMemo(() => orderedPassageChoices(passages), [passages]);
  const selectedChoice = ordered.find(choice => choice.index === selectedIndex);
  const selected = selectedChoice?.passage;
  const choices = useMemo(() => ordered
    .filter(({ passage }) => (!difficulty || passage.difficulty === difficulty) &&
      (!freshness || passageFreshness(passage, now) === freshness) &&
      (!sourceType || passage.practiceSource === sourceType) &&
      (!query.trim() || passageDisplayTitle(passage).toLowerCase().includes(query.trim().toLowerCase()))),
  [ordered, difficulty, freshness, query, sourceType, now]);

  useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
  useEffect(() => {
    if (!open || disabled) return;
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    const overlay = dialog?.parentElement;
    const madeInert = Array.from(document.body.children).filter(element => element !== overlay &&
      !element.hasAttribute('inert') && !/^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(element.tagName));
    madeInert.forEach(element => element.setAttribute('inert', ''));
    dialog?.querySelector<HTMLInputElement>('input[type="search"]')?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); setOpen(false); }
      if (event.key !== 'Tab') return;
      const items = Array.from(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href]') || []);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog?.contains(document.activeElement))) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog?.contains(document.activeElement))) {
        event.preventDefault(); first?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      madeInert.forEach(element => element.removeAttribute('inert'));
      if (trigger?.isConnected) trigger.focus();
    };
  }, [open, disabled]);

  return <>
    <div className="selector-group selector-group--shrink th-passage-picker">
      <span className="selector-label">{dailyPractice ? 'Daily practice' : 'Passage'}</span>
      <button type="button" ref={triggerRef} className="th-passage-picker-button" disabled={disabled}
        aria-label="Open passage library" aria-haspopup="dialog" aria-expanded={open && !disabled} aria-controls={open ? dialogId : undefined}
        title={selectedChoice ? passageOptionLabel(selectedChoice.passage, selectedChoice.position, now) : 'Choose a passage'} onClick={() => setOpen(true)}>
        <span className="th-passage-title">{selectedChoice ? passageTitle(selectedChoice.passage, selectedChoice.position) : 'Choose a passage'}</span>
        <PassageTags passage={selected} now={now} />
        <span className="th-passage-caret" aria-hidden="true">▾</span>
      </button>
    </div>
    {open && !disabled && createPortal(<div className="th-passage-library-overlay" onClick={event => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section id={dialogId} ref={dialogRef} className="th-passage-library" role="dialog" aria-modal="true" aria-labelledby={`${dialogId}-title`}>
        <div className="th-passage-library-header">
          <h2 id={`${dialogId}-title`}>Passage library <span className="th-passage-count">({passages.length})</span></h2>
          <button type="button" className="th-passage-library-close" aria-label="Close passage library" onClick={() => setOpen(false)}>×</button>
        </div>
        <div className="th-passage-library-body">
          {children}
          {dailyPractice && <div className="th-practice-scope">
            <div role="group" aria-label="Practice passage collection">
              <button type="button" aria-pressed={dailyPractice.scope === 'today'} disabled={disabled} onClick={() => { setDifficulty(''); setFreshness(''); setQuery(''); setSourceType(''); dailyPractice.onScopeChange('today'); }}>Today’s practice</button>
              <button type="button" aria-pressed={dailyPractice.scope === 'all'} disabled={disabled} onClick={() => { setDifficulty(''); setFreshness(''); setQuery(''); setSourceType(''); dailyPractice.onScopeChange('all'); }}>All passages ({dailyPractice.total})</button>
            </div>
            <p>Daily Practice — refreshed every day · {dailyPractice.day} (India time). One Easy, Medium and Hard passage per language; selections rotate through the bank.</p>
          </div>}
        <div className="th-passage-filters">
          <label>Difficulty<select value={difficulty} onChange={e => setDifficulty(e.target.value)} disabled={disabled}>
            <option value="">All levels</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </select></label>
          <label>Freshness<select value={freshness} onChange={e => setFreshness(e.target.value)} disabled={disabled}>
            <option value="">All passages</option><option value="NEW">New</option><option value="UPDATED">Updated</option>
          </select></label>
          <label>Source<select value={sourceType} onChange={e => setSourceType(e.target.value)} disabled={disabled}>
            <option value="">All sources</option>{Object.entries(SOURCE_LABELS).map(([value,label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
          <label>Find a passage<input type="search" placeholder="Search titles" value={query} onChange={e => setQuery(e.target.value)} disabled={disabled} /></label>
        </div>
        <p className="th-passage-list-label">Choose passage · {choices.length} matching</p>
        {choices.length ? <ul className="th-passage-list" aria-label="Choose a passage">
          {choices.map(({ passage, index, position }) => <li key={index}>
            <button type="button" className="th-passage-choice" data-passage-index={index} disabled={disabled}
              aria-pressed={index === selectedIndex} title={passageOptionLabel(passage, position, now)} onClick={() => { onChange(index); setOpen(false); }}>
              <span className="th-passage-title">{passageTitle(passage, position)}</span>
              <PassageTags passage={passage} now={now} />
            </button>
          </li>)}
        </ul> : <p className="th-passage-empty" role="status">No passages match these filters</p>}
        <p className="th-passage-library-note">Passages are ordered Easy → Medium → Hard. Difficulty estimates typing effort, not an exam cut-off. New and updated content is marked for 14 days.</p>
        {selected?.content && <p className="th-passage-library-note">Selected passage: {selected.content.length.toLocaleString('en-IN')} characters including spaces. This reference length is different from the number of physical keys you press while correcting mistakes.</p>}
        {selected?.practiceSource === 'original-practice' && <p className="th-passage-library-note">Original practice passage, prepared for training. It is not an authenticated previous-year examination paper.</p>}
        {selected?.practiceSource === 'original-fictional' && <p className="th-passage-library-note">Original practice scenario: its case numbers, parties and facts are fictional. It is not a past examination paper or a reported judgment.</p>}
        <PassageAttribution passage={selected}/>
        {selected?.source?.url?.trim() && selected.source.title?.trim() && selected.practiceSource!=='licensed-excerpt' && <p className="th-passage-library-note">
          <a href={selected.source.url} target="_blank" rel="noopener noreferrer">Official source{selected.source.pages?.trim() ? ` · PDF page ${selected.source.pages}` : ''}</a>
          {` · ${selected.source.title}${selected.source.exam ? ` · ${selected.source.exam}` : ''}${selected.source.testDate ? ` · ${selected.source.testDate}` : ''}. ${selected.source.note || ''}`}
        </p>}
        </div>
      </section>
    </div>, document.body)}
  </>;
};

export default React.memo(PassageLibrary);
