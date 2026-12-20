// Validates every topic JSON against the schema, and checks the schedule index.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'content');
const schema = JSON.parse(readFileSync(join(root, 'schema', 'topic.schema.json'), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

const students = JSON.parse(readFileSync(join(root, 'students.json'), 'utf8')).students.map((s) => s.id);
const index = JSON.parse(readFileSync(join(root, 'topics', 'index.json'), 'utf8'));
const files = readdirSync(join(root, 'topics')).filter((f) => f.endsWith('.json') && f !== 'index.json');

let failed = 0;
const fail = (file, msg) => { failed++; console.error(`✗ ${file}: ${msg}`); };
const ids = new Set();

for (const file of files) {
  const topic = JSON.parse(readFileSync(join(root, 'topics', file), 'utf8'));
  if (!validate(topic)) {
    for (const e of validate.errors) fail(file, `${e.instancePath || '/'} ${e.message}`);
    continue;
  }
  if (ids.has(topic.id)) fail(file, `duplicate id ${topic.id}`);
  ids.add(topic.id);
  const known = (who) => who === 'teacher' || students.includes(who);
  topic.sayHello.turns.forEach((t, i) => {
    if (!known(t.speaker)) fail(file, `sayHello.turns[${i}] unknown speaker "${t.speaker}"`);
    if (t.speaker === 'teacher' && !(t.choices?.length >= 2)) fail(file, `sayHello.turns[${i}] teacher turn needs 2-3 choices`);
    if (t.speaker !== 'teacher' && !t.line) fail(file, `sayHello.turns[${i}] student turn needs a line`);
    if (t.choices && !t.choices.some((c) => c.kind)) fail(file, `sayHello.turns[${i}] needs at least one kind choice`);
  });
  if (!known(topic.soundShop.mistake.student)) fail(file, 'soundShop.mistake.student unknown');
  if (!topic.soundShop.mistake.replies.some((r) => r.kind)) fail(file, 'soundShop.mistake needs a kind reply');
  if (topic.soundShop.audio && !existsSync(join(root, '..', 'public', 'sounds', topic.soundShop.audio))) fail(file, `soundShop.audio: public/sounds/${topic.soundShop.audio} not found`);
  const f = topic.spelling?.friend;
  if (f && !students.includes(f.student)) fail(file, 'spelling.friend.student unknown');
  if (f && f.wrote === f.word) fail(file, 'spelling.friend.wrote should differ from the word');
  topic.homework.studentWork.forEach((w, i) => {
    if (!students.includes(w.student)) fail(file, `homework.studentWork[${i}] unknown student`);
  });
  if (!index.topics.some((t) => t.file === file)) fail(file, 'not listed in topics/index.json');
  else if (index.topics.find((t) => t.file === file).weekOf !== topic.weekOf) fail(file, 'weekOf differs from index.json');
}
for (const entry of index.topics) {
  if (!files.includes(entry.file)) fail('index.json', `missing file ${entry.file}`);
  if (new Date(entry.weekOf + 'T00:00:00').getDay() !== 1) fail('index.json', `${entry.weekOf} is not a Monday`);
}

if (failed) { console.error(`\n${failed} problem(s) found.`); process.exit(1); }
console.log(`✓ ${files.length} topic file(s) valid.`);
