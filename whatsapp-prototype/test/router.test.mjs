import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shouldHandleMessage } from '../lib/router.mjs';

test('two senders get separate conversationIds', () => {
  const a = shouldHandleMessage({ remoteJid: '111@s.whatsapp.net', senderId: '111', text: 'hi', allowed: [], botName: 'bot' });
  const b = shouldHandleMessage({ remoteJid: '222@s.whatsapp.net', senderId: '222', text: 'hi', allowed: [], botName: 'bot' });
  assert.equal(a.conversationId, '111@s.whatsapp.net');
  assert.equal(b.conversationId, '222@s.whatsapp.net');
  assert.notEqual(a.conversationId, b.conversationId);
});

test('unauthorized sender blocked', () => {
  const r = shouldHandleMessage({ remoteJid: '999@s.whatsapp.net', senderId: '999', text: 'hi', allowed: ['111'], botName: 'bot' });
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'not-allowed');
});

test('group ignored without mention', () => {
  const r = shouldHandleMessage({ remoteJid: 'group@g.us', senderId: '111', text: 'hello', allowed: [], botName: 'bot' });
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'group-not-mentioned');
});

test('group handled with mention', () => {
  const r = shouldHandleMessage({ remoteJid: 'group@g.us', senderId: '111', text: '@bot hi', allowed: [], botName: 'bot' });
  assert.equal(r.ok, true);
});
