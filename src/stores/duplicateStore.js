const seenMessages = new Map();
const TTL_MS = 5 * 60 * 1000;

function cleanup() {
  const now = Date.now();
  for (const [key, timestamp] of seenMessages.entries()) {
    if (now - timestamp > TTL_MS) {
      seenMessages.delete(key);
    }
  }
}

function isDuplicate(messageId) {
  cleanup();

  if (!messageId) return false;
  if (seenMessages.has(messageId)) return true;

  seenMessages.set(messageId, Date.now());
  return false;
}

module.exports = {
  isDuplicate,
};
