// Links old pieces to the admin account and fills the new user fields.
//
//   node --env-file=.env.local scripts/backfill-ownership.mjs            dry run, reads only
//   node --env-file=.env.local scripts/backfill-ownership.mjs --apply    writes; take a backup first
//
// Options:
//   --admin <username>       the account that gets the old pieces, when there is more than one admin
//   --admin-name <name>      display name for that account when it has none (default: Bhanu)
//
// It works on the raw collections. The app's models would build indexes on
// connect and change `updatedAt`, and this must touch nothing but the fields
// named here. Running it twice changes nothing the second time.
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';

const PIECES = ['tales', 'raws', 'charms'];

// In MongoDB, null also matches a field that is not there.
const noOwner = { authorId: null };

const lower = (value) => (typeof value === 'string' ? value.trim().toLowerCase() : '');

function duplicates(values) {
  const seen = new Set();
  return [...new Set(values.filter((value) => value && (seen.has(value) || !seen.add(value))))];
}

/** The fields an account lacks. A value that is already there is never changed. */
export function missingUserFields(user) {
  const set = {};
  if (user.name === undefined) set.name = '';
  if (user.isActive === undefined) set.isActive = true;
  if (user.tokenVersion === undefined) set.tokenVersion = 0;
  if (!user.usernameKey) set.usernameKey = user.username.toLowerCase();
  if (user.email && !user.emailKey) set.emailKey = user.email.toLowerCase();
  return set;
}

export async function backfill(db, { apply = false, admin: adminUsername, adminName = 'Bhanu', log = console.log } = {}) {
  const users = await db.collection('users').find({}, { projection: { password: 0 } }).toArray();

  const admins = users.filter((user) => user.isAdmin === true);
  const matches = adminUsername ? admins.filter((user) => user.username === adminUsername) : admins;
  if (matches.length !== 1) {
    const names = admins.map((user) => user.username).join(', ') || 'none';
    throw new Error(
      adminUsername
        ? `"${adminUsername}" is not an admin. Admins: ${names}.`
        : `Expected one admin, found ${admins.length} (${names}). Choose one with --admin <username>.`
    );
  }
  const admin = matches[0];

  const sameNames = duplicates(users.map((user) => user.username.toLowerCase()));
  const sameEmails = duplicates(users.map((user) => (user.email ? user.email.toLowerCase() : '')));
  if (sameNames.length || sameEmails.length) {
    throw new Error(`Used by more than one account: ${[...sameNames, ...sameEmails].join(', ')}. Fix this first.`);
  }

  const userChanges = users
    .map((user) => {
      const set = missingUserFields(user);
      if (user === admin && !user.name) set.name = adminName;
      return { user, set };
    })
    .filter(({ set }) => Object.keys(set).length > 0);

  log(`Admin: ${admin.username}`);
  log(`Users: ${users.length}, ${userChanges.length} with missing fields`);
  for (const { user, set } of userChanges) {
    log(`  ${user.username}: ${Object.keys(set).join(', ')}`);
  }

  // A piece with the name of a member may be theirs. The admin must not get it
  // by accident, so these are only listed.
  const memberNames = new Set(
    users.filter((user) => user !== admin).flatMap((user) => [lower(user.username), lower(user.name)])
  );
  for (const name of ['', lower(admin.username), lower(admin.name), lower(adminName)]) memberNames.delete(name);

  const plan = [];
  for (const name of PIECES) {
    const collection = db.collection(name);
    const total = await collection.countDocuments({});
    const open = await collection.find(noOwner, { projection: { author: 1, title: 1 } }).toArray();
    const unsure = open.filter((piece) => memberNames.has(lower(piece.author)));
    const ids = open.filter((piece) => !unsure.includes(piece)).map((piece) => piece._id);
    plan.push({ name, collection, total, ids, unsure });

    log(`${name}: ${total} in total (recycle bin included), ${open.length} without an owner`);
    log(`  ${ids.length} go to ${admin.username}, ${unsure.length} left alone`);
    for (const piece of unsure) {
      log(`  left alone: ${piece._id} "${piece.title ?? ''}" by ${piece.author}`);
    }
  }

  const summary = {
    admin: admin.username,
    users: userChanges.length,
    pieces: Object.fromEntries(plan.map(({ name, ids }) => [name, ids.length])),
    unsure: plan.reduce((sum, { unsure }) => sum + unsure.length, 0),
  };

  if (!apply) {
    log('Dry run: nothing was changed.');
    return summary;
  }

  for (const { user, set } of userChanges) {
    await db.collection('users').updateOne({ _id: user._id }, { $set: set });
  }
  for (const { collection, ids } of plan) {
    // `noOwner` again: a piece that got its owner in the meantime keeps it.
    if (ids.length) await collection.updateMany({ _id: { $in: ids }, ...noOwner }, { $set: { authorId: admin._id } });
  }

  for (const { name, collection, total, unsure } of plan) {
    const left = await collection.countDocuments(noOwner);
    const now = await collection.countDocuments({});
    log(`${name}: ${left} without an owner (${unsure.length} expected), ${now} in total (${total} before)`);
  }
  log('Done.');
  return summary;
}

async function main() {
  const { values } = parseArgs({
    options: {
      apply: { type: 'boolean', default: false },
      admin: { type: 'string' },
      'admin-name': { type: 'string' },
    },
  });
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set.');

  await mongoose.connect(process.env.MONGODB_URI);
  try {
    await backfill(mongoose.connection.db, {
      apply: values.apply,
      admin: values.admin,
      adminName: values['admin-name'],
    });
  } finally {
    await mongoose.disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
