import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createPhraseStore, findProblem, loadPhrases, MAX_PHRASE_LENGTH, MAX_PHRASES, phraseGroup, savePhrases, withPhrase } from '../utils/phrases.ts';

function phone(data = {}) {
  return {
    data,
    broken: false,
    async read(key) {
      if (this.broken) throw new Error('locked');
      return this.data[key] ?? null;
    },
    async write(key, value) {
      if (this.broken) throw new Error('full');
      this.data[key] = value;
    },
  };
}
const storageOf = (p) => ({ read: (k) => p.read(k), write: (k, v) => p.write(k, v) });

test('AC15: phrases come back as typed after a restart', async () => {
  const p = phone();
  assert.equal(await savePhrases(storageOf(p), 'en', ['I have an appointment at 3', 'Café "B" 👋']), true);
  assert.deepEqual(await loadPhrases(storageOf(p), 'en'), { status: 'ready', phrases: ['I have an appointment at 3', 'Café "B" 👋'] });
});

test('AC10: each language has its own list, and both kinds of English share one', async () => {
  const p = phone();
  await savePhrases(storageOf(p), 'hi', ['मेरा नाम आशा है']);
  await savePhrases(storageOf(p), 'gu', ['મારું નામ આશા છે']);
  assert.deepEqual((await loadPhrases(storageOf(p), 'hi')).phrases, ['मेरा नाम आशा है']);
  assert.deepEqual((await loadPhrases(storageOf(p), 'gu')).phrases, ['મારું નામ આશા છે']);
  assert.equal(phraseGroup('en-IN'), phraseGroup('en-US'));
});

test('AC16: a failed save is reported and the old list survives', async () => {
  const p = phone({ 'phrases.en': '["Old"]' });
  p.broken = true;
  assert.equal(await savePhrases(storageOf(p), 'en', ['Old', 'New']), false);
  p.broken = false;
  assert.deepEqual((await loadPhrases(storageOf(p), 'en')).phrases, ['Old']);
});

test('AC17: a read error is not mistaken for an empty list', async () => {
  const p = phone({ 'phrases.en': '["Old"]' });
  p.broken = true;
  assert.equal((await loadPhrases(storageOf(p), 'en')).status, 'unreadable');
  p.broken = false;
  assert.deepEqual(await loadPhrases(storageOf(p), 'en'), { status: 'ready', phrases: ['Old'] });
});

test('AC18: a damaged list keeps its valid phrases and leaves other languages alone', async () => {
  const p = phone({ 'phrases.en': '["Good", 7, null, " "]', 'phrases.hi': '["ठीक"]', 'phrases.gu': '{"half' });
  assert.deepEqual(await loadPhrases(storageOf(p), 'en'), { status: 'damaged', phrases: ['Good'] });
  assert.deepEqual(await loadPhrases(storageOf(p), 'gu'), { status: 'damaged', phrases: [] });
  assert.deepEqual(await loadPhrases(storageOf(p), 'hi'), { status: 'ready', phrases: ['ठीक'] });
  assert.equal(p.data['phrases.en'], '["Good", 7, null, " "]', 'reading must not change what is stored');
});

test('AC5 and AC6: blank, repeated, too long and too many are refused', () => {
  const builtIn = ['Yes', 'Thank you'];
  assert.equal(findProblem('   ', [], builtIn), 'blank');
  assert.equal(findProblem(' thank YOU ', [], builtIn), 'duplicate');
  assert.equal(findProblem('My name is Asha', ['my name is asha'], builtIn), 'duplicate');
  assert.equal(findProblem('x'.repeat(MAX_PHRASE_LENGTH + 1), [], builtIn), 'tooLong');
  const full = Array.from({ length: MAX_PHRASES }, (_, i) => `Phrase ${i}`);
  assert.equal(findProblem('One more', full, builtIn), 'full');
  assert.equal(findProblem('Changed', full, builtIn, 'Phrase 3'), null);
  assert.equal(findProblem('phrase 3', full, builtIn, 'Phrase 3'), null, 'changing only its letter case is allowed');
});

test('AC8: a new phrase goes last and a changed one keeps its place', () => {
  assert.deepEqual(withPhrase(['A', 'B', 'C'], ' D '), ['A', 'B', 'C', 'D']);
  assert.deepEqual(withPhrase(['A', 'B', 'C'], 'B2', 'B'), ['A', 'B2', 'C']);
});

test('the largest Gujarati list is saved and read back', async () => {
  const p = phone();
  const largest = Array.from({ length: MAX_PHRASES }, (_, i) => `${i} `.padEnd(MAX_PHRASE_LENGTH, 'ગુ'));
  await savePhrases(storageOf(p), 'gu', largest);
  assert.deepEqual((await loadPhrases(storageOf(p), 'gu')).phrases, largest);
});

/** A phone whose reads and writes finish only when told to. */
function slowPhone(data) {
  const p = phone(data);
  const waiting = [];
  const turn = () => new Promise((resolve) => waiting.push(resolve));
  return {
    p,
    storage: {
      read: async (k) => (await turn(), p.read(k)),
      write: async (k, v) => (await turn(), p.write(k, v)),
    },
    async finishAll() {
      for (let i = 0; i < 20; i++) {
        waiting.shift()?.();
        await new Promise((resolve) => setImmediate(resolve));
      }
    },
  };
}

test('removing one phrase while another is still being added keeps both changes', async () => {
  const { p, storage, finishAll } = slowPhone({ 'phrases.en': '["A","B"]' });
  let shown;
  const store = createPhraseStore(storage, (_, list) => (shown = list));
  store.load('en');
  await finishAll();
  const added = store.change('en', (now) => withPhrase(now, 'C'));
  const removed = store.change('en', (now) => now.filter((phrase) => phrase !== 'A'));
  await finishAll();
  assert.deepEqual(await Promise.all([added, removed]), [true, true]);
  assert.equal(p.data['phrases.en'], '["B","C"]');
  assert.deepEqual(shown.phrases, ['B', 'C']);
});

test('a load asked for around a change never brings back the old list', async () => {
  const { storage, finishAll } = slowPhone({ 'phrases.en': '["A"]' });
  let shown;
  const store = createPhraseStore(storage, (_, list) => (shown = list));
  store.load('en');
  const added = store.change('en', (now) => withPhrase(now, 'B'));
  store.load('en');
  await finishAll();
  assert.equal(await added, true);
  assert.deepEqual(shown.phrases, ['A', 'B']);
});

test('AC16 to AC18: the store shows only what was stored, and protects lists it cannot trust', async () => {
  const p = phone({ 'phrases.en': '["A"]', 'phrases.hi': '["ठीक", 7]' });
  const shown = {};
  const store = createPhraseStore(storageOf(p), (group, list) => (shown[group] = list));
  p.broken = true;
  await store.load('en');
  assert.equal(await store.change('en', () => []), false);
  await store.load('en');
  assert.equal(shown.en.retried, true, 'a retry that fails must look different');
  p.broken = false;
  await store.load('en');
  assert.deepEqual(shown.en, { status: 'ready', phrases: ['A'] });
  p.broken = true;
  assert.equal(await store.change('en', () => ['B']), false);
  assert.deepEqual(shown.en.phrases, ['A']);
  p.broken = false;

  await store.load('hi');
  assert.equal(await store.change('hi', () => []), false);
  assert.equal(p.data['phrases.hi'], '["ठीक", 7]');
  assert.equal(await store.change('hi', (now) => now, true), true);
  assert.equal(p.data['phrases.hi'], '["ठीक"]');
});
