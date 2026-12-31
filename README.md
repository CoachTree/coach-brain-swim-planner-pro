# Coach Brain Swim Planner Pro

[Build a free session](https://coachtree.github.io/coach-brain-swim-planner-pro/) · [Already bought Pro?](#start-using-pro)

Plan a practice, copy it into your deck notes and adjust it for each lane.
You can generate and copy sessions without signing in.

## Try a 3,000 m freestyle session

[Download the free 3,000 m deck sheet (fillable PDF)](https://github.com/CoachTree/coach-brain-swim-planner-pro/raw/refs/heads/main/Coach-Brain-3000m-Freestyle.pdf)

Print one sheet per swimmer or save a local copy and open it in a PDF reader.
Record times and strokes across all three rounds. Scan the first code to
build another free session or the second to see Pro pricing and access details.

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

**Already paid?** Your Gumroad PDF is a start guide. Use the
[Coach Brain web app](https://coachtree.github.io/coach-brain-swim-planner-pro/)
to build sessions. You only need to buy once.

1. **Find the account panel.** If the PDF says “Account”, tap **Free plan**
   at the top of the app. Some versions show **Sign in** instead. If the
   panel is hard to see on your phone, try a wider screen.
2. **Request one link.** Enter the email on your Gumroad receipt and select
   **Email me a sign-in link**. Open the newest link in that inbox.
3. **Check the plan.** When the header reads **Coach Brain Pro**, access is
   active. Open Coach Library to start saving work. Sign-in and receipt
   verification are separate steps.

### If you get stuck

| What you see | What to do |
| --- | --- |
| No email | Wait a few minutes. Check spam or junk and compare the address with your receipt. Repeated requests can delay sign-in. |
| Link expired or already used | Return to the app, request one fresh link and open it once. Check the browser where it opened. |
| Free plan after sign-in | Open the panel and check the signed-in email. Receipt checks usually take up to 24 hours. Use **Check Pro access** if shown. Otherwise copy your session into your notes before reloading. |
| Wrong purchase email or still waiting after 24 hours | Reply privately to your Gumroad receipt using the message below. Do not buy again. |

> I bought Coach Brain Pro and still see Free plan. Could you check my
> activation and confirm which email I should use?

Never post a receipt or sign-in link in a public issue. Keep athlete details
out of support requests.

**Before switching devices**, keep a copy of your session. Signed-in Pro
accounts use cloud storage for saved sessions. Older browser-only records
do not move automatically. Keep your original browser data until you have
checked your work.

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
