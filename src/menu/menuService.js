const { fetchMenuProducts } = require("./menuApi");
const { matchProducts } = require("./productMatcher");

async function detectProductsFromMessage(message) {
  const products = await fetchMenuProducts();
  const items = matchProducts(message, products);

  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  return {
    items,
    total,
  };
}

module.exports = {
  detectProductsFromMessage,
};
