# Styles

`@rtcamp/artee-openui/styles.css` is one plain CSS file, compiled from the
SCSS in `src/styles`. Every colour, size, space, radius and timing is a
custom property on `.artee-cards` (`--artee-red`, `--artee-font`,
`--artee-radius-card`, …), so you can restyle the cards by overriding them:

```css
.artee-cards {
  --artee-red: #0a66c2;
  --artee-accent-ink: #004182;
  --artee-font: inherit;
}
```

The cards' rules are scoped to `.artee-cards`, so a page's own elements with
the same class names are never touched.

Cards rise in when an ancestor has the `is-entering` class.
