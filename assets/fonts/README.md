# Open Graph fonts

These files are read at build time by `lib/og.tsx` to render the generated share images. They are not served to visitors as fonts. All are licensed under the SIL Open Font License 1.1, and none declares a Reserved Font Name.

| File | Font | Copyright | Licence |
| --- | --- | --- | --- |
| `archivo-500.woff` | Archivo Medium 2.001 | © 2020 The Archivo Project Authors (https://github.com/Omnibus-Type/Archivo) | `OFL-Archivo.txt` |
| `archivo-800.woff` | Archivo ExtraBold 2.001 | © 2020 The Archivo Project Authors | `OFL-Archivo.txt` |
| `archivo-open-o-500.woff`, `archivo-open-o-800.woff` | Archivo Open O, static instances | © 2020 The Archivo Project Authors | `OFL-Archivo.txt` |
| `martian-mono-500.woff` | Martian Mono Medium 1.000 | © The Martian Mono Project Authors (https://github.com/evilmartians/mono) | `OFL-MartianMono.txt` |

Archivo Open O is a Modified Version of Archivo under the OFL: two glyphs, ɔ (U+0254) and Ɔ (U+0186), made by mirroring Archivo's c and C. It is renamed as the licence requires. How it was built is in `app/fonts/README.md`.

`OFL-MartianMono.txt` is copied unchanged from the Martian Mono repository, which gives the copyright year as 2021. The font file's own metadata says 2020.

The site's web fonts (Archivo and Martian Mono) are loaded through `next/font/google` and carry their licence in their name tables. The self-hosted Archivo Open O web font has its licence in `app/fonts/OFL.txt`.
