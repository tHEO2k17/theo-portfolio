---
name: Theophilus Paintsil
description: Personal site of a software engineer moving into application security and DevSecOps, built as a hard-ruled engineering manifest.
colors:
  ink: "#090909"
  charcoal: "#242424"
  cream: "#f4f0e8"
  grey: "#a6a6a6"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 10.6vw, 6rem)"
    fontWeight: 850
    lineHeight: 0.9
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 125"
  headline-lg:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.5rem + 4.4vw, 5rem)"
    fontWeight: 850
    lineHeight: 0.95
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 118"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.35rem + 2.6vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 115"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.2rem + 0.7vw, 1.75rem)"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 108"
  lead:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.02em"
    fontFeature: "tnum"
rounded:
  none: "0px"
spacing:
  gutter: "clamp(1rem, 4vw, 3rem)"
  section: "clamp(4.5rem, 9vw, 8.5rem)"
  grid-gap-mobile: "1rem"
  grid-gap: "1.5rem"
  header-h: "4.25rem"
  header-h-desktop: "4.75rem"
  container: "86rem"
  measure: "66ch"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.375rem"
    height: "3.25rem"
  button-secondary:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.375rem"
    height: "3.25rem"
  button-inverse:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.375rem"
    height: "3.25rem"
  button-disabled:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.none}"
  input:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.75rem 0.875rem"
    height: "3.25rem"
  stamp-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.3rem 0.5rem 0.25rem"
  stamp-outline:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.3rem 0.5rem 0.25rem"
  nav-link:
    textColor: "{colors.ink}"
    padding: "0.5rem 0.75rem"
  nav-link-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    padding: "0.5rem 0.75rem"
  card-frame:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1.25rem"
  band-dark:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.cream}"
  footer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
---

# Design System: Theophilus Paintsil

## Overview

**Creative North Star: "The Engineering Manifest"**

The site reads as a declared record, not a pitch. Every piece of work is stated the way a shipping manifest states cargo: what it was, the engagement, the role, the dates, the stack and the status, each in a hard-ruled entry. The world is minimal neobrutalism on warm paper. Cream ground, near-black ink set at 3px rules, hard offset shadows that collapse when pressed, square corners everywhere, and wide, heavy Archivo set large enough to carry the page without imagery. The only photograph is the owner's portrait, and the palette is sampled from it.

Density is editorial, not dashboard. Sections breathe on a fluid section rhythm, content sits on a 12-column grid with deliberate asymmetry (headings left, supporting copy dropped to the right, the portrait pushed below the name's baseline), and every list is ruled rather than carded. Charcoal bands invert the page for the security direction and the closing call to action; ink is kept for type, rules, shadows and the footer.

Honesty is a visual system here, not just copy. Stamps declare the kind of every project and the level of every skill, solid for professional work, outline for personal work, learning and labs, dashed for skills still developing. Facts that are not on record are left out of the page entirely: there are no placeholders, in development or in production. Open questions live in CONTENT-REVIEW.md.

**Key Characteristics:**
- Four colours, no tints, no gradients, no blur.
- Square corners on every surface (radius 0).
- 3px ink rules for structure; 2px for secondary dividers and stamps.
- Hard 6px ink offset shadow as the only depth; interactive elements press into it.
- Archivo variable with the width axis: wide and heavy for headings, normal width for reading.
- Martian Mono for data only: dates, types, stacks, counts, labels of facts.
- One authored load moment (the role strip wipe); nothing animates on scroll.

## Colors

A four-colour palette taken from the portrait: black ink on warm cream paper, with charcoal for inverted bands and a muted grey that lives only on dark ground.

### Primary
- **Portrait Ink** (`ink`): all type on cream, every rule and border, the offset shadow, the primary button block, the active nav item, stamp fills, the footer ground, code blocks, the selection highlight and the focus ring on light ground.

### Neutral
- **Warm Paper Cream** (`cream`): the page ground, button and input fills, frame interiors, and all type on charcoal or ink. Also the `theme-color` for browser chrome.
- **Charcoal Band** (`charcoal`): inverted section bands (home Security, Security focus areas, About direction) and the home closing frame. On cream it is the muted text colour (`.t-muted`, field hints, placeholders, disabled button text). Ink is never used for a full band except the footer.
- **Shadow Grey** (`grey`): secondary text on dark ground only (muted copy in charcoal bands, footer specialisations and colophon, security topic tags), the inverse button's offset shadow, and the code-block scrollbar.

### Contrast pairs (WCAG 2.2 AA, measured)
- Ink on cream: 17.52:1.
- Charcoal on cream: 13.66:1.
- Cream on charcoal: 13.66:1.
- Grey on ink: 8.18:1.
- Grey on charcoal: 6.38:1.
- Grey on cream: 2.14:1. Fails; never used.

### Named Rules
**The Grey Stays Dark Rule.** Grey appears only on charcoal or ink. On cream it measures 2.14:1, so muted text on light ground is charcoal, never grey.

**The Four Colours Rule.** The palette is ink, charcoal, cream and grey, used flat. No tints, no opacity ramps, no gradients, no accent colour. The one translucency in the build is the modal menu's ink scrim behind a full-screen dialog.

**The Charcoal Band Rule.** Inverted sections are charcoal so the ink footer and ink type still read as the darkest thing on the page. Add the `on-dark` context to any inverted region so focus rings, selection, links, stamps and muted text flip with it.

## Typography

**Display Font:** Archivo variable (wdth axis 62–125, weights 100–900), with ui-sans-serif, system-ui fallback
**Body Font:** Archivo, normal width
**Label/Mono Font:** Martian Mono, with ui-monospace, SFMono-Regular, Menlo fallback
**Open o (ɔ, Ɔ):** Archivo Open O, a self-hosted two-glyph font built from Archivo's own c and C (mirrored across the full weight and width range). It is first in both stacks, limited by `unicode-range: U+0186, U+0254`, so Bɔdo renders in Archivo at every size instead of falling back to Arial. Source and licence: `app/fonts/README.md`.

**Character:** One grotesque stretched and weighted to do two jobs: extra-wide, extra-heavy headings that feel stamped onto the page, and a plain, normal-width reading voice. Martian Mono is the instrument readout beside it, small, uppercase and tabular.

### Hierarchy
- **Display** (850, wdth 125, fluid clamp to 6rem; on desktop clamp(4rem, 7.1vw, 6rem), line-height 0.9, uppercase): the owner's name on the home hero only, two lines across about 8 of 12 columns.
- **Headline Large** (850, wdth 118, clamp(2.5rem, 1.5rem + 4.4vw, 5rem), line-height 0.95, uppercase in use): inner page titles and the home closing heading.
- **Headline** (800, wdth 115, clamp(2rem, 1.35rem + 2.6vw, 3.5rem), line-height 1): section headings, the large project entry title, the home statement line, footer name.
- **Title** (750, wdth 108–118, clamp(1.375rem, 1.2rem + 0.7vw, 1.75rem), line-height 1.15): row titles in ruled lists, project titles, sub-section headings, article list titles.
- **Lead** (400, clamp(1.125rem, 1.05rem + 0.35vw, 1.3125rem), line-height 1.5): intros and section asides.
- **Body** (400, 1.0625rem, line-height 1.6): running text, held to a 66ch measure. Article prose steps up to 1.125rem at line-height 1.7.
- **Small** (400, 0.9375rem, line-height 1.55): hints, captions, secondary facts.
- **Label** (Martian Mono 400–600, 0.75rem, letter-spacing 0.02em, uppercase, tabular numerals): dates, engagement types, stacks, reading times, manifest keys, figure captions. Stamps use the same face at 0.6875rem, weight 600, letter-spacing 0.04em.

All h1–h4 default to weight 800, line-height 1.05, letter-spacing -0.015em and balanced wrapping; paragraphs and list items use pretty wrapping.

### Named Rules
**The Mono Is Data Rule.** Martian Mono sets facts, never voice: dates, types, stacks, counts, keys. Headings, buttons, links and prose are Archivo.

**The Width Carries Rank Rule.** Hierarchy is set by width and weight together. The higher the rank, the wider the cut (125 display, 118 page title, 115 section, 108 title, 100 body). Do not fake emphasis with colour.

## Layout

**Container.** Content sits in a centred container, max width 86rem, with a fluid gutter of clamp(1rem, 4vw, 3rem) on both sides. The header, page headers and every section use the same container so edges align with the nav.

**Grid.** A 4-column grid below 768px (1rem column gap) becomes a 12-column grid from 768px (1.5rem column gap). Compositions are asymmetric by default: section headings take 6–7 columns on the left and the aside starts at column 8; page titles span 10 columns with the intro offset to start at column 5; the home hero gives the name 8 columns and drops the portrait column 7rem (md) to 11rem (lg) below the top so it breaks the name's baseline.

**Rhythm.** Sections are separated by clamp(4.5rem, 9vw, 8.5rem) of block padding. A ruled section draws a 3px rule inside the content box, aligned to the grid, then the same section space below it. Section header to content is 2.5rem (3.5rem from md). Page headers use 3.5rem top and bottom (5rem from md).

**Breakpoints.**
- 640px (sm): the role strip's specialisations go from stacked to three cells in a row; header wordmark appears; contact form fields pair up; footer colophon goes horizontal.
- 768px (md): 4 to 12 columns; portrait moves from a wide 16:9 crop under the role strip to a 4:5 frame in its own column.
- 1024px (lg): full horizontal nav replaces the Menu button, and the header wordmark hides until 1280px (xl) to make room for it; display size switches to clamp(4rem, 7.1vw, 6rem); header height grows from 4.25rem to 4.75rem; delivered-roles grid goes to four columns.

**Hero portrait.** Two crops of one photograph (2:1 below 48rem, 4:5 from 48rem), each in its own figure. A `<picture>` source swaps the crop that is hidden at the current width for an inline 1x1 blank, so only one portrait downloads, at `fetchpriority="high"`: it is the mobile LCP element.

**Responsive behaviour.** Mobile keeps the full story in order: name, role strip, cropped portrait, statement, intro, then both actions inside the first screen. Grid rows collapse to stacked cells; ruled list rows keep their rules. Anchored sections scroll with header-height plus 1rem of padding. Horizontal overflow is clipped at the body.

### Named Rules
**The Asymmetry Rule.** Headings sit left, support drops right, and at least one element per opening breaks the grid line. Equal-width rows of identical cards are not a layout here.

## Elevation & Depth

Depth is a single hard ink offset shadow with zero blur. Surfaces are flat at rest except framed elements (buttons, frames, the portrait), which sit on their shadow. Interaction reads physically: hover lifts the element away from its shadow, press drives it into the shadow and the shadow disappears.

### Shadow Vocabulary
- **Offset** (`box-shadow: 6px 6px 0 0 #090909`): buttons, frames, project entries, the contact form.
- **Offset small** (`box-shadow: 4px 4px 0 0 #090909`): input focus, prose blockquotes.
- **Hollow offset** (`box-shadow: 6px 6px 0 -3px #f4f0e8, 6px 6px 0 0 #090909`): ink-filled elements (primary button, portrait frame) where a solid ink shadow would merge into the block; it reads as an offset outline.
- **Grey offset** (`box-shadow: 6px 6px 0 0 #a6a6a6`): the inverse button on dark ground.
- **Lifted** (shadow grows to 8px on buttons with a -2px lift; 9px on frame links with a -3px lift): hover only.
- **Pressed** (translate 6px, shadow 0): active state.

### Named Rules
**The Press Rule.** Anything that sits on a shadow and is clickable presses into it: translate by the full offset, shadow to zero, in 160ms on the system ease. Static frames never lift.

**The No Soft Shadow Rule.** No blur radius, no spread glow, no ambient elevation. If it is not a hard 6px or 4px offset, it is not depth. Print removes all shadows.

## Shapes

Square corners everywhere: the radius scale is reset to nothing and every element is 0. Borders are the form language. The structural rule is 3px solid ink (header and footer edges, buttons, frames, inputs, section rules, manifest top, ruled-list first rule, the role strip). The secondary rule is 2px (ruled-list dividers, manifest rows, stamps, filter chips, diagrams, link underlines, the pending box). Dashed borders mean "not confirmed": dashed stamps, invalid inputs, disabled buttons, the form send-failure notice and dev placeholders. Markers are small filled squares (5px tag markers, 0.4rem list bullets, 0.5rem error marks), never circles. Drawn icons use square caps and mitred joins at a 2.75 stroke.

### Named Rules
**The Dashed Means Not There Yet Rule.** A dashed border is a status, not a style. Use it only for a skill still developing, an invalid field, a disabled control or a failed send. Never use it to stand in for missing content.

## Components

### Buttons
Heavy, square and physical.
- **Shape:** square (0), 3px ink border, minimum height 3.25rem (2.75rem in the header and menu), padding 0.75rem 1.375rem, Archivo 800 at wdth 112, 1rem, letter-spacing 0.01em, optional trailing arrow.
- **Primary:** ink block with cream text on the hollow offset shadow. Used once per view for the main action ("View my work", "Send", "Contact" in the nav).
- **Secondary:** cream fill, ink text, solid ink offset shadow. The second action beside a primary, and the header Menu/Close controls.
- **Inverse:** cream fill and cream border on dark ground with a grey offset shadow. The only button inside charcoal bands.
- **Hover / Active:** lift by -2px with the shadow growing to 8px; press translates by 6px and the shadow goes to zero (see The Press Rule). Transitions run 160ms on cubic-bezier(0.16, 1, 0.3, 1).
- **Disabled:** cream fill, charcoal text, dashed border, no shadow, no movement.
- **Skip link:** a primary button revealed on focus at the top left of the header.

### Links
- **Inline link:** underlined at 2px with a 0.22em offset. On hover the whole run fills ink with cream text (cream fill and ink text on dark ground), wrapping cleanly across lines.
- **Arrow link:** standalone "go further" link. Archivo 750 at wdth 110 with a 3px bottom rule and a drawn arrow; the arrow slides 4px right on hover, or 3px up-right for external links, which open in a new tab with a screen-reader notice.
- **Row link:** a whole ruled-list row (skill groups, articles, security areas) is the link; hover fills the row ink with cream text (inverted on dark bands) in 150ms.

### Chips / Stamps
The honesty system. Bordered mono tags that declare what something is.
- **Style:** Martian Mono 600, 0.6875rem, uppercase, letter-spacing 0.04em, 2px border in the current colour, padding 0.3rem 0.5rem 0.25rem, no wrap.
- **Solid (ink fill, cream text):** professional, client, consulting, contract and internal product work; engagement type on every role (employment, consulting, contract, freelance contract, apprenticeship); "Professional" skill level.
- **Outline:** personal projects and experiments; project status where it is known (including "Proposal and proof of concept"; no stamp when it is not); count stamps in page headers ("Consulting · 2"); the Security page legend and entry labels for personal projects, authorised labs and learning.
- **Dashed outline:** "Developing" skill level only.
- On dark ground the solid stamp flips to cream fill with ink text.
- **Filter chips** (Writing topics): 2px ink border, Archivo bold 0.9375rem, minimum height 2.75rem, count in mono; pressed state is ink fill with cream text, exposed with `aria-pressed`.
- **Tags:** inline mono lists of stack or topics, each item led by its own 5px square, so wrapped lines never start on a separator.

### Cards / Containers
There are no cards in the soft sense; there are frames.
- **Corner Style:** square (0).
- **Background:** cream; the home closing frame is charcoal with cream text.
- **Shadow Strategy:** the 6px offset (see Elevation & Depth).
- **Border:** 3px ink.
- **Internal Padding:** 1.25rem, 2rem on large entries from md; the close frame uses 1.5rem, 3rem from md.
- **Project entry:** a frame with a stamp bar (kind stamp, status stamp, dates in mono, right-aligned) above a 3px rule, then title, role and organisation, summary, up to 5 tags (10 on large), and a closing arrow link. Entries with a case study become frame links: the whole frame is the hit area, lifts by 3px on hover, presses on active, and draws its focus ring around the frame. Featured entries alternate 7 and 5 columns, with the second dropped 4rem to break the row.
- **Manifest:** a definition list of facts, 3px top rule, 2px row rules, mono uppercase keys in a column of minmax(6.5rem, 34%), values in Archivo 600.
- **Ruled list:** the default list form. First item gets a 3px top rule, every item a 2px bottom rule.
- **Project dossier:** a ruled row for a project with confirmed detail but no case study (Work page: "Platforms and client work" and "My own projects"). Left 4 columns: title (headline size), kind and status stamps below it, role or organisation, and a link to the related role. Right 7 columns from column 6: summary at lead size, overview, an optional scope note in a 3px ink box (used to separate a proposal from its proof of concept), titled square-bullet lists in a two-column grid from 640px (two or three lists), tags, then external links. The row's id is the project slug, so other pages link to `/work#slug`.
- **Service row:** the Services page's version of the experience row. Left 3 columns: a two-digit index in data type and a stamp (solid "Professional record", or dashed "Developing" for the security offer). Right 9 columns: title at H2, the client's problem at lead size, "What I do" and "What you get" square-bullet lists in a two-column grid from md, then "Where I have done it": a ruled list pairing each evidence sentence with an arrow link to its role (`/experience#id`) or project. An exclusion note, where present, sits in a dashed 3px box because it states a limit. Tags close the row. The row's id is the service id.
- **Delivered grid:** roles in a 1/2/4 column grid of cells sharing 3px ink borders, each with dates, company, title and an engagement stamp.

### Inputs / Fields
- **Style:** square, 3px ink border, cream fill, ink text and caret, minimum height 3.25rem (textarea 10rem, vertical resize), padding 0.75rem 0.875rem, 1rem text. Placeholders are charcoal. Selects use a drawn ink chevron.
- **Label:** Archivo 750 at wdth 108 above the field, 0.5rem gap; hints in small charcoal text.
- **Focus:** outline removed in favour of the 4px small offset shadow.
- **Error:** the border turns dashed and a bold small error line follows, led by a 0.5rem ink square. The send-failure notice is a 3px dashed box with an email fallback.

### Navigation
- **Header:** sticky, cream, 3px ink bottom rule, height 4.25rem (4.75rem from lg). Left: a 2.5rem ink square monogram "TP" plus the name in Archivo 850 at wdth 120, uppercase (name shown from 640px, visually hidden again from 1024px to 1279px so the seven-item nav and the Contact button fit inside the container, and shown from 1280px). The name is screen-reader text when visually hidden, never `display: none`, and the link has no aria-label: its accessible name is its own text, "TP Theophilus Paintsil", so the visible "TP" is always part of it (WCAG 2.5.3).
- **Desktop (from 1024px):** text links in Archivo bold 0.9375rem at wdth 108, padding 0.5rem 0.75rem; hover and current page (`aria-current="page"`) are an ink block with cream text. Contact sits apart as a compact primary button.
- **Mobile (below 1024px):** a secondary "Menu" button opens a full-screen modal dialog with an ink scrim; the menu is a ruled list of uppercase links at clamp(1.75rem, 8vw, 2.5rem), wdth 118, with the current page underlined at 3px. It closes on navigation, on backdrop click, on Escape, and when the viewport grows to desktop; focus returns to the Menu button.
- **Footer:** ink ground, cream text, name at headline size, the title in cream and the specialisations and colophon in grey, link columns using inline links; a 2px charcoal rule above the colophon.

### Section header
Large heading on the left (6–7 columns), supporting lead copy on the right from column 8, aligned to the heading's bottom edge. Nothing sits above the heading.

### Page header
Inner pages open with a 10-column uppercase Headline Large title, the lead intro offset to start at column 5 on a 66ch measure, and an optional block below for stamps, a manifest or actions.

### Role strip (signature)
The professional title and its three specialisations in one 3px-ruled box. "Senior Software Engineer" sits in a full-width ink bar (Archivo 800); the specialisations sit under it in cream cells (Archivo 750) separated by 3px rules. Both at wdth 115, clamp(0.9375rem, 0.85rem + 0.4vw, 1.1875rem). The bar's width and fill rank the title above the specialisations. Specialisations are stacked on mobile and three in a row from 640px, except from 768 to 999px, where the portrait column narrows the hero and they stack again rather than break words. On load each cell wipes in from the left with a clip-path reveal over 720ms on the system ease, staggered 0, 110, 220 and 330ms. This is the site's one authored motion.

### Portrait frame
The portrait sits in a 3px ink frame on the hollow offset shadow, 4:5 in its own column from 768px, 16:9 cropped wide under the role strip on mobile.

### Article prose
1.125rem at line-height 1.7, sections spaced 3.5rem. Blockquotes are 3px ink frames on the small offset shadow in bold 1.25rem. Code blocks are ink with cream text at 0.8125rem. Figure captions are mono labels above the figure. Diagrams sit in a 2px ink box and use only ink and cream.

### Motion
- **Press:** 160ms on cubic-bezier(0.16, 1, 0.3, 1) for transform and shadow; colour changes use plain ease-out at the same duration.
- **Row and nav fills:** 150ms colour transitions.
- **Arrow nudge:** 4px right (internal) or 3px up-right (external).
- **Role strip wipe:** described above; the only load or scroll animation.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, every animation and transition is cut to 1ms and runs once, so the strip appears in place. Smooth anchor scrolling is enabled only when the user has no motion preference.

### Accessibility commitments
- Target: WCAG 2.2 AA.
- **Focus:** every focusable element gets a 3px solid outline offset 3px, ink on light ground and cream on dark ground. Frame links draw the ring around the whole frame (offset 4px). Inputs use the 4px offset shadow instead.
- **Targets:** buttons and chips are at least 2.75rem tall.
- **Contrast:** only the pairs listed under Colors.
- **Structure:** skip link to main; one h1 per page; labelled sections; `aria-current` on navigation; `aria-pressed` on filters; a live region announces filter results; external links announce that they open a new tab; drawn icons are hidden from assistive tech.
- **Selection** inverts (ink ground, cream text; reversed on dark).
- **Print:** header, footer nav and shadows are removed, bands print as black on white, and external link URLs are printed after the link.

## Do's and Don'ts

### Do:
- **Do** build every surface from the four colours, flat, with ink at 3px for structure and 2px for dividers.
- **Do** keep muted text charcoal on cream and grey only on charcoal or ink.
- **Do** put every clickable framed element on the 6px hard ink shadow and make it press into it (translate 6px, shadow to 0, 160ms).
- **Do** use the hollow offset (cream inner, ink outer) when the element itself is ink.
- **Do** declare every project, role and skill with a stamp: solid for professional, outline for personal, experimental, learning or lab work, dashed only for developing skills.
- **Do** set facts (dates, types, stacks, counts) in Martian Mono uppercase, and everything else in Archivo.
- **Do** compose asymmetrically on the 12-column grid: heading left, support right, one element breaking the line.
- **Do** use ruled lists and whole-row hover fills instead of grids of cards.
- **Do** wrap every inverted region in the dark context so focus rings, selection, links and stamps flip.
- **Do** honour reduced motion and keep the role strip as the only authored animation.

### Don't:
- **Don't** use rounded corners anywhere; the radius scale is empty on purpose.
- **Don't** use gradients, blur, glassmorphism, soft or ambient shadows.
- **Don't** put grey text on cream (2.14:1).
- **Don't** add decorative icons. Drawn arrows on links and buttons and the menu/close glyphs are the whole icon set.
- **Don't** put kicker or eyebrow labels above headings; a heading starts its block.
- **Don't** add logo walls, stock photography or AI-looking illustration. The portrait is the only photograph.
- **Don't** add scroll-triggered or floating animation, parallax or entrance effects beyond the role strip.
- **Don't** render placeholders, empty sections, empty stack lists or "coming soon" copy. Omit what is not on record and log it in CONTENT-REVIEW.md.
- **Don't** introduce an accent colour or tint ramp.
