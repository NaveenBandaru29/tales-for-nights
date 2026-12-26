// Sample data for the product film, in the TEST database only.
//   node --env-file=../.env.local sample-data/seed.mjs            adds the data once
//   node --env-file=../.env.local sample-data/seed.mjs --takes    removes what the demo accounts made while filming
//   node --env-file=../.env.local sample-data/seed.mjs --remove   removes everything this script added
// It only adds. `manifest.json` lists every id, and the removals touch only those
// and what the demo accounts made. The sign-in details go to `.env.demo` (git ignores it).
import { randomBytes, scryptSync } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { people, tales, raws, charms, comments, submissions } from './content.mjs';

const mongoose = createRequire(new URL('../../package.json', import.meta.url))('mongoose');
const TEST_DATABASE = 'bhanu';
const manifestFile = new URL('./manifest.json', import.meta.url);
const secretsFile = new URL('./.env.demo', import.meta.url);
const id = () => new mongoose.Types.ObjectId();
const oid = (text) => new mongoose.Types.ObjectId(text);
const ago = (hours) => new Date(Date.now() - hours * 3600e3);
const paragraph = (html) => `<p style="text-align: left">${html}</p>`;
const format = (text) => paragraph(text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>'));
const hash = (password) => {
  const salt = randomBytes(16).toString('hex');
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`;
};

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
if (db.databaseName !== TEST_DATABASE) throw new Error(`Stopped: "${db.databaseName}" is not the test database.`);
const names = ['users', 'tales', 'raws', 'charms', 'comments', 'likes', 'submissions'];

async function add() {
  if (existsSync(manifestFile)) throw new Error('The sample data is already there. Use --remove first.');
  const docs = Object.fromEntries(names.map((name) => [name, []]));
  const users = {}, secrets = [];
  for (const person of people) {
    const password = randomBytes(9).toString('base64url');
    const _id = (users[person.key] = id());
    const email = `${person.username}@example.com`;
    docs.users.push({
      _id, username: person.username, usernameKey: person.username, password: hash(password), isAdmin: Boolean(person.isAdmin), name: person.name,
      email, emailKey: email, phone: '', dateOfBirth: null, isActive: person.isActive ?? true, tokenVersion: 0, responsesSeenAt: person.key === 'leela' ? ago(16) : null,
      createdAt: ago(person.joined * 24), updatedAt: ago(person.joined * 24), __v: 0,
    });
    if (['meera', 'leela', 'isha'].includes(person.key)) secrets.push(`${person.key.toUpperCase()}_USER=${person.username}`, `${person.key.toUpperCase()}_PASSWORD=${password}`);
  }
  const nameOf = (key) => people.find((person) => person.key === key).name;
  const likers = people.filter((person) => person.isActive ?? true);
  // Leela and Isha like nothing yet, so the film can show it.
  const like = (kind, pieceId, count, by, since) => {
    const members = likers.filter((person) => person.key !== by && !['leela', 'isha'].includes(person.key)).slice(0, count);
    for (let n = 0; n < count; n++) {
      const liker = members[n] ? `u:${users[members[n].key]}` : `g:${randomBytes(32).toString('hex')}`;
      docs.likes.push({ _id: `${kind}:${pieceId}:${liker}`, kind, pieceId, liker, createdAt: ago(Math.random() * since), __v: 0 });
    }
  };
  const base = (piece) => ({
    author: nameOf(piece.by), authorId: users[piece.by], submissionId: null, status: piece.draftFor ? 'draft' : 'published',
    publishAt: piece.draftFor ? ago(-piece.draftFor * 24) : null, deletedAt: piece.deletedAgo ? ago(piece.deletedAgo * 24) : null,
    ...(piece.deletedAgo && { deletedByAdmin: false }), createdAt: ago(piece.age * 24), updatedAt: ago(piece.age * 24), __v: 0,
  });
  const taleIds = {};
  for (const tale of tales) {
    const _id = (taleIds[tale.key] = id());
    docs.tales.push({ _id, title: tale.title, description: tale.description, content: tale.text.map(format).join(paragraph('')), tags: tale.tags, ...base(tale) });
    like('tale', _id, tale.likes, tale.by, tale.age * 24);
  }
  for (const [kind, name, list] of [['raw', 'raws', raws], ['charm', 'charms', charms]]) {
    for (const piece of list) {
      const _id = id();
      docs[name].push({ _id, content: paragraph(piece.html), pinned: false, tags: piece.tags ?? [], ...base(piece) });
      like(kind, _id, piece.likes, piece.by, piece.age * 24);
    }
  }
  for (const comment of comments) {
    const _id = id(), pieceId = taleIds[comment.on];
    const row = (entry, extra) => ({ kind: 'tale', pieceId, authorId: users[entry.by], text: entry.text, parentId: null, replyToId: null, pinnedAt: null, deletedAt: null, createdAt: ago(entry.hours), __v: 0, ...extra });
    docs.comments.push(row(comment, { _id, pinnedAt: comment.pin ? ago(24) : null }));
    for (const reply of comment.replies) docs.comments.push(row(reply, { _id: id(), parentId: _id }));
  }
  for (const entry of submissions) {
    docs.submissions.push({
      _id: id(), kind: entry.kind, authorName: entry.name, authorEmail: entry.email, ...(entry.title && { title: entry.title }), ...(entry.description && { description: entry.description }),
      content: entry.html.map(paragraph).join(paragraph('')), tags: entry.tags, rightsAccepted: true, status: entry.status ?? 'pending', reviewNote: entry.note ?? null,
      reviewedAt: entry.status ? ago(entry.hours - 6) : null, publishedId: null, createdAt: ago(entry.hours), updatedAt: ago(entry.hours), __v: 0,
    });
  }
  // The list first, so a stop half way still leaves something to remove by.
  writeFileSync(manifestFile, JSON.stringify(Object.fromEntries(names.map((name) => [name, docs[name].map((doc) => String(doc._id))])), null, 1));
  writeFileSync(secretsFile, secrets.join('\n') + '\n', { mode: 0o600 });
  for (const name of names) if (docs[name].length) await db.collection(name).insertMany(docs[name]);
  console.log('Added', Object.fromEntries(names.map((name) => [name, docs[name].length])));
}

async function remove(everything) {
  const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
  const own = manifest.users.map(oid);
  const spare = Object.fromEntries(names.map((name) => [name, manifest[name].map((text) => (name === 'likes' ? text : oid(text)))]));
  const keep = (name) => ({ _id: { $nin: spare[name] } });
  const report = {};
  const drop = async (name, filter) => { report[name] = (report[name] ?? 0) + (await db.collection(name).deleteMany(filter)).deletedCount; };
  for (const name of ['tales', 'raws', 'charms', 'comments']) await drop(name, { authorId: { $in: own }, ...keep(name) });
  await drop('likes', { liker: { $in: manifest.users.map((user) => `u:${user}`) }, ...keep('likes') });
  const pieces = ['tales', 'raws', 'charms'].flatMap((name) => spare[name]);
  await drop('likes', { pieceId: { $in: pieces }, ...keep('likes') });
  await drop('submissions', { authorEmail: /@example\.com$/, ...keep('submissions') });
  await drop('users', { email: 'ritika.s@example.com' }); // signs up in the film
  // The film moves the pin and takes one account away; both go back to the start.
  const pinned = manifest.comments.map(oid);
  const first = await db.collection('comments').findOne({ _id: { $in: pinned }, text: comments.find((entry) => entry.pin).text });
  if (first) {
    await db.collection('comments').updateMany({ pieceId: first.pieceId, _id: { $ne: first._id } }, { $set: { pinnedAt: null } });
    if (!first.pinnedAt) await db.collection('comments').updateOne({ _id: first._id }, { $set: { pinnedAt: ago(24) } });
  }
  const binned = tales.filter((tale) => tale.deletedAgo).map((tale) => tale.title);
  await db.collection('tales').updateMany({ _id: { $in: spare.tales }, title: { $nin: binned } }, { $set: { deletedAt: null }, $unset: { deletedByAdmin: '' } });
  if (everything) {
    for (const name of names) await drop(name, { _id: { $in: spare[name] } });
    rmSync(manifestFile); rmSync(secretsFile, { force: true });
  }
  console.log('Removed', report);
}

try {
  if (process.argv.includes('--remove')) await remove(true);
  else if (process.argv.includes('--takes')) await remove(false);
  else await add();
} finally {
  await mongoose.disconnect();
}
