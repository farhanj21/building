# building

**Builders & Co**: a scroll-driven real estate website with an immersive virtual home tour through parallax scrolling. Plain HTML, CSS and JavaScript

## Features

- **Immersive tour**: as you scroll, a virtual camera starts with a drone push-in, flies through the glass doors, moves through the living room, kitchen, suite and spa, and ends outside at blue hour with a search box.
- **Solutions tabs**: buying, selling, investing and commercial.
- **Featured listings**: filterable by `sale`, `new` and `luxury`.
- **Mortgage calculator**: includes estimated property tax and insurance.
- **Other sections**: stats, how it works, neighborhoods, testimonials, insights and a contact form.
- **Accessibility**: a skip link and keyboard-friendly navigation. A reduced-motion setting turns off the extra effects. If the animation library fails to load, the tour becomes a plain photo gallery.

## Tech stack

- HTML, CSS and vanilla JavaScript
- [GSAP 3](https://gsap.com/) + ScrollTrigger (loaded from a CDN) for the scroll animations
- Google Fonts: Fraunces and Inter
- Tour images generated with Higgsfield

## Getting started

```bash
git clone https://github.com/farhanj21/building.git
cd building
python -m http.server 5500
```

Open http://localhost:5500. You can also open `index.html` directly, but a local server behaves more like the real site.

## Project structure

```
building/
├── index.html          # All page content: text, section order, images, contact details
├── css/
│   ├── styles.css      # Site styles. Brand colors and fonts are at the top (:root)
│   └── journey.css     # Look of the tour: grain, glow, rail, HUD
├── js/
│   ├── main.js         # Menu, tabs, counters, calculator, carousel, form
│   ├── listings.js     # Featured listings data
│   └── journey.js      # Tour camera timeline (GSAP)
└── assets/
    ├── img/            # Optimized tour images (16:9 JPG)
    └── source/         # Original generated images
```

## Customizing

1. **Name and logo**: search `index.html` for `Haven` and replace it. The logo is the small house `<svg>`. You can swap it for an `<img>` of your logo file.
2. **Colors**: edit `--ink`, `--accent` and `--gold` at the top of `css/styles.css`.
3. **Contact details**: search for `555`, `hello@example.com`, `123 Main Street` and `License #`.
4. **Photos**: add your own images and update the `src="..."` paths. Use JPGs about 1600px wide, compressed with https://squoosh.app.
5. **Listings**: edit `js/listings.js`. The `sale`, `new` and `luxury` tags drive the filter buttons.
6. **Numbers and reviews**: the stats ($1.2B, 2,400+ …) and the testimonials are **placeholders**. Replace them with real figures and real client quotes (with permission) before launch. Advertising made-up results or reviews can break real-estate advertising and consumer-protection rules.
7. **Mortgage assumptions**: set `TAX_RATE` and `INS_RATE` in `js/main.js` for your area.
8. **Social sharing**: in the `<head>` of `index.html`, replace `https://www.example.com/` with your live domain. Link previews need full URLs, so they won't show an image until you do. The preview image is `assets/img/og-image.jpg` (1200×630). It has the brand name drawn into it, so remake it if you rename the site.

### The tour

| What | Where |
|---|---|
| Tour images | `assets/img/*.jpg` (originals in `assets/source/`) |
| Captions, hotspots, chapter names | `index.html` → `<section class="journey">` |
| Camera moves and timing | `js/journey.js` → the `tl` timeline (each line is one camera move) |
| Tour length | `window.innerHeight * 11` in `js/journey.js` (11 screen-heights of scrolling; lower it for a faster tour) |

- **Use a different home:** replace the six images (keep the 16:9 size). Then update the captions and the hotspot positions (`style="left:..%;top:..%"`).
- **Hotspots** are the pulsing dots. Their `data-tip` attribute holds the text that appears.

**Upgrade to real video:** the camera moves are currently made in the browser from still images. For true video motion, generate a fly-through clip from `assets/source/keyframe.png` (Higgsfield video costs about 1 credit per second). Split it into frames with `ffmpeg -i clip.mp4 -vf fps=30,scale=1600:-1 assets/film/f_%04d.jpg` and play the frames on scroll.

## Contact form

The form currently shows a success message but doesn't send anything. To make it work:

1. Create a free form at https://formspree.io and copy your endpoint (e.g. `https://formspree.io/f/abcd1234`).
2. In `index.html`, set the `action` of `<form class="contact-form" id="contact-form">` to that endpoint.

On Netlify you can use Netlify Forms instead.

## Deployment

The site is static, so any static host works:

- **GitHub Pages:** go to the repo's **Settings → Pages**, choose "Deploy from a branch" and select `main` / root.
- **Vercel or Netlify:** import this repo. There's no build command, and the output directory is the root.
- **Custom domain:** add it in your host's domain settings.

## Roadmap

- [ ] Live MLS listings through an IDX provider (Showcase IDX, iHomefinder, IDX Broker). The hero search has a `TODO` in `js/main.js`.
- [ ] Working contact form
- [ ] Analytics (Google Analytics or Plausible)
- [ ] More pages: about, individual listing pages, blog
- [ ] SEO: update `<title>` and `<meta name="description">`, and add a Google Business Profile
