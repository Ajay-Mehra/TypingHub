"""Generate the checked-in critical Montserrat subset (not a build dependency).

Requires fonttools==4.65.0 and brotli==1.2.0. Run from any directory.
Keep the original Latin font and OFL license: accented text still uses it.
After regeneration, update the preload and final @font-face in public/index.html.
"""
from hashlib import sha256
from io import BytesIO
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

FONT_DIR = Path(__file__).resolve().parents[1] / 'public' / 'fonts' / 'ui'
source = FONT_DIR / 'montserrat-latin.06b16db7a9.woff2'
font = TTFont(source, recalcTimestamp=False)
options = subset.Options()
# Preserve shaping, hints, variation axes and license/name metadata. Only
# remove characters outside the critical range; do not redesign the font.
options.layout_features = ['*']
options.name_IDs = ['*']
options.name_legacy = True
options.name_languages = ['*']
options.recalc_timestamp = False
subsetter = subset.Subsetter(options=options)
codepoints = (set(range(0x80)) | set(range(0x2000, 0x2070))
              | {0xA0, 0xA7, 0xA9, 0xB7, 0xD7, 0x20AC, 0x2122, 0x2191, 0x2193, 0x2212, 0x2215, 0xFEFF, 0xFFFD})
subsetter.populate(unicodes=codepoints)
subsetter.subset(font)
buffer = BytesIO()
font.save(buffer)
data = buffer.getvalue()
target = FONT_DIR / f'montserrat-critical.{sha256(data).hexdigest()[:10]}.woff2'
target.write_bytes(data)
print(f'{target.name}: {len(data)} bytes (original {source.stat().st_size})')
