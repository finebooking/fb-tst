# Security checklist (do these in the consoles)

1. Firebase > Authentication > Settings > Authorized domains: only your real domains.
2. Google Cloud > APIs & Services > Credentials > your Firebase web API key > restrict to HTTP referrers (your domains only).
3. Firebase > App Check: turn on for Firestore (reCAPTCHA) so only your sites can use your database.
4. Firestore rules: MERGE backend/firestore.rules into your live rules, never replace them. Then use the Rules Playground to confirm a signed-out visitor CANNOT list `bookings`, `users` or `submissions`, and CANNOT update/delete any `listings`.
5. Only YOU should be admin: in Firestore users/{your uid}, set role to admin by hand. Never let a form write it.
6. Cloudflare worker (fb-uploads): require a max file size, image types only, and rate limiting; add an allowed-origin check.
7. Turn on 2-step verification on your Google, GitHub, Firebase and Cloudflare accounts.
8. Enable Firestore daily backups and budget alerts in Google Cloud.
