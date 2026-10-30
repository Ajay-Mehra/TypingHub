import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import './CourseRevisionImport.css';

interface Preview {
  digest: string;
  courseId: string;
  counts: { add: number; unassign: number; skipped: number };
  additions: string[];
  unassign: string[];
  backup: unknown;
}

const CourseRevisionImport: React.FC<{ onApplied: () => void }> = ({ onApplied }) => {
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
      const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), summary, [tabindex="0"]') || []);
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
      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/course-revision`, {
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
  return <>
    <button type="button" className="directory-top-btn directory-import-btn" onClick={() => setOpen(true)}>Course revision</button>
    {open && createPortal(<div className="modal-overlay course-revision-overlay"><section ref={dialogRef} className="modal-content export-modal-modern course-revision-modal" role="dialog" aria-modal="true" aria-labelledby="course-revision-title">
      <div className="modal-header-modern"><h3 id="course-revision-title">Apply course passage revision</h3><button type="button" disabled={busy} onClick={() => setOpen(false)} aria-label="Close course revision">×</button></div>
      <div className="modal-body-modern">
        <p>Upload a TypingHub revision JSON, preview its exact additions and unassignments, then save the backup before applying. Other course assignments are preserved.</p>
        <label>Revision JSON<input type="file" accept=".json,application/json" disabled={busy} onChange={async event => {
          const version = ++selectionVersion.current;
          setPreview(null); setRevision(null); setBackupSaved(false); setMessage('');
          const file = event.target.files?.[0]; if (!file) return;
          try {
            const value = JSON.parse(await file.text());
            if (version !== selectionVersion.current) return;
            if (value.format !== 'typinghub-course-revision-v1') throw new Error('Choose a course revision file, not a regular passage export.');
            setRevision(value);
          } catch (error) { if (version === selectionVersion.current) setMessage(error instanceof Error ? error.message : 'Invalid JSON.'); }
        }} /></label>
        {preview && <>
          <p><strong>{preview.courseId}</strong>: {preview.counts.add} additions; {preview.counts.unassign} unassignments; {preview.counts.skipped} already complete.</p>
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
