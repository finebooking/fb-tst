# Finebooking Manager — redesigned starter

## Open the visual preview
Open `design-preview.html` in your browser. It shows the four manager dashboards with illustrative sample data. It does not sign in or connect to live data.

## Run locally
Use VS Code Live Server and open `index.html` or `login.html`. The manager pages require Firebase Authentication and approved user profiles.

## Important existing infrastructure
The existing Firebase web configuration, authentication scripts, Firestore rules, Netlify configuration, page modules and PWA assets are preserved from the supplied project. Do not publish new Firestore rules until they have been reviewed against your live data and user roles.

## What changed
- Added a responsive pink/navy visual theme in `css/premium.css`.
- Applied the theme to existing manager pages without replacing their page-specific modules.
- Improved hotel overview loading/error presentation.
- Added `design-preview.html` for a safe visual tour using sample figures.

## Important
The preview is a design demonstration. It is not evidence that every dashboard function is complete or that the sample figures exist in Firestore. The live dashboards continue to use the existing authentication and data modules. Verify the Firestore collection names and rules before testing live bookings.
