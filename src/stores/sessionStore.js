const sessions = new Map();

function getSession(phone) {
  if (!sessions.has(phone)) {
    sessions.set(phone, {
      phone,
      shortHistory: [],
      lastMessageAt: null,
    });
  }
  return sessions.get(phone);
}

function appendHistory(phone, item) {
  const session = getSession(phone);
  session.shortHistory.push(item);

  if (session.shortHistory.length > 10) {
    session.shortHistory = session.shortHistory.slice(-10);
  }

  session.lastMessageAt = new Date().toISOString();
}

module.exports = {
  getSession,
  appendHistory,
};
