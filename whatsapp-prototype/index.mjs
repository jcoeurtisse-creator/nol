import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import { shouldHandleMessage } from './lib/router.mjs';

const ALLOWED = (process.env.ALLOWED_SENDERS || '').split(',').filter(Boolean);
const BOT_NAME = process.env.BOT_NAME || 'bot';

async function handleMessage({ conversationId, senderId, text }) {
  return `Echo (${conversationId}): ${text}`;
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth');
  const sock = makeWASocket({ auth: state, printQRInTerminal: true });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'close') {
      const shouldReconnect = (lastDisconnect?.error instanceof Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) start();
    } else if (connection === 'open') console.log('WhatsApp connected');
  });
  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const m of messages) {
      if (!m.message || m.key.fromMe) continue;
      const remoteJid = m.key.remoteJid;
      const senderId = (m.key.participant || remoteJid).split('@')[0];
      const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
      const decision = shouldHandleMessage({ remoteJid, senderId, text, allowed: ALLOWED, botName: BOT_NAME });
      if (!decision.ok) continue;
      const reply = await handleMessage({ conversationId: decision.conversationId, senderId, text });
      await sock.sendMessage(remoteJid, { text: reply });
    }
  });
}

start();
