# unitreign.github.io

Personal site. Plain HTML/CSS/JS, no build step, served straight from GitHub Pages.

```
index.html   markup
style.css    styles (phone layout first, desktop split view at 821px+)
script.js    projects, log, theme, modal, background dot sheet
```

## Editing

Everything you'd normally touch is at the top of `script.js`:

- `PROJECTS` - the project list. Add/remove/reorder entries, sorting is handled.
- `LOG_REPOS` - repos pulled into the Log tab and the desktop commit ticker.
- `PALETTES` - accent colors (dark + light version each).

## Running locally

Any static server works:

```
python -m http.server 8000
```

The Log tab hits the GitHub API directly (unauthenticated, 60 req/hr), responses are cached in localStorage with ETags so reloads are cheap.
