import React, { useMemo, useState } from 'react';
import { DIFFICULTY_LABELS, SOURCE_LABELS, PassageDetails, passageFreshness, passageOptionLabel, passageChoiceOrder } from '../../utils/passagePresentation';
import './PassageLibrary.css';

interface Props {
  passages: PassageDetails[];
  selectedIndex: number;
  disabled: boolean;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}

const PassageLibrary: React.FC<Props> = ({ passages, selectedIndex, disabled, onChange }) => {
  const [difficulty, setDifficulty] = useState('');
  const [freshness, setFreshness] = useState('');
  const [query, setQuery] = useState('');
  const [sourceType, setSourceType] = useState('');
  const [now] = useState(() => Date.now());
  const selected = passages[selectedIndex];
  const fresh = selected && passageFreshness(selected, now);
  const choices = useMemo(() => passages.map((passage, index) => ({ passage, index }))
    .filter(({ passage }) => (!difficulty || passage.difficulty === difficulty) &&
      (!freshness || passageFreshness(passage, now) === freshness) &&
      (!sourceType || passage.practiceSource === sourceType) &&
      (!query.trim() || (passage.title || '').toLowerCase().includes(query.trim().toLowerCase())))
    .sort(passageChoiceOrder),
  [passages, difficulty, freshness, query, sourceType, now]);

  return (
    <details className="th-passage-library">
      <summary>
        <span>Passage library <span className="th-passage-count">({passages.length})</span></span>
        <span className="th-passage-tags">
          {selected?.difficulty && <span className={`th-passage-tag th-passage-tag--${selected.difficulty}`}>{DIFFICULTY_LABELS[selected.difficulty]}</span>}
          {fresh && <span className="th-passage-tag th-passage-tag--fresh">{fresh}</span>}
          {selected?.practiceSource && <span className="th-passage-tag">{SOURCE_LABELS[selected.practiceSource]}</span>}
        </span>
      </summary>
      <div className="th-passage-library-body">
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
        <label className="th-passage-library-choice">Choose passage · {choices.length} matching
          <select value={choices.some(choice => choice.index === selectedIndex) ? selectedIndex : ''} onChange={onChange} disabled={disabled || choices.length === 0}>
            <option value="" disabled>{choices.length ? 'Choose a matching passage' : 'No passages match these filters'}</option>
            {choices.map(({ passage, index }) => <option key={index} value={index}>{passageOptionLabel(passage, index, now)}</option>)}
          </select>
        </label>
        <p className="th-passage-library-note">Difficulty estimates typing effort, not an exam cut-off. New and updated content is marked for 14 days. Filters never change a running attempt.</p>
        {selected?.practiceSource === 'original-fictional' && <p className="th-passage-library-note">Original practice scenario: its case numbers, parties and facts are fictional. It is not a past examination paper or a reported judgment.</p>}
        {selected?.source && <p className="th-passage-library-note">
          <a href={selected.source.url} target="_blank" rel="noopener noreferrer">Official source · PDF page {selected.source.pages}</a>
          {` · ${selected.source.title}${selected.source.exam ? ` · ${selected.source.exam}` : ''}${selected.source.testDate ? ` · ${selected.source.testDate}` : ''}. ${selected.source.note || ''}`}
        </p>}
      </div>
    </details>
  );
};

export default React.memo(PassageLibrary);
