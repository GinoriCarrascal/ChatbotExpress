const pino = require("pino");
const QRCode = require("qrcode");
const { Boom } = require("@hapi/boom");

const qrStore = require("../stores/qrStore");
const connectionStore = require("../stores/connectionStore");
const { isDuplicate } = require("../stores/duplicateStore");
const { pushMessage } = require("../stores/messageBuffer");
const { appendHistory } = require("../stores/sessionStore");
const { classifyIntent } = require("../ai/openaiService");
const { routeIntent } = require("../flows/router");

let sock = null;

async function startWhatsApp() {
  const baileys = await import("@whiskeysockets/baileys");

  const makeWASocket = baileys.default;
  const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } =
    baileys;

  const { state, saveCreds } = await useMultiFileAuthState("auth_info");
  const { version } = await fetchLatestBaileysVersion();

  connectionStore.setStatus("reconectando");

  sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: true,
    logger: pino({ level: "silent" }),
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      const qrImage = await QRCode.toDataURL(qr);
      qrStore.setQR(qr, qrImage);
      connectionStore.setStatus("esperando QR");
    }

    if (connection === "open") {
      qrStore.clearQR();
      connectionStore.setStatus("conectado");
      console.log("WhatsApp conectado correctamente");
    }

    if (connection === "close") {
      qrStore.clearQR();

      const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

      connectionStore.setStatus("desconectado");
      console.log("Conexión cerrada. Código:", statusCode);

      if (shouldReconnect) {
        console.log("Intentando reconectar...");
        setTimeout(() => {
          startWhatsApp().catch((err) => {
            console.error("Error al reconectar:", err);
          });
        }, 3000);
      } else {
        console.log("Sesión cerrada. Debes volver a escanear QR.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      try {
        if (!msg.message) continue;
        if (msg.key.fromMe) continue;

        const messageId = msg.key.id;
        if (isDuplicate(messageId)) {
          console.log("Mensaje duplicado ignorado:", messageId);
          continue;
        }

        const phone = msg.key.remoteJid;
        const text =
          msg.message?.conversation ||
          msg.message?.extendedTextMessage?.text ||
          "";

        if (!text.trim()) continue;

        console.log("Mensaje recibido:", phone, text);

        pushMessage(phone, text, async (combinedText) => {
          try {
            console.log("Mensaje consolidado:", phone, combinedText);

            appendHistory(phone, {
              role: "user",
              content: combinedText,
              at: new Date().toISOString(),
            });

            const intent = await classifyIntent(combinedText);

            console.log("Intent detectado:", intent);

            const reply = await routeIntent(intent, combinedText, phone);

            appendHistory(phone, {
              role: "assistant",
              content: reply,
              at: new Date().toISOString(),
            });

            await sock.sendMessage(phone, { text: reply });
          } catch (err) {
            console.error("Error al procesar buffer:", err);
          }
        });
      } catch (err) {
        console.error("Error procesando mensaje entrante:", err);
      }
    }
  });
}

function getSocket() {
  return sock;
}

module.exports = {
  startWhatsApp,
  getSocket,
};
