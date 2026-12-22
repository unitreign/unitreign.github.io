# unitreign.github.io

Personal site. Plain HTML/CSS/JS, no build step, served straight from GitHub Pages.

```
projects.js   tagline and project list, the only file to edit
index.html    markup
style.css     styles
app.js        builds the page, wheel, theme toggle
carcosa.js    nothing to see here
click.wav     sound
```

## Adding a project

Add a block to `projects.js`:

```js
{
  name: "New thing",
  for: "KOReader",
  what: "What it does.",
  links: { "Get it": "https://..." }
}
```

`kind`, `status`, `stack` and `hidden: true` are optional. Order in the file is the order on the wheel.

## Running locally

```
python -m http.server 8000
```

## Credits

`click.wav` is [seatbelt_click.wav](https://freesound.org/people/joedeshon/sounds/117087/) by joedeshon, trimmed, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
