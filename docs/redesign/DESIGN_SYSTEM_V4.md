# Design system v4 (Prompt 3)

Status: **approved** (8 Dec): heading font A, Schibsted Grotesk 800; cards and motion as shown. Live preview: `/dev/design` (development only). Screenshots: `shots/design/`.

## Tokens (`src/styles/tokens.css`)

| Group | Values |
|---|---|
| Colour | Harbour blue as before, plus status washes `success-wash` and `note-wash`. `ink-3` is `#526278`, slightly darker than the `#56677F` in owner decision 10, so it stays above 4.5:1 |
| Radius | card 12, media 8, button 8, chip 999 |
| Depth | `shadow-card`, `shadow-card-hover` |
| Layout | 4px spacing scale, 12 columns, page 1240, reading 680, section padding 64 to 96, header 60 and 72, breakpoints 640, 768, 1024, 1280 |
| Motion | fast 150, base 250, slow 420, press 160, hover 200, reveal 320, glide 300, count 900 ms; ease-out, ease-in-out, ease-drawer |

The old `plate` (0) and `control` (2px) radius tokens and the serif display face stay until Prompt 4 moves the live pages over.

## Cards (`src/components/ui/Cards.tsx`)

| Type | Anatomy |
|---|---|
| ExperienceCard | icon circle, role, company, type chip, dates and place, bullets, technology chips; the current one has a teal left edge |
| EducationCard | icon circle, degree, institution, years, coursework chips |
| CertificateCard | icon circle, name, issuer, actions at the bottom |
| TechGroupCard | icon circle, category, one row per skill with "Used in" |
| ResumeCard | centred page preview, title, date, two actions |
| AdminPanel | title bar with action, content; never lifts |
| AdminStat | icon circle, label, number, note |

States: default has the soft shadow. Hover lifts 4px, turns the border teal, fades in the stronger shadow and fills the icon circle. Focus is the 2px teal outline on the control inside. Active (timeline only) adds the left edge. With reduced motion there is no lift or zoom.

## Motion

Navigation glide, section reveal (fade and 16px rise, 60 ms stagger), card hover, button press (0.97), project sheet rise and count-up. Reduced motion keeps fades and drops movement. Demos are on the preview page.

## Contrast (`npm run contrast`)

| Foreground | Background | Use | Ratio | Target | Result |
| --- | --- | --- | --- | --- | --- |
| ink #1b2b4b | paper #e9eff7 | body text | 12.15 | 4.5 | pass |
| ink-2 #46597a | paper #e9eff7 | secondary text | 6.11 | 4.5 | pass |
| ink-3 #526278 | paper #e9eff7 | tertiary text and labels | 5.38 | 4.5 | pass |
| ink #1b2b4b | surface #f6f9fc | body text | 13.31 | 4.5 | pass |
| ink-2 #46597a | surface #f6f9fc | secondary text | 6.69 | 4.5 | pass |
| ink-3 #526278 | surface #f6f9fc | tertiary text and labels | 5.89 | 4.5 | pass |
| ink #1b2b4b | sunken #dce4ef | body text | 10.97 | 4.5 | pass |
| ink-2 #46597a | sunken #dce4ef | secondary text | 5.52 | 4.5 | pass |
| ink-3 #526278 | sunken #dce4ef | tertiary text and labels | 4.85 | 4.5 | pass |
| accent #1f6f8b | paper #e9eff7 | links and accent text | 4.90 | 4.5 | pass |
| accent #1f6f8b | surface #f6f9fc | links and accent text | 5.36 | 4.5 | pass |
| accent-strong #165a72 | paper #e9eff7 | link hover | 6.63 | 4.5 | pass |
| accent-strong #165a72 | accent-wash #d3e6ee | selected tag text | 5.96 | 4.5 | pass |
| ink #1b2b4b | accent-wash #d3e6ee | selected tag text | 10.93 | 4.5 | pass |
| on-accent #ffffff | accent #1f6f8b | primary button | 5.67 | 4.5 | pass |
| on-accent #ffffff | accent-strong #165a72 | primary button hover | 7.67 | 4.5 | pass |
| success #1d6a43 | success-wash #ddefe5 | status: shipped | 5.49 | 4.5 | pass |
| note #8a4b00 | note-wash #f6e8d5 | status: prototype | 5.64 | 4.5 | pass |
| accent-strong #165a72 | accent-wash #d3e6ee | status: in progress | 5.96 | 4.5 | pass |
| ink-2 #46597a | sunken #dce4ef | status: coursework | 5.52 | 4.5 | pass |
| danger #a8261d | paper #e9eff7 | error text | 6.13 | 4.5 | pass |
| danger #a8261d | surface #f6f9fc | error text | 6.71 | 4.5 | pass |
| success #1d6a43 | paper #e9eff7 | success text and availability dot | 5.68 | 4.5 | pass |
| note #8a4b00 | paper #e9eff7 | annotation text | 5.88 | 4.5 | pass |
| on-accent #ffffff | danger #a8261d | danger button | 7.09 | 4.5 | pass |
| control #72829c | paper #e9eff7 | input and button border | 3.37 | 3 | pass |
| control #72829c | surface #f6f9fc | input and button border | 3.69 | 3 | pass |
| accent #1f6f8b | paper #e9eff7 | focus ring | 4.90 | 3 | pass |
| on-navy #e9eff7 | navy #1b2b4b | text on navy | 12.15 | 4.5 | pass |
| on-navy-2 #b9c7dc | navy #1b2b4b | secondary text on navy | 8.21 | 4.5 | pass |
| teal-on-navy #6cc3db | navy #1b2b4b | links and accents on navy | 7.01 | 4.5 | pass |
| navy #1b2b4b | teal-on-navy #6cc3db | primary button on navy | 7.01 | 4.5 | pass |
| navy-rule #3a4d70 | navy #1b2b4b | rules on navy (decorative) | 1.66 | 1.5 | pass |
| on-navy-2 #b9c7dc | navy-rule #3a4d70 | outlined tag on navy | 4.95 | 4.5 | pass |
