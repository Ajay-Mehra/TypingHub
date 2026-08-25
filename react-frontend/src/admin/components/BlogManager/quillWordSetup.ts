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
   ========================================================================== */
import { Quill } from 'react-quill-new';
import QuillTableBetter from 'quill-table-better';
import 'quill-table-better/dist/quill-table-better.css';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';

/* ── Fonts — style attributor (inline font-family with the whitelist key).
      Keys map to real stacks via CSS in BlogManager.css (editor) and
      IndividualBlog.css (public reader). Legacy 11 + Word-core 4. */
const FontStyle = Quill.import('attributors/style/font') as any;
FontStyle.whitelist = [
  'arial', 'calibri', 'cambria', 'consolas',
  'roboto', 'roboto-serif', 'open-sans', 'lato', 'montserrat', 'poppins',
  'georgia', 'times-new-roman', 'courier-new', 'verdana', 'trebuchet-ms',
];

/* ── Sizes — style attributor (inline font-size). Word's ladder, superset of
      the legacy 11 values. */
const SizeStyle = Quill.import('attributors/style/size') as any;
SizeStyle.whitelist = [
  '8px', '9px', '10px', '11px', '12px', '13px', '14px', '15px', '16px',
  '18px', '20px', '24px', '28px', '32px', '36px', '48px', '72px',
];

/* ── Line spacing — Word's paragraph spacing control. Quill has no native
      format, so a block-scope StyleAttributor emits inline line-height. */
const Parchment = Quill.import('parchment') as any;
const LineHeight = new Parchment.StyleAttributor('lineheight', 'line-height', {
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

/* ── Word's highlighter + a Word-like text palette ── */
const HIGHLIGHT_PALETTE = [
  '#ffff00', '#00ff00', '#00ffff', '#ff00ff', '#0000ff', '#ff0000',
  '#000080', '#008080', '#008000', '#800080', '#800000', '#808000',
  '#808080', '#c0c0c0', false,
];
const TEXT_PALETTE = [
  '#000000', '#262626', '#404040', '#595959', '#7f7f7f', '#a6a6a6', '#d9d9d9', '#ffffff',
  '#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0',
  '#1e3a8a', '#002060', '#7030a0', '#e60000', '#ff9900', '#008a00', '#0066cc', '#9933ff',
  false,
];

/* ── Symbol gallery (Word's Insert → Symbol) ── */
export const SPECIAL_CHARS = [
  '©', '®', '™', '§', '¶', '†', '‡', '•', '…', '—', '–',
  '±', '×', '÷', '≤', '≥', '≠', '≈', '√', '∞', '°', 'µ',
  '₹', '€', '£', '¥', '¢', '½', '¼', '¾',
  'α', 'β', 'γ', 'π', 'Ω', '→', '←', '↑', '↓', '⇒',
];

/* ── Helpers ── */
function normalizeVideoUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;
  // youtube.com/watch?v=ID | youtu.be/ID | youtube.com/shorts/ID | already /embed/
  const yt =
    url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,20})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  // anything else: trust the author (Quill embeds it as an iframe src)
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
    container: [
      // ── Home: clipboard-ish + font group ──
      ['undo', 'redo'],
      [{ font: FontStyle.whitelist }, { size: SizeStyle.whitelist }],
      ['growfont', 'shrinkfont'],
      ['bold', 'italic', 'underline', 'strike'],
      [{ script: 'sub' }, { script: 'super' }],
      [{ color: TEXT_PALETTE }, { background: HIGHLIGHT_PALETTE }],
      ['clean'],
      // ── Paragraph group ──
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      [{ list: 'ordered' }, { list: 'bullet' }, { list: 'check' }],
      [{ indent: '-1' }, { indent: '+1' }],
      [{ lineheight: ['1', '1.15', '1.5', '2', '2.5', '3'] }],
      [{ align: [] }],
      // ── Insert group ──
      ['blockquote', 'code-block', 'code'],
      ['link', 'image', 'video'],
      ['table-better'],
      [{ insertChar: SPECIAL_CHARS }],
    ],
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
          'image/png,image/jpeg,image/jpg,image/gif,image/webp,image/svg+xml'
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
            if (!response.ok) throw new Error('Image upload failed');
            const data = await response.json();
            const quill = this.quill;
            if (quill) {
              const range = quill.getSelection(true);
              quill.insertEmbed(range.index, 'image', data.url);
              quill.setSelection(range.index + 1);
            }
          } catch (err) {
            console.error('Image upload error:', err);
            alert(
              'Failed to upload image. Supported formats: PNG, JPG, JPEG, GIF, WEBP, SVG. Max size: 5MB.'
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
