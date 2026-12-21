# Coach Brain Swim Planner Pro

Local-first swim workout and season planning software for coaches.

The product is designed for low-budget sale and delivery: it runs as a static
React app. Free session generation runs in the browser without a paid AI API.
Pro includes additional features and requires account activation.

## What Is Included

- Session builder for age, level, stroke, goal, distance, intensity, season
  role, pool course, equipment, sprint finisher, and optional pace target.
- Rule-based Coach Brain generator for pool-ready session structure.
- Season planner for 1-24 week build, intensive, race-specific, taper, and
  race-week cycles.
- Coach Library with favourites, test sets, result history, and session journal.
- Coach Library backup and restore via JSON export/import.
- Plain-text copy and Pro PDF export.
- Meter and yard modes.
- Community MVP: evidence cards, structured local replications, useful votes,
  and an AI Debate framework focused on reproducibility rather than authority.
- Static hosting support through `frontend/build`.

## Low-Budget Business Model

The current offer is [Coach Brain Pro · Founding Coach Lifetime](https://coachtree.gumroad.com/l/coach-brain-pro):
US$39 for lifetime access, one payment with no subscription. Check the final
checkout total and availability on Gumroad. Purchased accounts are activated
after the receipt is checked; keep your receipt and use your purchase email
when signing in.

[Try the free Session Builder](https://coachtree.github.io/coach-brain-swim-planner-pro/)
before purchasing.

## Try a 3,000 m freestyle session

Choose metres, freestyle, 3,000 m and Endurance in Session Builder.
Generate a session and use Copy to bring it into your deck notes. Compare it
with this example for an experienced squad, then adjust rest and volume
for each lane. The generated sets will vary.

| Block | Set | Coaching cue |
| --- | --- | --- |
| Warm-up | 400 m easy + 4 × 50 m build | Finish each 50 in control |
| Skills | 8 × 50 m as 25 drill / 25 swim | Carry the same catch into the swim |
| Main | 3 rounds of 4 × 100 m steady + 100 m easy | Take 15 s after each steady 100. Compare the first and fourth splits |
| Finish | 6 × 50 m descending times 1–3 twice | Increase speed while holding form |
| Cool-down | 200 m easy | Relax the shoulders |

If the fourth 100 slows down and stroke count rises, give that lane more
rest in the next round. Save the adjusted set in the Pro library for next week.

## Original low-budget launch guidance

1. Build the app with your brand name and screenshots.
2. Host the demo/public app as a static site.
3. Sell access as a downloadable source/build package or a private hosted link.
4. Offer support by email or a private community before building accounts.
5. Add accounts and cloud sync only after real customers ask for it.

This avoids monthly AI, database, and authentication costs while still giving
coaches a useful product.

## Project Layout

```text
frontend/              React app to run, build, and deploy
frontend/src/          Product code
frontend/public/       Static hosting metadata and SPA redirects
frontend/build/        Production build output after `npm run build`
```

## Run Locally

Use Node.js 20 or newer.

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:3000`.

## Build For Production

```bash
cd frontend
npm install
npm run build
```

Upload the contents of `frontend/build/` to a static host. The app includes
`frontend/public/_redirects`, so React Router routes such as `/s` work on hosts
that support Netlify-style SPA redirects.

## Environment Variables

Free session generation does not require an AI key or a database connection.
For deployment with account access, configure the existing Supabase environment
variables through the hosting environment; do not commit secret keys.

## Community MVP

The Community tab is intentionally local-first in this package: contributions
remain in the current browser and demo evidence is seeded. A global community
requires consent, identity, moderation, privacy, and evidence provenance before
it should accept live data. See `COMMUNITY_MVP_JA.md` for the Japanese product
and implementation notes.

## Delivery Checklist

- Replace any remaining placeholder brand or support email text.
- Build with `npm run build`.
- Test session generation, PDF export, copy, favourites, library
  export/import, and season planning.
- Upload `frontend/build/` to your host.
- Prepare screenshots, short demo video, refund policy, support terms, and a
  clear license statement for customers.

## License

This repository is prepared as a commercial product package. Add your final
customer license terms before sale. A lightweight template is included in
`COMMERCIAL_LICENSE_TEMPLATE.md`.
