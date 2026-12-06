# Webchirpy – Testimonial Video Studio landing page

Campaign landing page for **https://campaigns.webchirpy.com/testimonial-video/**.
It is built with plain HTML5, CSS3 and vanilla JavaScript. There are no frameworks and no build step.

## Project structure

```
webchirpy-testimonial-studio/
├── index.html          All 12 sections, the icon sprite, SEO, OG tags and structured data
├── privacy-policy.html Privacy Policy (linked from the footer and the form consent line)
├── style.css           Design tokens, components, responsive rules, reduced motion
├── script.js           CONFIG block (top of file) and all interactions
├── README.md
└── assets/
    ├── images/
    │   ├── webchirpy-logo.png            Official logo (cropped, transparent)
    │   ├── webchirpy-mark.png            Logo mark only
    │   ├── og-image.jpg                  1200×630 social sharing image
    │   ├── industry-*.webp               6 audience category photos
    │   └── *-poster.webp                 Posters for the showreel and before/after videos
    ├── videos/                           PLACEHOLDER videos (labelled in-frame)
    │   ├── showreel-placeholder.mp4      12 s, 1920×1080, Watch Showreel modal
    │   ├── compare-raw.mp4               10 s, 1920×1080, before
    │   ├── compare-final.mp4             10 s, 1920×1080, after
    │   └── sample-*.mp4                  3 × 8 s, 1280×720, portfolio
    ├── thumbnails/                       3 portfolio thumbnails (SVG placeholders)
    ├── icons/favicon.png                 Generated from the logo mark
    └── fonts/                            Optional self-hosted fonts
```

## Run locally

```bash
python -m http.server 8080     # from the project folder, then open http://localhost:8080
```

You can also open `index.html` directly in a browser.

## Configuration: `CONFIG` at the top of `script.js`

| Key | Current value |
|---|---|
| `messages.*` | Approved prefilled messages ✅ |
| `showreel` | Hero shows the animated CSS preview ("Showreel coming soon"). The modal plays `showreel-placeholder.mp4`. `isPlaceholder: true` |
| `compare` | `compare-raw.mp4` / `compare-final.mp4` with posters. `isPlaceholder: true` |
| `portfolio[]` | 3 placeholder videos and thumbnails. `isPlaceholder: true` |
| `form.mode` | **`'dummy'`**: see below |
| `analytics.enabled` | `false` (no provider connected) |
| `links.privacy` | `privacy-policy.html` ✅ |
| `links.terms` | Empty: the footer link shows as inactive ("Coming soon") until Terms content is provided |

### Replacing placeholders with genuine work

| Item | How |
|---|---|
| **Hero showreel loop** | Add a 6–8 s muted MP4 (1920×1080, compressed, target under 3 MB) and set `showreel.src`. Replace `showreel-placeholder.mp4` with the full cut. Set `showreel.isPlaceholder: false`. |
| **Before/after pair** | Overwrite `compare-raw.mp4` and `compare-final.mp4` with two genuine clips of identical length. Regenerate the posters and set `compare.isPlaceholder: false`. |
| **Portfolio** | For each card, set `src`, `thumbnail` (1280×720 WebP/AVIF), `duration` and `isPlaceholder: false`. Use `vertical: true` for 9:16 clips. |
| **Industry photos** | Overwrite `assets/images/industry-*.webp`, then remove the `data-placeholder` attribute on each `.industry-media` in `index.html`. That hides the icon overlay. |
| **OG image** | `og-image.jpg` is a finished branded card. Replace it any time with another 1200×630 file of the same name. |

While `isPlaceholder` is `true`, the page labels the content as placeholder: card badges, the modal title and the before/after note. Add `VideoObject` structured data only once genuine videos are published. Only show client work, logos or reviews with permission.

### Enquiry form: dummy mode

`form.mode: 'dummy'` **simulates** a successful submission. It shows "Sending…" and then a thank-you message with a WhatsApp follow-up button, and logs the payload to the browser console. **No lead is stored and nobody is notified.** Before launch:

1. Set up an endpoint that accepts a JSON POST and returns 2xx: a CRM webhook, Google Apps Script, Zapier/Make or a serverless function. It must store the lead, notify the team, and allow CORS from the campaign domain.
2. Set `form.mode: 'live'` and `form.endpoint: '<url>'`.

Payload: `name, company, whatsapp, email, website, duration, material, count, details, consent, source, submitted_at, campaign{utm_*, gclid, fbclid, landing_page, referrer}`.

### Analytics

Install GTM or GA4, then set `analytics.enabled: true` and `debug: false`. The page pushes these events to `dataLayer`, and to `gtag()` if present: `hero_cta_click`, `showreel_play`, `portfolio_video_play`, `pricing_cta_click`, `agency_cta_click`, `whatsapp_click`, `enquiry_form_start`, `enquiry_form_submit`, `add_on_interest`. Each event carries `cta_placement`, the UTM parameters and a `placeholder` flag on video plays.

## FAQ

11 questions. The Tamil / Indian-languages question was removed as requested. Answers 2, 3, 5 and 8 use Webchirpy's approved wording. The others follow the specification.

## Tested

Headless Chrome at 360, 390, 768, 1024 and 1440px. 51 automated checks pass and there are no JS errors:
- No horizontal overflow at any width.
- 12 sections in order, single H1, title and OG image set.
- WhatsApp CTAs open a prefilled message without a preset recipient; visitors choose a recipient in WhatsApp.
- Logo, all 6 videos and all 11 images load at the expected dimensions.
- Before/after Raw/Final/drag, sound follows the visible layer, and posters are present.
- Portfolio and showreel modals play their placeholder videos; Escape, backdrop and focus return work.
- FAQ (11 items) opens and closes.
- Form validation and the dummy submit flow work.
- Mobile menu, toggle-mode comparison, sticky CTA, vertical timeline and stacked pricing work.

Still to do: real iOS and Android devices, Lighthouse on the deployed URL, and a screen-reader pass.

## Launch checklist

- [ ] Business WhatsApp number configured for direct routing (CTAs currently open without a preset recipient)
- [x] Official logo, favicon and OG image
- [x] FAQ answers approved
- [ ] Form switched to `live` with a working endpoint (test lead reaches the CRM and the team is notified)
- [ ] Analytics installed and enabled, `debug: false`
- [ ] Genuine showreel, before/after and portfolio videos; `isPlaceholder: false`
- [ ] Industry photos (or keep the icon placeholders)
- [x] Privacy Policy page (footer email not required)
- [ ] Terms and Conditions page
- [ ] Real-device, Lighthouse and screen-reader checks
