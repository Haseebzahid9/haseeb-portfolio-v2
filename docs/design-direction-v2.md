# Design direction v2

Source: SPEC_ADDENDUM_02_REDESIGN.md (sections 2 and 5). Concepts are at /dev/concepts (development only). Review shots: audit/shots/t3-r1 and t3-r2.

## Signature idea

The site is a set of engineering sheets. Two things carry it:

1. The portrait is framed like a technical drawing: the portrait, one thin circle offset by 12 px, registration ticks at 0, 90, 180 and 270 degrees, and two leader lines to labels taken from the database (hero_labels).
2. Each main project is a plate: a numbered media frame with a title and facts beside it, and one button that opens the project sheet.

Everything else stays quiet: thin rules, one accent, no decoration. The drawing is the one memorable object.

## Section rhythm

| Band | Background | Used for |
| --- | --- | --- |
| Paper | paper | Hero, about, contact, long reading |
| Surface | surface | Project plates, technologies, certificates |
| Navy | ink (navy tokens in Task 5) | One closing band per page at most, footer |

Bands alternate; no two navy bands touch. Accent #1F6F8B on paper and surface, #6CC3DB only on navy.

## Type hierarchy

- Body: Schibsted Grotesk. Display: one serif, chosen from the candidates below.
- Display size for the page statement only. Heading for plate and section titles. Title for the name. Small for facts. Numbers use tabular-nums.
- No all-caps, no monospace labels except plate numbers, no accent on a single headline word.
- Line length at most 70 characters for body text.

## Motion

- Only transform and opacity, never transition: all.
- Hover changes colour or border, never position or scale.
- One entrance at most per page, none under reduced motion.
- The open-project action on a plate expands into the sheet (Task 7), because motion that answers an action is allowed.

## The 30 tells and how each is avoided

Numbers follow Addendum 02 section 2. Where the checker covers a rule, its name is in brackets.

| Tell | How it is avoided |
| --- | --- |
| Gradients [gradient] | Flat fills only. |
| Shadows, glows [shadow] | Rules and borders separate surfaces. |
| Blur, glass [blur] | Opaque surfaces. |
| Coloured left borders [border-left] | Full borders or none. |
| Lucide, sparkle icons [lucide, sparkle] | Phosphor and Simple Icons, no sparkle. |
| Check icon bullets [check-icon] | Plain lists. |
| Pure white [pure-white] | Paper and surface tokens. |
| Excluded fonts [font] | Schibsted Grotesk plus one chosen serif. |
| Soft radius [radius] | 2 px radius; round only for the portrait, the launcher and the availability dot. |
| All-caps labels [uppercase] | Sentence case. |
| Hover movement [hover-motion] | Colour and border only. |
| transition: all [transition-all] | Named properties. |
| Em and en dashes [dash] | Commas, colons, full stops. |
| Banned words, "not X, it is Y", exclamations [banned-word, not-x-its-y, exclamation] | Plain facts written once. |
| Emoji, arrow characters, middle dots, tick characters [emoji, arrow-char, middle-dot, tick-char] | SVG arrow that is static; lists with commas. |
| Visible placeholders [placeholder] | Empty fields are hidden; drafted items carry needs_review. |
| Identical card grids, bento | Plates are large and ordered; facts sit in a title block. |
| Fake terminals, skill bars | Technologies are names with marks, no levels. |
| Invented metrics or testimonials | Only verified facts and counts computed from the database. |
| Stock hero with centred headline | Statement left, drawing right, facts in a title block. |

## Concepts and recommendation

Heroes: A (statement beside the portrait drawing) and B (framed sheet with a title block). Plates: 1 (text 5 columns, media 7) and 2 (full-width media with a title strip). Fonts: Newsreader, Bitter, Archivo widened, Familjen Grotesk.

Recommendation: hero B, plate 1, Newsreader. Reasons are in the Task 3 report in audit/V2_PROGRESS.md.
