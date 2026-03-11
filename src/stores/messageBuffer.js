const { MESSAGE_BUFFER_MS } = require("../config/env");

const buffers = new Map();

function pushMessage(phone, text, onFlush) {
  if (!buffers.has(phone)) {
    buffers.set(phone, {
      messages: [],
      timer: null,
    });
  }

  const userBuffer = buffers.get(phone);
  userBuffer.messages.push(text);

  if (userBuffer.timer) {
    clearTimeout(userBuffer.timer);
  }

  userBuffer.timer = setTimeout(() => {
    const combined = userBuffer.messages.join(" ").replace(/\s+/g, " ").trim();

    buffers.delete(phone);

    if (combined) {
      onFlush(combined);
    }
  }, MESSAGE_BUFFER_MS);
}

module.exports = {
  pushMessage,
};
