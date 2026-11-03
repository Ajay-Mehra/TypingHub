import React, { useState, useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import './CourseRevisionImport.css';
const { normalPracticeProfiles } = require('../../../data/normalPracticeProfiles') as typeof import('../../../data/normalPracticeProfiles');

interface Preview {
  digest: string;
  courseId: string;
  counts: { add: number; unassign: number; skipped: number };
  additions: string[];
  unassign: string[];
  backup: unknown;
  balance?: Record<'english' | 'hindi', Record<'easy' | 'medium' | 'hard', number>>;
}

const CourseRevisionImport: React.FC<{ onApplied: () => void; mode?: 'course' | 'general' | 'certificate' | 'normal' }> = ({ onApplied, mode = 'course' }) => {
  const general = mode === 'general';
  const certificate = mode === 'certificate';
  const normal = mode === 'normal';
  const [slug, setSlug] = useState(normalPracticeProfiles[0].slug);
  const profile = normalPracticeProfiles.find(p=>p.slug===slug)!;
  const bank = general || certificate || normal;
  const endpoint = normal ? `normal-practice-revision/${slug}` : certificate ? 'certificate-revision' : general ? 'general-practice-revision' : 'course-revision';
  const format = normal ? 'typinghub-normal-practice-revision-v1' : certificate ? 'typinghub-certificate-revision-v1' : general ? 'typinghub-general-practice-revision-v1' : 'typinghub-course-revision-v1';
  const headingId = useId();
  const [open, setOpen] = useState(false);
  const [revision, setRevision] = useState<unknown>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [backupSaved, setBackupSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const dialogRef = useRef<HTMLElement>(null);
  const busyRef = useRef(false);
  const selectionVersion = useRef(0);
  busyRef.current = busy;
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busyRef.current) { event.preventDefault(); setOpen(false); }
      if (event.key !== 'Tab') return;
      const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled), input:not(:disabled), summary, [tabindex="0"]') || []);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); previous?.focus(); };
  }, [open]);

  const request = async (apply: boolean) => {
    setBusy(true); setMessage('');
    if (!apply) { setPreview(null); setBackupSaved(false); }
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getAccessToken() || ''}` },
        body: JSON.stringify({ revision, dryRun: !apply, ...(apply ? { expectedDigest: preview?.digest } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error([data.message, ...(data.conflicts || [])].join('\n'));
      if (apply) {
        setMessage(`${data.data.added} added, ${data.data.unassigned} unassigned, ${data.data.skipped} already complete. No passages deleted.`);
        setPreview(null); setRevision(null); onApplied();
      } else { setPreview(data); setBackupSaved(false); }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Revision failed.');
      if (apply) { setPreview(null); onApplied(); }
    } finally { setBusy(false); }
  };
  const saveBackup = () => {
    if (!preview) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(preview.backup, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url;
    link.download = `${preview.courseId}-before-revision-${new Date().toISOString().slice(0, 10)}.json`;
    link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setBackupSaved(true);
  };
  const exportCurrent = async () => {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/${endpoint}`, {
        headers: { Authorization: `Bearer ${getAccessToken() || ''}` }, cache: 'no-store',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Export failed.');
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url;
      link.download = `${normal ? slug : mode}-current-${new Date().toISOString().slice(0, 10)}.json`;
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage(data.passages.length ? 'Current bank exported. Keep its originals manifest when preparing a replacement.' : 'No bank is published yet. Existing legacy passages are unchanged.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Export failed.'); }
    finally { setBusy(false); }
  };
  return <>
    <button type="button" className="directory-top-btn directory-import-btn" onClick={() => setOpen(true)}>{normal ? 'Normal test revision' : certificate ? 'Certificate passage revision' : general ? 'General practice revision' : 'Course revision'}</button>
    {open && createPortal(<div className="modal-overlay course-revision-overlay"><section ref={dialogRef} className="modal-content export-modal-modern course-revision-modal" role="dialog" aria-modal="true" aria-labelledby={headingId}>
      <div className="modal-header-modern"><h3 id={headingId}>{normal ? 'Publish normal test passages' : certificate ? 'Publish certificate assessment passages' : general ? 'Publish general practice passages' : 'Apply course passage revision'}</h3><button type="button" disabled={busy} onClick={() => setOpen(false)} aria-label={normal ? 'Close normal test revision' : general ? 'Close general practice revision' : 'Close course revision'}>×</button></div>
      <div className="modal-body-modern">
        <p>Upload a TypingHub revision JSON, preview its exact additions and unassignments, then save the backup before applying. Other course assignments are preserved.</p>
        {certificate && <p>Certificate-only English prose; publication activates after the complete reviewed bank is stored. Existing sittings retain their own passages and standards.</p>}
        {general && <p>The complete English/Hindi bank is published only after all passages have been added. Existing general practice stays available until then. Exam and course passages are not reassigned.</p>}
        {normal && <label>Normal test page<select aria-label="Normal test page" value={slug} disabled={busy} onChange={e=>{
          ++selectionVersion.current; setSlug(e.target.value); setRevision(null); setPreview(null); setBackupSaved(false); setMessage('');
        }}>{normalPracticeProfiles.map(p=><option key={p.slug} value={p.slug}>{p.title} /{p.slug}</option>)}</select></label>}
        {bank && <button type="button" disabled={busy} onClick={exportCurrent}>{normal ? 'Export selected test bank' : certificate ? 'Export current certificate bank' : 'Export current daily bank'}</button>}
        <label>Revision JSON<input type="file" accept=".json,application/json" disabled={busy} onChange={async event => {
          const version = ++selectionVersion.current;
          setPreview(null); setRevision(null); setBackupSaved(false); setMessage('');
          const file = event.target.files?.[0]; if (!file) return;
          try {
            const value = JSON.parse(await file.text());
            if (version !== selectionVersion.current) return;
            if (value.format !== format) throw new Error(`Choose a ${normal ? 'normal-practice' : certificate ? 'certificate' : general ? 'general-practice' : 'course'} revision file, not a regular passage export.`);
            if (normal && value.category !== profile.category) throw new Error('This revision belongs to a different normal test page. Select its matching page first.');
            setRevision(value);
          } catch (error) { if (version === selectionVersion.current) setMessage(error instanceof Error ? error.message : 'Invalid JSON.'); }
        }} /></label>
        {preview && <>
          <p><strong>{preview.courseId}</strong>: {preview.counts.add} additions; {preview.counts.unassign} unassignments; {preview.counts.skipped} already complete.</p>
          {general && preview.balance && <p>English: {preview.balance.english.easy} Easy / {preview.balance.english.medium} Medium / {preview.balance.english.hard} Hard. Hindi: {preview.balance.hindi.easy} Easy / {preview.balance.hindi.medium} Medium / {preview.balance.hindi.hard} Hard.</p>}
          {normal && preview.balance && Object.entries(preview.balance).map(([language,levels])=><p key={language}>{language}: {levels.easy} Easy / {levels.medium} Medium / {levels.hard} Hard.</p>)}
          <details><summary>Review passage titles</summary><h4>Add</h4><ul>{preview.additions.map(title => <li key={title}>{title}</li>)}</ul><h4>Unassign</h4><ul>{preview.unassign.map(title => <li key={title}>{title}</li>)}</ul></details>
          <button type="button" onClick={saveBackup}>Download originals backup</button>
        </>}
        {message && <p role="status" style={{ whiteSpace: 'pre-wrap' }}>{message}</p>}
      </div>
      <div className="modal-actions-modern">
        <button type="button" disabled={busy || !revision} onClick={() => request(false)}>Preview revision</button>
        <button type="button" disabled={busy || !preview || !backupSaved} onClick={() => request(true)}>{busy ? 'Working…' : 'Apply reviewed revision'}</button>
      </div>
    </section></div>, document.body)}
  </>;
};
export default CourseRevisionImport;
