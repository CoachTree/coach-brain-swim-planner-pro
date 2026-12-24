# Coach Brain Swim Planner Pro

[Build a free session](https://coachtree.github.io/coach-brain-swim-planner-pro/) · [Already bought Pro?](#start-using-pro)

Plan a practice, copy it into your deck notes and adjust it for each lane.
You can generate and copy sessions without signing in.

## Try a 3,000 m freestyle session

Can your swimmers hold their pace without adding strokes? Try this set with
an experienced squad. Count strokes over the same length of the first and
fourth 100 in each round.

| Block | Set | Distance |
| --- | --- | ---: |
| Warm-up | 400 m easy + 4 × 50 m build | 600 m |
| Skills | 8 × 50 m as 25 drill / 25 swim | 400 m |
| Main | 3 rounds of (4 × 100 m steady + 100 m easy). Rest 15 s after each steady 100 | 1,500 m |
| Finish | 2 rounds of 3 × 50 m, getting faster from 1 to 3 each round | 300 m |
| Cool-down | 200 m easy | 200 m |
| **Total** | | **3,000 m** |

If the fourth 100 is slower and stroke count rises, give that lane more rest
in the next round. Record the change so you can try it again next week.

**Build your own version.** [Open Session Builder](https://coachtree.github.io/coach-brain-swim-planner-pro/),
choose **m**, **freestyle**, **endurance** and **3000 m**, then select
**Generate session** and **Copy**. The generated sets will vary.

**Want to reuse the session next week?** Pro lets you save it in Coach Library,
adapt it for another squad and export a PDF for the pool deck.

[Get Coach Brain Pro on Gumroad · US$39 once](https://coachtree.gumroad.com/l/coach-brain-pro)
for lifetime access. No subscription. Check the final total in your currency
at checkout. The PDF listed on Gumroad is your **start guide**. You use Pro
in the web app after receipt verification.

## Start using Pro

1. [Open the web app](https://coachtree.github.io/coach-brain-swim-planner-pro/). At the top, select **Free plan** or **Sign in**. You can also choose **Sign in with your purchase email to activate Pro** below the builder.
2. Enter the email on your Gumroad receipt. Select **Email me a sign-in link** and open the link in your inbox.
3. Allow time for receipt verification, usually within 24 hours. If you still see **Free plan**, check the signed-in address against your receipt. Select **Check Pro access** if available, or reload the app after saving your work.

**Already paid?** If you need to use another email or are still waiting after
24 hours, reply to your Gumroad receipt. Please don't buy a second copy.

---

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
