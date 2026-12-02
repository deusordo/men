# DEUS ORDO

A standalone invitation to join a brotherhood of men who strengthen themselves, support one another, and serve their communities. Published at https://deusordo.github.io/men/.

## Site structure

- `index.html` contains the purpose, participation paths, four-stage journey, gathering, FAQ, and membership inquiry form.
- `landing.css` provides the dark, responsive visual design, floating section navigation, form, and dialog styles.
- `site.js` enhances the inline form into an accessible dialog, supplies city suggestions, validates entries, and submits inquiries to Formspree.
- `experience.js` handles optional reveal effects, active section navigation, and the gathering date after its scheduled end.
- `details.html` and `guide.html` redirect older entry points to the main invitation. The main site has no ecosystem navigation or external navigation links.
- `assets/deus-ordo/` retains the original brand artwork, icons, and social preview.
- `us-places-2025.json` supplies optional U.S. city suggestions from the 2025 U.S. Census Gazetteer. Manual entry remains available.

## Signup

The configured Formspree endpoint is `https://formspree.io/f/xeagzwol`. Keep `action` and `data-formspree-form-id` on `#interest-form` synchronized when changing it. The public form ID is not a secret; never place private keys, inbox credentials, or submitted applicant data in the repository.

Requests use the subject `DEUS ORDO — New Membership Request`. The form collects first and last name, email, optional phone, state, city, participation, a message, and optional updates consent. Participation values are `Guest`, `Member`, `Builder`, and `Founder` (displayed as Chapter Founder). A request begins a conversation; it does not automatically grant membership or a role.

Join actions select Member. Guest actions select Guest. With JavaScript, the message is optional for guests and required for other participation choices. Updates consent starts unchecked and is sent explicitly as `yes` or `no`. The submission also includes combined `name` and `location` fields for existing notification routing.

The form is visible and submits normally without JavaScript. In that fallback, the message is optional and an absent updates checkbox means no opt-in. JavaScript enhances the form into a native modal dialog with focus restoration, validation, timeout handling, and inline confirmation. Failed requests preserve entered information; success is shown only after the endpoint confirms it. City suggestions are optional and do not restrict manual city entry. Keep Formspree spam filtering enabled and retain the `_gotcha` honeypot.

## Gathering

The current announced gathering is December 16, 2026, 6–8 PM Central. Location details are sent by email. `experience.js` replaces dated gathering details with a general invitation after `2026-12-17T02:00:00Z` (8 PM Central). Update both the visible HTML and the JavaScript cutoff when announcing another gathering.

## Preview and verification

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory and open http://127.0.0.1:8000/.

Check keyboard navigation, the Join and Guest selections, Escape and close-button behavior, form validation, manual city entry, error preservation, and mobile wrapping. Test Formspree requests with mocked responses; do not submit real applicant or test data without authorization. The layout supports reduced motion and does not rely on animation to expose content.

## Publish

GitHub Pages serves the repository root on `main`. Publish the seven changed text files together, wait for the Pages build, and verify the public page. Keep asset paths relative and update the version query on changed CSS and JavaScript references to avoid stale browser caches.
