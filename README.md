# 18th & Ivy

The 18th & Ivy website and waitlist, live at https://18th-and-ivy.vercel.app (Vercel, free plan).

## What's here

- `index.html`: the whole homepage (story told as holes 01, 09, 18, 19, the House Scorecard, Course notes, Nairobi, The 18th Club, the archive and the join section with the membership card).
- `api/join.js`: the waitlist sign-up. It gives each new member a founding number and emails them their card once.
- `lib/members.js`: member records and the founding-number counter, stored privately in Vercel Blob (`waitlist/` and `meta/counter.json`).
- `lib/email.js`: the card email, sent through Resend.
- `vercel.json`: clean URLs and redirects for the retired `/photos` and `/preview` pages.

## Settings (in Vercel, never in this repo)

- `BLOB_READ_WRITE_TOKEN`: added by Vercel when the Blob store was connected.
- `Resend` (or `RESEND_API_KEY`): the Resend API key for card emails.
- `MAIL_FROM` (optional): the sender once a domain is verified in Resend, for example `18th & Ivy <club@18thandivy.com>`. Until then emails come from Resend's test address and only reach the Resend account owner.

## Photos

Photos are free Unsplash images (never Unsplash+) plus a public-domain Library of Congress photo of the Muthaiga Club. Credits are in the page footer.
