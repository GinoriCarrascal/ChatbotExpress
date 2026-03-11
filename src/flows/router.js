const { getSession } = require("../stores/sessionStore");
const { startPedidoFlow, continuePedidoFlow } = require("./pedidoFlow");

async function routeIntent(intent, text, phone) {
  const session = getSession(phone);

  if (session.currentFlow === "pedido") {
    return await continuePedidoFlow(phone, text);
  }

  switch (intent) {
    case "saludo":
      return "¡Hola! Bienvenido 😊 ¿Deseas ver el menú o hacer un pedido?";

    case "consulta_menu":
      return "Claro. Puedes escribirme directamente los productos que deseas pedir, por ejemplo: 1 pizza y 2 cocas.";

    case "pedido":
      return startPedidoFlow(phone);

    case "estado_pedido":
      return "Voy a revisar el estado de tu pedido.";

    case "agente":
      return "De acuerdo. Registraré tu solicitud para derivarte con un agente humano.";

    case "cancelacion":
      return "Entiendo. Voy a considerar tu solicitud como una cancelación de pedido.";

    case "otro":
    default:
      return "No entendí del todo tu mensaje. Puedes escribirme si deseas ver el menú, hacer un pedido o consultar tu pedido.";
  }
}

module.exports = {
  routeIntent,
};
