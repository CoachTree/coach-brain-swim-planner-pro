# Paid order fulfilment — operator review candidate

**Status:** Draft for review; not a deployed change or authorization to run SQL.
Scope: existing paid Lifetime Pro orders only. Complimentary 90-day invitations
are a separate programme (PR #7). Do not change existing customer terms.

## Why this is needed

The existing example at the end of `supabase/schema.sql` upserts by user ID,
does not record the Gumroad sale ID, and can reactivate an existing revoked
entitlement. Do not use that example to fulfil a new order. On main,
`useCoachAccess.js` reads the signed-in user's own `coach_access` row and treats
only plan=pro/status=active as Pro. The schema has a unique nullable
`gumroad_sale_id` column. The safer procedure below is deliberately insert-only
for new buyers. Existing free, paid, revoked or ambiguous accounts are escalated
for review rather than overwritten.

## Release gates (not verified merely by this document)

- Restore a known-good backup in an isolated environment and confirm account
  and entitlement records and ownership policies. Never run the whole legacy
  schema or reset the live database to test this.
- Verify the actual production schema, uniqueness constraint, RLS, role grants,
  current auth configuration and approved deployment. In particular, the
  actual Pages sign-in redirect must match the deployed origin/path.
- Verify the seller dashboard and purchase delivery content; checkout is US$39
  one-time per current listing/README, but do not change pricing here.
- Verify the exact product, payment status and non-refunded/non-disputed status
  from the seller dashboard. A screenshot or receipt supplied by a customer
  alone is not proof. Record only the minimum necessary operational information
  in an access-controlled system, not a public repository or email thread.
- Before any live entitlement insert, require authorization and a verified
  registered account for that purchase email. Do not send a message, test-buy,
  grant, revoke, change schema or use real account data on the basis of this draft.

## Operator checklist

1. Verify the immutable Gumroad sale ID, product, completed payment and
   current refund/dispute status from the seller dashboard. Confirm that the
   buyer has successfully signed in using the verified purchase address.
2. Resolve the exact confirmed auth user UUID. Do not infer it from a display
   name, a forwarded receipt, an unconfirmed email or client metadata.
3. Check for an existing entitlement for that UUID and any use of the sale ID.
   Existing active Pro with the same sale ID: already fulfilled, no write.
   Any other existing row or sale-ID collision: stop and investigate privately.
4. Dry-run the insert-only transaction below on a restored/test environment.
   Confirm one new row for a synthetic verified buyer; confirm zero changes
   for retries, nonexistent/unconfirmed users, wrong email, used sale IDs,
   existing free, revoked and independently paid rows.
5. After explicit approval and completion of release gates, repeat the verified
   order checks immediately before the authorized production transaction.
   Do not switch RLS off, distribute service credentials, or update existing
   entitlement rows. If the insert returns zero rows, stop; do not use an upsert.
6. Verify the buyer's own account sees plan=pro/status=active and Pro features
   after a normal account refresh. Verify a separate synthetic free account
   stays free. Record confirmation without recording tokens or credentials.
   If delivery fails, investigate before another grant; don't delete or reset
   the customer's data.

## Review-only SQL example

Use bound parameters from a trusted operator connection. The placeholders are
not user-provided SQL strings. Confirm the UUID and exact purchase email
against the verified seller and auth records independently. Run this in a
restored environment first. The default is ROLLBACK, including after a
successful insert. A real write requires explicit approval and a separate
review of the transaction result before COMMIT.

```sql
begin;
set local lock_timeout = '5s';
set local statement_timeout = '30s';

insert into public.coach_access (user_id, plan, status, gumroad_sale_id)
select u.id, 'pro', 'active', :verified_sale_id
from auth.users as u
where u.id = :verified_user_id
  and lower(u.email) = lower(:verified_purchase_email)
  and u.email_confirmed_at is not null
  and nullif(btrim(:verified_sale_id), '') is not null
  and not exists (
    select 1 from public.coach_access as a where a.user_id = u.id
  )
  and not exists (
    select 1 from public.coach_access as a
    where a.gumroad_sale_id = :verified_sale_id
  )
on conflict do nothing
returning user_id, plan, status, gumroad_sale_id;

rollback;
```

The primary key and unique sale-ID constraint provide the final duplicate
protection if concurrent requests race. A zero-row result is not proof of
successful fulfillment. Investigate the read-only result, and never treat
the SQL itself as evidence that a sale is genuine.

## Customer-facing guidance (draft; not sent)

After purchasing, keep the Gumroad receipt and sign in to Coach Brain using
the purchase email. Access is activated after the order and account are
verified; do not promise instant activation or a response-time guarantee
until the actual delivery workflow has been tested. Use the verified support
contact in the purchase instructions if access does not appear. Never send
a password or one-time sign-in code.

## Evidence and remaining work

This review uses the main-branch schema, `SUPABASE_SETUP.md` and
`frontend/src/hooks/useCoachAccess.js`. It does not establish live schema
parity, a recoverable backup, seller-dashboard access, a successful order,
or hosted activation. PostgreSQL execution and live verification remain
required. No actual account, sale ID, customer data or credentials are stored
here. No production change is made by this document.
