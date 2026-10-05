/* ============================================================================
   quillWordSetup — Word-2013-style editor configuration for react-quill-new
   ----------------------------------------------------------------------------
   Everything Quill-related that must run ONCE, at module scope, before any
   <ReactQuill> mounts: attributor registration, the table module, toolbar
   icons, and the (referentially stable) modules object. BlogManager.tsx only
   imports { wordModules } and passes it straight through — a new modules
   object per render would destroy and re-create the editor.

   Backward compatibility contract: every whitelist below is a SUPERSET of the
   values already stored in published posts (the 11 legacy font keys, the 11
   legacy px sizes). Removing a value silently strips that format the next time
   an old post is opened for editing — never remove, only add.

   Public UI is locked in styles/blog-article-prose.css. The Blog Manager
   toolbar no longer exposes font/size/colour pickers; these attributors stay
   registered so old HTML still opens without Quill dropping unknown formats.
   ========================================================================== */
import { Quill } from 'react-quill-new';
import QuillTableBetter from 'quill-table-better';
import 'quill-table-better/dist/quill-table-better.css';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';

/* ── Fonts — style attributor (inline font-family with the whitelist key).
      Keys map to real stacks via CSS in BlogManager.css (editor) and
      IndividualBlog.css (public reader). */
export const FontStyle = Quill.import('attributors/style/font') as any;
FontStyle.whitelist = [
  'arial', 'calibri', 'cambria', 'consolas', 'roboto', 'roboto-serif',
  'open-sans', 'lato', 'montserrat', 'poppins', 'inter', 'georgia',
  'times-new-roman', 'courier-new', 'verdana', 'trebuchet-ms',
  'playfair-display', 'merriweather', 'nunito', 'raleway', 'ubuntu'
];

/* ── Sizes — style attributor (inline font-size). Word's ladder. */
export const SizeStyle = Quill.import('attributors/style/size') as any;
SizeStyle.whitelist = [
  '8px', '9px', '10px', '11px', '12px', '13px', '14px', '15px', '16px',
  '18px', '20px', '24px', '28px', '32px', '36px', '48px', '72px',
];

/* ── Line spacing — Word's paragraph spacing control. */
const Parchment = Quill.import('parchment') as any;
export const LineHeight = new Parchment.StyleAttributor('lineheight', 'line-height', {
  scope: Parchment.Scope.BLOCK,
  whitelist: ['1', '1.15', '1.5', '2', '2.5', '3'],
});

Quill.register(FontStyle, true);
Quill.register(SizeStyle, true);
Quill.register(LineHeight, true);
Quill.register({ 'modules/table-better': QuillTableBetter }, true);

/* ── Toolbar icons for the custom buttons (Quill has none for these) ── */
const icons = Quill.import('ui/icons') as any;
icons.undo =
  '<svg viewBox="0 0 18 18"><path class="ql-stroke" fill="none" d="M4 7h8.5a3.5 3.5 0 0 1 0 7H8"></path><path class="ql-fill" d="M7 3.5 3 7l4 3.5z"></path></svg>';
icons.redo =
  '<svg viewBox="0 0 18 18"><path class="ql-stroke" fill="none" d="M14 7H5.5a3.5 3.5 0 0 0 0 7H10"></path><path class="ql-fill" d="M11 3.5 15 7l-4 3.5z"></path></svg>';
icons.growfont =
  '<svg viewBox="0 0 18 18"><text x="2" y="13" font-size="11" font-weight="bold" class="ql-fill" style="stroke:none">A</text><path class="ql-stroke" fill="none" d="M13 9V4M10.5 6.5 13 4l2.5 2.5"></path></svg>';
icons.shrinkfont =
  '<svg viewBox="0 0 18 18"><text x="2" y="13" font-size="9" font-weight="bold" class="ql-fill" style="stroke:none">A</text><path class="ql-stroke" fill="none" d="M13 4v5M10.5 6.5 13 9l2.5-2.5"></path></svg>';

/* ── Word's highlighter + Microsoft Word standard theme palette ── */
export const HIGHLIGHT_PALETTE = [
  '#ffff00', '#00ff00', '#00ffff', '#ff00ff', '#0000ff', '#ff0000',
  '#000080', '#008080', '#008000', '#800080', '#800000', '#808000',
  '#808080', '#c0c0c0', '#fce5cd', '#fff2cc', '#d9ead3', '#cfe2f3',
  false,
];
export const TEXT_PALETTE = [
  '#000000', '#ffffff', '#434343', '#666666', '#999999', '#b7b7b7', '#cccccc', '#d9d9d9', '#efefef', '#f3f3f3',
  '#980000', '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#4a86e8', '#0000ff', '#9900ff', '#ff00ff',
  '#e6b8af', '#f4cccc', '#fce5cd', '#fff2cc', '#d9ead3', '#d0e0e3', '#c9daf8', '#cfe2f3', '#d9d2e9', '#ead1dc',
  '#dd7e6b', '#ea9999', '#f9cb9c', '#ffe599', '#b6d7a8', '#a2c4c9', '#a4c2f4', '#9fc5e8', '#b4a7d6', '#d5a6bd',
  '#cc4125', '#e06666', '#f6b26b', '#ffd966', '#93c47d', '#76a5af', '#6d9eeb', '#6fa8dc', '#8e7cc3', '#c27ba0',
  '#a61c1c', '#cc0000', '#e69138', '#f1c232', '#6aa84f', '#45818e', '#3c78d8', '#3d85c6', '#674ea7', '#a64d79',
  '#5b0f00', '#660000', '#783f04', '#7f6000', '#274e13', '#0c343d', '#1155cc', '#0b5394', '#351c75', '#741b47',
  false,
];

/* ── Symbol gallery (Word's Insert → Symbol) ── */
export const SPECIAL_CHARS = [
  '©', '®', '™', '§', '¶', '†', '‡', '•', '…', '—', '–',
  '±', '×', '÷', '≤', '≥', '≠', '≈', '√', '∞', '°', 'µ',
  '₹', '€', '£', '¥', '¢', '½', '¼', '¾',
  'α', 'β', 'γ', 'π', 'Ω', '→', '←', '↑', '↓', '⇒',
];

/* ── Direct Table Insertion Helper ── */
export function insertTableGrid(quill: any, rows = 3, cols = 3) {
  if (!quill) return;
  const tableModule = quill.getModule('table-better');
  if (tableModule && typeof tableModule.insertTable === 'function') {
    try {
      tableModule.insertTable(rows, cols);
      return;
    } catch (e) {
      console.warn('table-better error, fallback to HTML table:', e);
    }
  }
  const range = quill.getSelection(true) || { index: 0 };
  let headerCells = '';
  for (let c = 1; c <= cols; c++) {
    headerCells += `<th style="border:1px solid #cbd5e1; padding:8px 12px; background:#f8fafc; font-weight:700; text-align:left;">Header ${c}</th>`;
  }
  let bodyRows = '';
  for (let r = 1; r < rows; r++) {
    let cells = '';
    for (let c = 1; c <= cols; c++) {
      cells += `<td style="border:1px solid #cbd5e1; padding:8px 12px;">Row ${r}, Col ${c}</td>`;
    }
    bodyRows += `<tr>${cells}</tr>`;
  }
  const tableHTML = `<table style="width:100%; border-collapse:collapse; margin:14px 0; border:1px solid #cbd5e1;">
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table><p><br></p>`;
  quill.clipboard.dangerouslyPasteHTML(range.index, tableHTML);
  quill.setSelection(range.index + 1);
}

/* ── Helpers ── */
function normalizeVideoUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;
  const yt =
    url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,20})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url;
}

/* ── The modules object — module-level const, never re-created ── */
export const wordModules = {
  history: { delay: 500, maxStack: 200, userOnly: true },
  table: false,
  'table-better': {
    language: 'en_US',
    menus: ['column', 'row', 'merge', 'table', 'cell', 'wrap', 'delete'],
    toolbarTable: true,
  },
  keyboard: { bindings: (QuillTableBetter as any).keyboardBindings },
  toolbar: {
    container: '#word-ribbon-toolbar',
    handlers: {
      undo(this: any) {
        this.quill.history.undo();
      },
      redo(this: any) {
        this.quill.history.redo();
      },
      growfont(this: any) {
        stepFontSize(this.quill, +1);
      },
      shrinkfont(this: any) {
        stepFontSize(this.quill, -1);
      },
      'table-better'(this: any) {
        insertTableGrid(this.quill);
      },
      table(this: any) {
        insertTableGrid(this.quill);
      },
      insertChar(this: any, value: string) {
        if (!value) return;
        const range = this.quill.getSelection(true);
        this.quill.insertText(range.index, value, 'user');
        this.quill.setSelection(range.index + value.length);
      },
      image(this: any) {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute(
          'accept',
          'image/png,image/jpeg,image/jpg,image/gif,image/webp'
        );
        input.click();
        input.onchange = async () => {
          const file = input.files?.[0];
          if (!file) return;
          const token = getAccessToken();
          if (!token) {
            alert('Authentication required');
            return;
          }
          const formData = new FormData();
          formData.append('image', file);
          try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/upload-image`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}` },
              body: formData,
            });
            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.message || 'Image upload failed');
            }
            const data = await response.json();
            const quill = this.quill;
            if (quill) {
              const range = quill.getSelection(true);
              quill.insertEmbed(range.index, 'image', data.url, 'user');
              // Alt text for the inline image (accessibility + image search).
              const alt = window.prompt('Describe this image (alt text):', '') || '';
              if (alt.trim()) quill.formatText(range.index, 1, 'alt', alt.trim().slice(0, 160), 'user');
              quill.setSelection(range.index + 1);
            }
          } catch (err) {
            console.error('Image upload error:', err);
            alert(
              `${err instanceof Error ? err.message : 'Failed to upload image'}. Supported formats: PNG, JPG, GIF, WEBP. Max size: 5 MB.`
            );
          }
        };
      },
      video(this: any) {
        const url = prompt('YouTube ya video URL paste karo:');
        const embed = url && normalizeVideoUrl(url);
        if (embed) {
          const quill = this.quill;
          if (quill) {
            const range = quill.getSelection(true);
            quill.insertEmbed(range.index, 'video', embed);
            quill.setSelection(range.index + 1);
          }
        }
      },
    },
  },
};

/* Word's grow/shrink font: step the current size through the whitelist.
   Unsized text counts as 16px (the editor default). */
function stepFontSize(quill: any, dir: 1 | -1) {
  const range = quill.getSelection(true);
  if (!range) return;
  const ladder: string[] = SizeStyle.whitelist;
  const current = (quill.getFormat(range).size as string) || '16px';
  const idx = ladder.indexOf(current);
  const next = ladder[Math.min(ladder.length - 1, Math.max(0, (idx === -1 ? ladder.indexOf('16px') : idx) + dir))];
  if (next && next !== current) quill.format('size', next, 'user');
}
