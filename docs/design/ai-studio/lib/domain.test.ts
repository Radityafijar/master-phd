import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRecordDiff,
  evaluateIeltsReadiness,
  filterPrograms,
  sanitizeExternalUrl,
  toCsv,
} from './domain';
import { INITIAL_WORKSPACE_STATE } from './seed-data';

test('filterPrograms hides DEPRIORITIZED_EARLY_2027 by default and reveals when enabled', () => {
  const defaultList = filterPrograms(INITIAL_WORKSPACE_STATE.programs, {});
  assert.equal(
    defaultList.some((p) => p.windowTag === 'DEPRIORITIZED_EARLY_2027'),
    false,
    'Deprioritized items must be hidden by default',
  );

  const fullList = filterPrograms(INITIAL_WORKSPACE_STATE.programs, { showDeprioritized: true });
  assert.equal(
    fullList.some((p) => p.windowTag === 'DEPRIORITIZED_EARLY_2027'),
    true,
    'Deprioritized items must appear when explicitly enabled',
  );

  const kaustOnly = filterPrograms(INITIAL_WORKSPACE_STATE.programs, {
    country: 'Arab Saudi',
    tier: 'Reach',
  });
  assert.equal(kaustOnly.length, 2);
});

test('evaluateIeltsReadiness requires overall >= 7.0 AND every band >= 6.5', () => {
  const seedResult = evaluateIeltsReadiness(INITIAL_WORKSPACE_STATE.mockTests);
  assert.equal(seedResult.latestOverall, 7.0);
  assert.equal(seedResult.meetsOverall, true);
  assert.equal(seedResult.meetsAllBands, false);
  assert.deepEqual(seedResult.weakBands, ['Writing']);
  assert.equal(seedResult.isReady, false);

  const readyResult = evaluateIeltsReadiness([
    ...INITIAL_WORKSPACE_STATE.mockTests,
    {
      id: 'mt-ielts-4',
      moduleId: 'prep-ielts',
      date: '2027-01-15',
      label: 'Tryout #4',
      overall: 7.5,
      sections: { Listening: 8.0, Reading: 8.0, Writing: 7.0, Speaking: 7.0 },
      notes: 'Siap tes resmi',
    },
  ]);
  assert.equal(readyResult.isReady, true);
  assert.deepEqual(readyResult.weakBands, []);
});

test('computeRecordDiff flags changed fields accurately', () => {
  const diff = computeRecordDiff(
    { deadline: '2028-01-03', tier: 'Reach' },
    { deadline: '2028-01-04', tier: 'Reach', notes: 'Updated' },
  );
  const deadlineRow = diff.find((r) => r.field === 'deadline');
  const tierRow = diff.find((r) => r.field === 'tier');
  const notesRow = diff.find((r) => r.field === 'notes');
  assert.equal(deadlineRow?.changed, true);
  assert.equal(tierRow?.changed, false);
  assert.equal(notesRow?.beforeValue, '—');
  assert.equal(notesRow?.afterValue, 'Updated');
});

test('sanitizeExternalUrl blocks javascript: and data: protocols', () => {
  assert.equal(sanitizeExternalUrl('https://admissions.kaust.edu.sa/'), 'https://admissions.kaust.edu.sa/');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>'), null);
});

test('toCsv escapes quotes and commas cleanly', () => {
  const csv = toCsv([{ name: 'KAUST, Thuwal', note: 'Target "Utama"' }]);
  assert.equal(csv, 'name,note\n"KAUST, Thuwal","Target ""Utama"""');
});
