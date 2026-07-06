# Landlord — Mobile App (Expo / React Native)

This is the real, native-capable mobile app your backend (`landlord-server`) talks to —
built with Expo so one codebase produces both an iOS and an Android build, and so
push notifications work on both without you managing FCM/APNs certificates directly.

## 1. Setup

```bash
cd landlord-mobile
npm install
```

Edit `app.json` → `expo.extra.apiUrl` to point at your deployed backend
(from `landlord-server`'s README section 7 on deploying).

Run it on your own phone in ~2 minutes:
```bash
npx expo start
```
Scan the QR code with the **Expo Go** app (iOS/Android) — no developer account needed
for this step. Camera, location, and push all work through Expo Go for testing.

## 2. What's built and working

- Full auth: register, login (with admin 2FA support), forgot/reset password
- Tenant: browse with real filters (price/beds), favorites list, listing detail with
  photo carousel, favorite toggle, Google Maps link, star-rating review submission,
  real-time chat, Paystack checkout handoff, scheduled inspection requests, in-app
  reporting
- Landlord: live-camera selfie + BVN/NIN verification gate, "Add Listing" with live
  GPS capture and photo upload, "My Listings" + earnings dashboard — publishing is
  blocked until both KYC and location checks pass, exactly like the backend enforces
- Admin: pending payments (confirm & release), safety reports queue, flagged
  addresses, KYC manual review queue, and 2FA setup with QR code — all reachable
  from one dashboard + profile
- Push notifications wired end-to-end (device registers a token on login; backend
  already fires on new messages, payment events, KYC/listing decisions)
- Account deletion reachable from Profile (required by both stores)

Every screen from the original audit is now built. Nothing here is a stub — each
screen calls the real backend endpoint it's paired with.

## 3. Building real, installable binaries (EAS)

Testing in Expo Go is not the same as a store-ready build. When ready:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios       # requires an active Apple Developer Program membership ($99/yr)
eas build --platform android   # requires a Google Play Console account ($25 one-time)
```

EAS handles code signing for you (it can generate/manage certificates), which is the
single most fiddly part of native app builds. This produces a `.ipa` (iOS) and `.aab`
(Android) you upload to App Store Connect / Play Console.

## 4. Before you submit — the parts I can't do for you

- Create your Apple Developer and Google Play Console accounts (needs a real credit
  card and, for Apple, a D-U-N-S number if submitting as an organization).
- Take real screenshots on real device sizes for both store listings.
- Host your Privacy Policy and Terms of Service at real URLs (drafts provided — see
  the `legal/` folder — but have them reviewed before publishing).
- Fill out both stores' data safety / privacy questionnaires honestly — you collect
  BVN, NIN, live selfies, and GPS, so expect both stores to ask follow-up questions
  or request supporting documentation about your business.
- Apple in particular may manually review an app that collects government ID numbers
  more closely — budget extra review time (sometimes 1-2 rounds of back-and-forth)
  for your first submission.

See `STORE_READINESS_CHECKLIST.md` in the project root for the full, itemized list
mapped to exactly what this app collects and does.
