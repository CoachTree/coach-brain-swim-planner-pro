# Coach Brain Pro account setup

This adds email sign-in and a Pro entitlement record. It does **not** put a secret key in the browser.

## 1. Create the database and sign-in service

1. Create a project at [Supabase](https://supabase.com/).
2. In **Authentication → URL Configuration**, add these redirect URLs:
   - `https://coachtree.github.io/coach-brain-swim-planner-pro/`
   - `http://localhost:3000/`
3. In **SQL Editor**, run the full contents of [`supabase/schema.sql`](supabase/schema.sql).
4. In **Project Settings → API**, copy the Project URL and the **publishable** key. Do not use a secret/service-role key in this app.

## 2. Make the public website use Supabase

In the GitHub repository, open **Settings → Secrets and variables → Actions** and create these two repository secrets:

| Name | Value |
| --- | --- |
| `REACT_APP_SUPABASE_URL` | Your Supabase Project URL |
| `REACT_APP_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable key |

After the workflow update is pushed, GitHub Pages builds the site with these values. The publishable key is designed for browser use; Supabase Row Level Security in `schema.sql` ensures a signed-in coach can read only their own entitlement.

## 3. Founding Coach purchase activation

The current Gumroad offer is US$39 for lifetime access, one payment with no
subscription and no limit on the number of buyers. Check availability
and the final checkout total on [Gumroad](https://coachtree.gumroad.com/l/coach-brain-pro).

### Verify first

This is a manual operator step. In the private Gumroad sales dashboard check
the exact product, purchase email and sale ID. Only proceed for a real, paid,
undisputed sale that has not been refunded or reversed. Never rely on a
forwarded message alone. The buyer must first confirm their email by signing
in to [Coach Brain](https://coachtree.github.io/coach-brain-swim-planner-pro/).
A different sign-in email requires separate review through the receipt.

### Apply one verified sale

From the repository root use an authorised, private database connection to
the correct project with **psql 16 or later**. Confirm the target before
running this command. It writes immediately when both inputs match an
eligible account. Keep credentials out of command arguments.

```sh
psql -X -f supabase/activate_verified_sale.psql
```

Enter the verified purchase email and exact Gumroad sale ID at the prompts.
Keep these values out of source control, CI logs and browser code. The
[script](supabase/activate_verified_sale.psql) uses psql commands, so do
not paste it into the SQL Editor. It does not contact Gumroad or validate
payment on its own.

- **One row with pro / active** means the entitlement and sale ID were recorded.
  The buyer can select **Check Pro access** if shown, or save work and reload.
- **Zero rows** means no change. Check for a prior successful run, missing or
  unconfirmed sign-in, duplicate or blocked account, revoked access, existing
  Pro or a sale already assigned. Review privately before retrying. Never
  substitute another ID or tell a buyer to purchase again.
- **Database error** means stop and verify the result. Concurrent claims for
  one sale may hit the unique constraint. Do not remove it or override a
  revocation.

Check pending orders within the advertised 24-hour window. Reconcile sales
using Gumroad records. Existing Pro grants without sale IDs are not evidence
of payment.

For isolated logic tests run `node --test scripts/automation/activation.test.mjs`
with Node 22.13+ or 24. These use synthetic SQLite fixtures only.
