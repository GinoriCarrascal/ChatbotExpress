require("dotenv").config();

module.exports = {
  PORT: Number(process.env.PORT || 3000),
  MESSAGE_BUFFER_MS: Number(process.env.MESSAGE_BUFFER_MS || 10000),
};
