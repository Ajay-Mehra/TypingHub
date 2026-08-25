/* Proves the Word-editor wiring at module level: every import resolves, every
   attributor and the table module register into the same Quill registry the
   editor uses, and the modules object is complete and referentially stable. */
import { Quill } from 'react-quill-new';
import { wordModules, SPECIAL_CHARS } from '../quillWordSetup';

describe('quillWordSetup', () => {
  it('registers style attributors with backward-compatible whitelists', () => {
    const font = Quill.import('attributors/style/font') as any;
    // legacy 11 keys must survive (published posts store them)
    ['roboto', 'roboto-serif', 'open-sans', 'lato', 'montserrat', 'poppins',
      'georgia', 'times-new-roman', 'courier-new', 'verdana', 'trebuchet-ms']
      .forEach(k => expect(font.whitelist).toContain(k));
    // Word-core additions
    ['arial', 'calibri', 'cambria', 'consolas'].forEach(k =>
      expect(font.whitelist).toContain(k));

    const size = Quill.import('attributors/style/size') as any;
    ['10px', '12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '36px', '48px']
      .forEach(v => expect(size.whitelist).toContain(v));
    expect(size.whitelist).toContain('72px');
  });

  it('registers the custom line-height attributor', () => {
    const lh = Quill.import('formats/lineheight') as any;
    expect(lh).toBeTruthy();
    expect(lh.whitelist).toEqual(['1', '1.15', '1.5', '2', '2.5', '3']);
  });

  it('registers the table module', () => {
    expect(Quill.import('modules/table-better')).toBeTruthy();
  });

  it('has undo/redo icons registered', () => {
    const icons = Quill.import('ui/icons') as any;
    expect(icons.undo).toContain('<svg');
    expect(icons.redo).toContain('<svg');
    expect(icons.growfont).toContain('<svg');
    expect(icons.shrinkfont).toContain('<svg');
  });

  it('exposes a complete, stable modules object', () => {
    expect(wordModules.history).toEqual({ delay: 500, maxStack: 200, userOnly: true });
    expect((wordModules as any)['table-better'].toolbarTable).toBe(true);
    expect((wordModules as any).keyboard.bindings).toBeTruthy();

    const container = (wordModules.toolbar as any).container as any[];
    const flat = JSON.stringify(container);
    // every Word ribbon feature present
    ['undo', 'redo', 'growfont', 'shrinkfont', 'bold', 'italic', 'underline',
      'strike', 'script', 'color', 'background', 'clean', 'header', 'list',
      'indent', 'lineheight', 'align', 'blockquote', 'code-block', '"code"',
      'link', 'image', 'video', 'table-better', 'insertChar']
      .forEach(f => expect(flat).toContain(f));

    const handlers = (wordModules.toolbar as any).handlers;
    ['undo', 'redo', 'growfont', 'shrinkfont', 'insertChar', 'image', 'video']
      .forEach(h => expect(typeof handlers[h]).toBe('function'));

    expect(SPECIAL_CHARS.length).toBeGreaterThan(30);
  });
});
