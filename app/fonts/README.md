# Archivo Open O

`archivo-open-o.woff2` holds two glyphs, ɔ (U+0254) and Ɔ (U+0186), which Archivo does not include and which the name Bɔdo needs.

They are made from Archivo's own `c` and `C`, mirrored horizontally (the usual design for the open o). The mirror is applied to the outline and to every variation delta, so the letters match Archivo across the whole weight (100–900) and width (62–125%) range. Advances and sidebearings come from the source glyphs.

- Source: Archivo 2.001 latin subset, as served by Google Fonts through `next/font/google`.
- Loaded in `app/layout.tsx` with `next/font/local`, `unicode-range: U+0186, U+0254`, first in `--font-sans` and `--font-mono`. The range means it never draws any other character, and browsers only download it on pages that use those letters.
- Static 500 and 800 instances for the Open Graph cards: `assets/fonts/archivo-open-o-500.woff` and `-800.woff`, used in `lib/og.tsx`.

## Licence

Archivo is © 2020 The Archivo Project Authors (https://github.com/Omnibus-Type/Archivo), licensed under the SIL Open Font License 1.1 with no Reserved Font Name. This is a Modified Version under that licence, renamed "Archivo Open O". The full licence is in `OFL.txt`.

## Rebuilding

The build used fontTools: map each source glyph's points to `advance − x`, reverse each contour so the winding stays correct, transform each gvar delta the same way (`dAdvance − dx`), remap the cmap entries (c → ɔ, C → Ɔ), and subset to those two code points. Keep the `STAT`, `GDEF`, `GSUB` and `GPOS` tables when subsetting: without them Safari's WebKit ignores the font's variations and draws every weight as the thinnest instance. Checked against Archivo at 25 weight and width combinations: every point within half a font unit of an exact mirror. Rendering checked in WebKit and Chromium at weights 100–900 and widths 62–125%.
