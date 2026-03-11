const express = require("express");
const path = require("path");

const { PORT } = require("./src/config/env");
const qrStore = require("./src/stores/qrStore");
const connectionStore = require("./src/stores/connectionStore");
const { startWhatsApp } = require("./src/whatsapp/baileysService");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "client")));

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/status", (req, res) => {
  const { qrImage } = qrStore.getQR();
  const status = connectionStore.getStatus();

  res.json({
    status,
    qrImage,
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "client", "index.html"));
});

app.listen(PORT, async () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);

  try {
    await startWhatsApp();
  } catch (error) {
    console.error("Error iniciando WhatsApp:", error);
  }
});
