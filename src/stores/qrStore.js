let qrText = null;
let qrImage = null;

module.exports = {
  setQR(text, image) {
    qrText = text;
    qrImage = image;
  },
  clearQR() {
    qrText = null;
    qrImage = null;
  },
  getQR() {
    return {
      qrText,
      qrImage,
    };
  },
};
