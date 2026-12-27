import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createSavedSettings } from '../utils/savedSettings.ts';

const defaults = { need: null, language: 'en-IN' };

function setup(stored) {
  const phone = { stored, readFails: false, writeFails: false };
  const settings = createSavedSettings({
    defaults,
    parse: JSON.parse,
    read: async () => {
      if (phone.readFails) throw new Error('locked');
      return phone.stored;
    },
    write: async (value) => {
      if (phone.writeFails) throw new Error('full');
      phone.stored = value;
    },
  });
  return { phone, settings };
}

test('settings are opened and saved', async () => {
  const { phone, settings } = setup('{"need":"both"}');
  assert.equal(await settings.open(), null);
  assert.equal(await settings.update({ language: 'hi-IN' }), null);
  assert.deepEqual(JSON.parse(phone.stored), { need: 'both', language: 'hi-IN' });
});

test('Law 4: a failed save is reported, and the choice still applies', async () => {
  const { phone, settings } = setup(null);
  await settings.open();
  phone.writeFails = true;
  assert.equal(await settings.update({ need: 'speak' }), 'settingsNotSaved');
  assert.equal(settings.get().need, 'speak');
});

test('settings that could not be read are never overwritten by defaults', async () => {
  const { phone, settings } = setup('{"need":"both","language":"gu-IN"}');
  phone.readFails = true;
  assert.equal(await settings.open(), 'settingsNotOpened');
  assert.equal(await settings.update({ need: 'listen' }), 'settingsNotSaved');
  assert.equal(phone.stored, '{"need":"both","language":"gu-IN"}');
  phone.readFails = false;
  assert.equal(await settings.update({ need: 'speak' }), null);
  assert.deepEqual(JSON.parse(phone.stored), { need: 'speak', language: 'gu-IN' });
});

test('damaged settings are reported and can be replaced', async () => {
  const { phone, settings } = setup('{"need":');
  assert.equal(await settings.open(), 'settingsDamaged');
  assert.equal(await settings.update({ need: 'both' }), null);
  assert.deepEqual(JSON.parse(phone.stored), { need: 'both', language: 'en-IN' });
});

test('quick changes are saved in order', async () => {
  const { phone, settings } = setup(null);
  await settings.open();
  await Promise.all([settings.update({ language: 'hi-IN' }), settings.update({ language: 'gu-IN' })]);
  assert.equal(JSON.parse(phone.stored).language, 'gu-IN');
});
