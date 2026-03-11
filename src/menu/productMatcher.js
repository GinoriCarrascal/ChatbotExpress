const { normalizeText } = require("../utils/text");
const { detectQuantityNearAlias } = require("./quantityParser");

function matchProducts(message, products) {
  const normalizedMessage = normalizeText(message);
  const matches = [];

  for (const product of products) {
    if (!product.activo) continue;

    const aliases =
      product.aliases && product.aliases.length > 0
        ? product.aliases
        : [product.nombre];

    let bestAlias = null;

    for (const alias of aliases) {
      const normalizedAlias = normalizeText(alias);

      if (!normalizedAlias) continue;

      if (containsWholePhrase(normalizedMessage, normalizedAlias)) {
        bestAlias = normalizedAlias;
        break;
      }

      // coincidencia parcial útil
      if (
        normalizedAlias.length >= 4 &&
        normalizedMessage.includes(normalizedAlias)
      ) {
        bestAlias = normalizedAlias;
        break;
      }
    }

    if (bestAlias) {
      const cantidad = detectQuantityNearAlias(normalizedMessage, bestAlias);

      matches.push({
        productoId: product.id,
        nombre: product.nombre,
        tipoProducto: product.tipoProducto,
        precio: product.precio,
        cantidad,
        subtotal: cantidad * product.precio,
      });
    }
  }

  return mergeDuplicateMatches(matches);
}

function containsWholePhrase(text, phrase) {
  return ` ${text} `.includes(` ${phrase} `);
}

function mergeDuplicateMatches(items) {
  const map = new Map();

  for (const item of items) {
    const key = String(item.productoId);

    if (!map.has(key)) {
      map.set(key, { ...item });
    } else {
      const current = map.get(key);
      current.cantidad += item.cantidad;
      current.subtotal = current.cantidad * current.precio;
    }
  }

  return Array.from(map.values());
}

module.exports = {
  matchProducts,
};
