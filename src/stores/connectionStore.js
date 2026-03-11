let status = "desconectado";

module.exports = {
  setStatus(newStatus) {
    status = newStatus;
    console.log("Estado WhatsApp:", status);
  },
  getStatus() {
    return status;
  },
};
