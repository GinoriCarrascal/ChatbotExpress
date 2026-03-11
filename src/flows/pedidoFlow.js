const {
  getSession,
  updateSession,
  updateSessionData,
} = require("../stores/sessionStore");

const { detectProductsFromMessage } = require("../menu/menuService");

function startPedidoFlow(phone) {
  updateSession(phone, {
    currentFlow: "pedido",
    currentStep: "esperando_productos",
  });

  return "Perfecto 👍 Indícame qué productos deseas pedir y cuántos de cada uno.";
}

async function continuePedidoFlow(phone, text) {
  const session = getSession(phone);

  if (session.currentStep === "esperando_productos") {
    const detection = await detectProductsFromMessage(text);

    if (!detection.items.length) {
      return "No pude identificar productos de tu mensaje. Por favor, escríbeme el nombre del producto y la cantidad, por ejemplo: 2 cocas y 1 lasaña.";
    }

    updateSessionData(phone, {
      items: detection.items,
      totalProductos: detection.total,
      productosTexto: text,
    });

    updateSession(phone, {
      currentStep: "esperando_tipo_entrega",
    });

    const resumen = detection.items
      .map((item) => `- ${item.cantidad} ${item.nombre}`)
      .join("\n");

    return `Encontré estos productos en tu pedido:\n${resumen}\n\nSubtotal productos: S/ ${detection.total.toFixed(2)}\n\n¿Tu pedido será para delivery o para recojo?`;
  }

  if (session.currentStep === "esperando_tipo_entrega") {
    const lower = text.toLowerCase();

    if (lower.includes("delivery")) {
      updateSessionData(phone, { tipoEntrega: "delivery" });
      updateSession(phone, { currentStep: "esperando_direccion" });
      return "Perfecto. Envíame tu dirección, por favor.";
    }

    if (lower.includes("recojo") || lower.includes("recoger")) {
      updateSessionData(phone, { tipoEntrega: "recojo" });
      updateSession(phone, { currentStep: "confirmacion_final" });

      return buildShortConfirmation(phone);
    }

    return "Por favor indícame si tu pedido será para delivery o para recojo.";
  }

  if (session.currentStep === "esperando_direccion") {
    updateSessionData(phone, { direccion: text });
    updateSession(phone, { currentStep: "confirmacion_final" });

    return buildShortConfirmation(phone);
  }

  return "Tu pedido sigue en proceso. Continúa enviándome la información solicitada.";
}

function buildShortConfirmation(phone) {
  const session = getSession(phone);
  const items = session.data.items || [];
  const tipoEntrega = session.data.tipoEntrega || "";
  const direccion = session.data.direccion || "";
  const totalProductos = Number(session.data.totalProductos || 0);

  const lines = items.map((item) => `- ${item.cantidad} ${item.nombre}`);

  let message = `Confirmación de pedido:\n${lines.join("\n")}\n\nTipo de entrega: ${tipoEntrega}\n`;

  if (tipoEntrega === "delivery" && direccion) {
    message += `Dirección: ${direccion}\n`;
  }

  message += `Subtotal productos: S/ ${totalProductos.toFixed(2)}`;

  return message;
}

module.exports = {
  startPedidoFlow,
  continuePedidoFlow,
};
