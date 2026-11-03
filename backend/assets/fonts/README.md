# Certificate PDF fonts

These files are embedded by `utils/certificatePdf.js`. They are SIL Open Font
License 1.1 fonts, with the original notices beside them. No proprietary Arial,
Mangal, Kruti Dev or Windows font file is distributed here.

| Runtime file | Source and preparation |
| --- | --- |
| TH-Certificate-Body.ttf | Existing public/fonts/ui/inter-latin.3100e775e8.woff2, static weight 400 |
| TH-Certificate-Semibold.ttf | Same Inter source, static weight 600 |
| TH-Certificate-Heading.ttf | Existing public/fonts/ui/montserrat-latin.06b16db7a9.woff2, static weight 800 |
| TH-Certificate-Devanagari.ttf | Google Fonts Noto Sans Devanagari variable TTF, static weight 500 / width 100 |
| Sacramento-Regular.ttf | Unmodified Google Fonts Sacramento Regular |

Official upstream repositories:

- https://github.com/google/fonts/tree/main/ofl/notosansdevanagari
- https://github.com/google/fonts/tree/main/ofl/sacramento
- Inter and Montserrat provenance is also recorded in public/fonts/ui/README.md.

Static derivatives were made with fontTools 4.65.0 (TTFont and
varLib.instancer.instantiateVariableFont), pinning every variable axis and
removing the WOFF2 wrapper. Modified family/full/PostScript/typographic-family
names were renamed to the corresponding TH Certificate family; copyright and
license records remain intact. The PDF does not depend on system font paths or
an external font server.

The browser's signature is a WOFF2 derivative of Sacramento, renamed
`TH Certificate Signature`, under public/fonts/certificate with its own license
copy. Main browser UI fonts continue using the existing self-hosted UI faces.
