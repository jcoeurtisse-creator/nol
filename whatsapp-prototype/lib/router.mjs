export function isGroupJid(jid) {
  return jid.endsWith('@g.us');
}

export function makeConversationId(remoteJid) {
  return remoteJid;
}

export function isAllowed(senderId, allowed) {
  if (!allowed || allowed.length === 0) return true;
  return allowed.includes(senderId);
}

export function isMentioned(text, botName) {
  return new RegExp(`@${botName}\\b`, 'i').test(text);
}

export function shouldHandleMessage({ remoteJid, senderId, text, allowed, botName }) {
  if (!isAllowed(senderId, allowed)) return { ok: false, reason: 'not-allowed' };
  if (isGroupJid(remoteJid)) {
    if (!isMentioned(text, botName)) return { ok: false, reason: 'group-not-mentioned' };
  }
  return { ok: true, conversationId: makeConversationId(remoteJid) };
}
