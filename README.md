# Real Estate Website (starter)

A fast, scroll-driven real estate site: plain HTML, CSS and JavaScript, no build step.

## 1. Run it on your computer

```bash
cd D:\Personal\building
python -m http.server 5500
```
Open http://localhost:5500. You can also double-click `index.html`, but a local server behaves more like the real site.

## 2. What's where

| File | What it controls |
|---|---|
| `index.html` | All page text, section order, images, phone/email/address |
| `css/styles.css` | Look and feel. **Brand colors and fonts are at the very top** (`:root`) |
| `js/listings.js` | **Your featured listings** (price, beds, photo, tags) |
| `js/main.js` | Interactions (menu, tabs, counters, calculator, carousel, form) |

## The immersive tour (top of the page)

Scrolling moves a virtual camera through the home. It starts with a drone push-in, flies through the glass doors, moves through the living room, kitchen, suite and spa, and ends outside at blue hour with a search box.

| Piece | Where |
|---|---|
| Tour images (generated with Higgsfield) | `assets/img/*.jpg` (originals in `assets/source/`) |
| Captions, hotspots, chapter names | `index.html` → `<section class="journey">` |
| Camera moves and timing | `js/journey.js` → the `tl` timeline (each line is one camera move) |
| Look of the tour (grain, glow, rail, HUD) | `css/journey.css` |

- **Use a different home:** replace the six images (same 16:9 size), then update the captions and the hotspot positions (`style="left:..%;top:..%"` is the spot on the photo).
- **Hotspots** are the pulsing dots. `data-tip` holds the text that appears.
- **Length of the tour:** `window.innerHeight * 11` in `js/journey.js` sets it to 11 screen-heights of scrolling. Lower it for a faster tour.
- **Accessibility:** people who set "reduce motion" on their device get the tour without the extra effects. If the animation library fails to load, the tour turns into a plain photo gallery.

### Upgrade to real AI video (Higgsfield)
The camera moves are made in the browser from still images. For true video motion, top up Higgsfield (video costs about **1 credit per second**; a free account can't make images on most models) and ask Claude to generate the fly-through clip from `assets/source/keyframe.png`. The clip gets split into frames (`ffmpeg -i clip.mp4 -vf fps=30,scale=1600:-1 assets/film/f_%04d.jpg`), and scrolling then plays the frames like a film.

## 3. Make it yours (in this order)

1. **Name and logo**: search `index.html` for `Haven` and replace it. The logo is the small house `<svg>`. Swap it for `<img src="images/logo.svg">` if you have a logo file.
2. **Colors**: edit `--ink`, `--accent` and `--gold` at the top of `css/styles.css`.
3. **Contact details**: search for `555`, `hello@example.com`, `123 Main Street` and `License #`.
4. **Photos**: create an `images/` folder, drop in your own photos, and change the `src="..."` paths. Use JPGs about 1600px wide, compressed at https://squoosh.app.
5. **Listings**: edit `js/listings.js`. Tags `sale`, `new` and `luxury` drive the filter buttons.
6. **Numbers and reviews**: the stats ($1.2B, 2,400+ …) and the three testimonials are **placeholders**. Replace them with your real figures and real client quotes (with permission) before launch. Advertising made-up results or reviews can break real-estate advertising and consumer-protection rules.
7. **Mortgage assumptions**: `TAX_RATE` and `INS_RATE` in `js/main.js`. Set these for your area.

## 4. Make the contact form work

The form currently shows a success message but doesn't send anything. The easiest fix:
1. Create a free form at https://formspree.io and copy your endpoint (e.g. `https://formspree.io/f/abcd1234`).
2. In `index.html`, change `<form class="contact-form" id="contact-form" action="#"` so that `action` holds your endpoint.
3. Submissions now arrive in your email. (On Netlify you can use Netlify Forms instead.)

## 5. Put it online (free)

- **Netlify (easiest):** go to https://app.netlify.com/drop and drag this whole folder in. It's live in seconds.
- **Vercel / GitHub Pages:** push the folder to a GitHub repo and connect it.
- **Custom domain:** buy one (Namecheap, Cloudflare, GoDaddy) and add it in your host's "Domain settings".

## 6. Next upgrades

- **Live MLS listings:** sign up for an IDX provider (e.g. Showcase IDX, iHomefinder, IDX Broker) through your MLS and embed their search widget in the Listings section. The hero search form has a `TODO` in `js/main.js` for this.
- **Analytics:** add Google Analytics or Plausible.
- **More pages:** copy `index.html` to make `about.html`, a page per listing, blog posts, etc.
- **SEO:** update the `<title>` and `<meta name="description">`, and add your Google Business Profile.
