# Finebooking Manager — complete package (all rounds)

Separate project from your customer site. New GitHub repo + new Netlify site. Test locally with VS Code "Live Server".

## What's inside
- Register / login / role checks / shared sidebar + header (phone and laptop)
- Super Admin: Overview, Businesses (approve/reject/suspend), Users, Bookings, Listings (link a listing to a business),
  Payments (commission by business, record payments, monthly plans for cafes/bars), Settings (commission %, fee, categories), audit log
- Hotel Manager: Overview, Rooms (categories + rooms), Reservations (confirm, check in/out, value + paid), Calendar (+ blocked dates), Guests
- Airbnb Host Manager: Overview, Properties, Calendar, Reservations, Settings (cleaning fee, house rules, check-in/out)
- Restaurant: Overview, Reservations. Cafe/Bar: Overview (plan status), My listing + change requests
- Installable apps: Hotel Manager and Host Manager each have their own manifest, icon and scope (/pages/hotels/, /pages/airbnb/)

## Setup (once)
1. Firebase > Authentication > Authorized domains: add your Manager domain, plus localhost and 127.0.0.1 for local testing.
2. Register on the Manager, then in Firestore > users > your doc set role = admin and status = approved.
3. Merge backend/firestore.rules into your LIVE rules (do not replace them). Then Super Admin > Settings > Save once (creates settings/platform).
4. Approve a business, then Super Admin > Listings > "Managed by" to link their listing. That is what gives them their bookings.

## How money works (initial model)
Guest pays the business directly. The business opens a booking > "Value / paid", enters the amount and whether it was paid.
The commission (default 10%, change in Settings) is stored on the booking. Super Admin > Payments shows what each business owes,
and you record what they send you.

## Known limits (read these)
- Bookings on your customer site only store the listing NAME, not an ID, so business access matches by name. If a listing is renamed, re-link it.
  Fix later by adding listingId to the customer site's booking form.
- Hotel room availability uses the count of rooms marked available/occupied; bookings are not assigned to a specific room number.
- Photos in room/property forms are pasted links (e.g. your R2 links). The R2 upload Worker only accepts uploads from finebooking.netlify.app.
- Editing listing details/photos stays in your current site admin. Payments gateways, notifications, staff roles and invoices (PDF) are not built.
- Undecided items from the handover (restaurant fees, cancellation/refund rules, subscription price) are not hard-coded: set them in Settings when you decide.
- The security rules are a draft. Review them in the Firebase Rules Playground before publishing.
