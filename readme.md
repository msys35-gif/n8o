# Portfolio Architecture Notes

## Story of Mohamed

The story is a fully data-driven section in `index.html`. Its English and Russian copy lives in `siteData.story`, while `renderStory()` owns all story markup and safely injects the selected language.

### Target placement

Keep this empty wrapper directly after the closing tag of the hero section and immediately before the Value Proposition section:

```html
<!-- Dynamic story target: keep this empty and directly after the hero section. -->
<section id="story-section"></section>
```

Do not add copy or layout inside this wrapper. Update `siteData.story.en` and `siteData.story.ru` instead so content revisions never require HTML changes.

### Rendering lifecycle

- `init()` calls `renderStory()` during initial page setup.
- `applyLanguage()` calls `renderStory()` whenever `currentLang` changes.
- `renderStory()` escapes all copy before injecting it into the section.
- The existing EN/RU toggle remains the only language control.

### Portrait delivery

The source portrait is stored at `images/moscow-journey.jpg`. The generated `<picture>` requests Netlify Image CDN widths of `400`, `500`, and `600` pixels for responsive delivery. Keep this filename stable unless the paths in `renderStory()` are updated at the same time.

The project version uses a restrained editorial correction and preserves the subject's identity. The grayscale-to-color hover treatment matches the existing slate-and-gold project card theme.

## Maintenance

- Preserve the slate backgrounds, `#d4af37` accent, Montserrat headings, and transform-based motion.
- Keep the story translations structurally identical across languages.
- Test both languages at mobile and desktop widths after copy or image changes.
- Keep the story wrapper empty and maintain a single `renderStory()` implementation.
