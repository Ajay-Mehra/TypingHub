# UI fonts

Montserrat and Inter are self-hosted Google Fonts files. Their SIL OFL 1.1
licenses are included here. Original subsets are retained unchanged.

`montserrat-critical.316ed95929.woff2` is derived from the original Latin
Montserrat file. It retains variable weights, shaping features, hints and
license metadata, with ASCII, common punctuation and the section/copyright,
middle-dot and multiplication symbols used by the UI. The final font-face
in `public/index.html` selects it for those characters. Accented Latin and
other scripts continue to use the original subsets. The initial preload now
downloads 26,324 bytes. The previous 25,120-byte subset omitted symbols such as
the footer copyright, causing an additional 37,956-byte Latin download on Home.
The older subset is retained for previously published HTML.

To regenerate, install `fonttools==4.65.0` and `brotli==1.2.0` in a separate
Python environment and run `python scripts/subset-ui-font.py` from the frontend
directory. Update both the preload and the last Montserrat font-face if the
content hash changes. The generated binary is checked in; production builds
do not need Python or fontTools.
