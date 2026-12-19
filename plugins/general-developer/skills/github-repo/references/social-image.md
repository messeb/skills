# Social preview image: `docs/social.svg` and `docs/social.png`

The image shown when the repository is shared as a link. The SVG is the editable source; the PNG is rendered from it and is the file to upload, because GitHub accepts only PNG, JPG or GIF under 1 MB.

Copy [`templates/social.svg`](../templates/social.svg) to `docs/social.svg`, then replace the text and the placeholder illustration.

**Layout** (pixels, origin top left):

| Area | x | y | Size |
| ------ | --- | --- | ------ |
| Canvas | 0–2560 | 0–1280 | 2560×1280 |
| Accent bar, left edge | 0–30 | 0–1280 | 30×1280 |
| **Safe area, holds all content** | 130–2490 | 200–1090 | 2360×890 |
| Text column, left | 160–1400 | 200–1090 | 1240×890 |
| Illustration, right | 1550–2390 | 205–1075 | 840×870 |

Only the background and the accent bar may extend outside the safe area. It is an invisible guide: never draw its outline in the final image.

**Text**, left-aligned at x 160:

| Element | Baseline y | Size | Color |
| --------- | ------------ | ------ | ------- |
| Title, line 1 | 406 | 112 bold | `#FFFFFF` |
| Title, line 2 (optional) | 540 | 112 bold | accent |
| Description, 1–2 lines | 690, 752 | 48 | `#C9D1D9` |
| Key facts (optional) | 836 | 48 | `#9AA4B2` |
| `github.com/<owner>/<repo>` | 971 | 36 | `#9AA4B2` |

**Style**: flat and dark, background `#161B22`, one accent color. The template uses `#E2001A`; use the project's brand color if it has one, for the bar, title line 2 and the illustration highlights alike. Surfaces in the illustration are `#2A3038`, outlines `#C9D1D9`.

**Content**:

- Take the title from the project name and the description from the repo description or README. SVG text does not wrap: break lines by hand, and shorten the wording or reduce the font size if a line passes x 1400. Escape `&` and `<`.
- Draw an illustration specific to the repo: its data, its output, or the thing it works on (a map for geodata, a terminal for a CLI, a graph for a pipeline). Use vector shapes without text, and no third-party logos.

**Render and check:**

```bash
rsvg-convert -w 2560 -h 1280 docs/social.svg -o docs/social.png   # brew install librsvg / apt install librsvg2-bin

# Check copy with the safe area outlined; do not commit it
sed 's|</svg>|<rect x="130" y="200" width="2360" height="890" fill="none" stroke="#62C445" stroke-width="4"/></svg>|' \
  docs/social.svg | rsvg-convert -o "${TMPDIR:-/tmp}/social-check.png"
```

Open the check image and confirm that nothing touches or crosses the outline, text does not run into the illustration, and no placeholder text is left. Fonts differ between machines, so judge the rendered PNG, not the SVG.

**Upload**: GitHub does not read the file from the repo. Ask the user to upload `docs/social.png` under Settings → General → Social preview.
