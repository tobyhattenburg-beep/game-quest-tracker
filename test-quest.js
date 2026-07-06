// Run with: node test-quest.js
const M = require('./quest-model.js');

let passed = 0, failed = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) passed++;
  else { failed++; console.error(`FAIL ${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); }
}

const Q = [
  { id: 'q1', title: 'Prologue', prereqs: [] },
  { id: 'q2', title: 'The Citadel', prereqs: ['q1'] },
  { id: 'q3', title: 'Endgame', prereqs: ['q2'] },
  { id: 'q4', title: 'Side hunt', prereqs: ['q1'] }
];

check('statuses fresh', M.statuses(Q, []), { q1: 'available', q2: 'locked', q3: 'locked', q4: 'locked' });
check('statuses after q1', M.statuses(Q, ['q1']), { q1: 'done', q2: 'available', q3: 'locked', q4: 'available' });
check('statuses chain', M.statuses(Q, ['q1', 'q2']), { q1: 'done', q2: 'done', q3: 'available', q4: 'available' });
check('statuses empty quests', M.statuses([], ['x']), {});

check('progress 0', M.progress(Q, []), 0);
check('progress 50', M.progress(Q, ['q1', 'q2']), 50);
check('progress ignores unknown ids', M.progress(Q, ['q1', 'zz']), 25);
check('progress empty list', M.progress([], []), 0);

check('toggle on', M.toggle(['q1'], 'q2'), ['q1', 'q2']);
check('toggle off', M.toggle(['q1', 'q2'], 'q1'), ['q2']);
check('toggle immutable', (() => { const c = ['q1']; M.toggle(c, 'q2'); return c; })(), ['q1']);

check('validate ok', M.validate(Q), []);
check('validate dup', M.validate([{ id: 'a', title: 'x' }, { id: 'a', title: 'y' }]), ['duplicate:a']);
check('validate unknown prereq', M.validate([{ id: 'a', title: 'x', prereqs: ['zz'] }]), ['unknown-prereq:zz']);
check('validate self prereq', M.validate([{ id: 'a', title: 'x', prereqs: ['a'] }]), ['self-prereq:a']);
check('validate missing title', M.validate([{ id: 'a', title: ' ' }]), ['missing-title:a']);

const j = M.exportJson('My run', Q, ['q1']);
const imp = M.importJson(j);
check('roundtrip name', imp.name, 'My run');
check('roundtrip quests', imp.quests.length, 4);
check('roundtrip completed', imp.completed, ['q1']);
check('import junk', M.importJson('nope'), null);
check('import invalid graph', M.importJson(JSON.stringify({ v: 1, quests: [{ id: 'a', title: 'x', prereqs: ['gone'] }] })), null);

console.log(`game-quest-tracker: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
