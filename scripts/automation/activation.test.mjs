import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

// Execute the operator's statement with synthetic data only.
// SQLite covers the decision logic, not PostgreSQL permissions or psql I/O.
const script = readFileSync(new URL('../../supabase/activate_verified_sale.psql', import.meta.url), 'utf8');
const query = script.slice(script.indexOf('WITH receipt'), script.indexOf('\\bind'));
const email = 'lane@example.invalid';

function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`
    ATTACH ':memory:' AS auth;
    ATTACH ':memory:' AS public;
    CREATE TABLE auth.users(id TEXT PRIMARY KEY, email TEXT, email_confirmed_at TEXT,
      deleted_at TEXT, is_anonymous INTEGER, banned_until TEXT);
    CREATE TABLE public.coach_access(user_id TEXT PRIMARY KEY, plan TEXT, status TEXT,
      gumroad_sale_id TEXT UNIQUE, granted_at TEXT, updated_at TEXT);
    INSERT INTO auth.users VALUES ('A','lane@example.invalid','2026-01-01',NULL,0,NULL),
      ('B','pool@example.invalid','2026-01-01',NULL,0,NULL);
  `);
  const stmt = db.prepare(query);
  const run = (buyer = email, sale = 'sale-A') => stmt.all({'$1':buyer,'$2':sale});
  const rows = () => db.prepare('SELECT * FROM public.coach_access ORDER BY user_id').all();
  const unchanged = (...inputs) => {
    const before = rows();
    assert.equal(run(...inputs).length, 0);
    assert.deepEqual(rows(), before);
  };
  return { db, run, rows, unchanged };
}

test('binds the two prompts in receipt order and stops on SQL errors', () => {
  assert.match(script, /^\\set ON_ERROR_STOP on\n\\prompt .* buyer_email\n\\prompt .* sale_id\n/);
  assert.ok(script.endsWith('\\bind :buyer_email :sale_id\n\\g\n'));
  assert.ok(!query.includes(';'));
});

for (const existing of [false, true]) {
  test(existing ? 'upgrade free account once' : 'activate new account once', t => {
    const { db, run, rows, unchanged } = setup(t);
    if (existing) db.exec("INSERT INTO public.coach_access VALUES ('A','free','active',NULL,'old','old')");
    assert.equal(run(' LANE@example.invalid ', ' sale-A ').length, 1);
    const [row] = rows();
    assert.deepEqual([row.user_id,row.plan,row.status,row.gumroad_sale_id], ['A','pro','active','sale-A']);
    if (existing) assert.notEqual(row.granted_at,'old');
    unchanged();
    unchanged('pool@example.invalid');
    unchanged(email, 'sale-B');
  });
}

for (const [scenario, mutation] of [
  ['unconfirmed', 'email_confirmed_at=NULL'],
  ['anonymous', 'is_anonymous=1'],
  ['deleted', "deleted_at='2025-01-01'"],
  ['suspended', "banned_until='2999-01-01'"],
  ['ambiguous', "email='LANE@example.invalid'"],
]) {
  test('skip ' + scenario, t => {
    const { db, unchanged } = setup(t);
    db.exec('UPDATE auth.users SET ' + mutation);
    unchanged();
  });
}

for (const values of ["'pro','revoked',NULL", "'free','revoked',NULL",
                      "'pro','active',NULL", "'free','active','old-sale'"]) {
  test('preserve ' + values, t => {
    const { db, unchanged } = setup(t);
    db.exec("INSERT INTO public.coach_access VALUES ('A'," + values + ",'old','old')");
    unchanged();
  });
}

test('missing, unmatched or malformed input leaves accounts unchanged', t => {
  const { unchanged } = setup(t);
  unchanged(null);
  unchanged(' ');
  unchanged('missing@example.invalid');
  unchanged(email, null);
  unchanged(email, '  ');
  unchanged("' OR 1=1 --");
});
