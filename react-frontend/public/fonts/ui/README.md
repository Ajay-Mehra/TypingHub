# UI fonts

Montserrat and Inter are self-hosted Google Fonts files. Their SIL OFL 1.1
licenses are included here. Original subsets are retained unchanged.

`montserrat-critical.94320b95bd.woff2` is derived from the original Latin
Montserrat file. It retains variable weights, shaping features, hints and
license metadata, with ASCII and common punctuation only. The final font-face
in `public/index.html` selects it for those characters. Accented Latin and
other scripts continue to use the original subsets. The initial preload now
downloads 25,120 bytes instead of 37,956 bytes.

To regenerate, install `fonttools==4.65.0` and `brotli==1.2.0` in a separate
Python environment and run `python scripts/subset-ui-font.py` from the frontend
directory. Update both the preload and the last Montserrat font-face if the
content hash changes. The generated binary is checked in; production builds
do not need Python or fontTools.
