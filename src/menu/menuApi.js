const { getJson } = require("../services/http-client");

const MENU_API_URL = process.env.MENU_API_URL;

async function fetchMenuProducts() {
  if (!MENU_API_URL) {
    throw new Error("Falta MENU_API_URL en .env");
  }

  const data = await getJson(MENU_API_URL);

  // Ajusta esto según cómo responde tu API real
  // Aquí asumo que devuelve un array de productos
  return data.map((item) => ({
    id: item.id,
    nombre: item.nombre,
    precio: Number(item.precio || 0),
    tipoProducto: item.tipoProducto || item.tipo || "",
    aliases: buildAliases(item),
    activo: item.activo !== false,
  }));
}

function buildAliases(item) {
  const aliases = new Set();

  if (item.nombre) aliases.add(item.nombre);
  if (Array.isArray(item.aliases)) {
    item.aliases.forEach((a) => aliases.add(a));
  }

  // extras útiles automáticos
  if (item.nombre) {
    aliases.add(item.nombre.toLowerCase());
    aliases.add(item.nombre.replace(/ñ/gi, "n"));
  }

  return Array.from(aliases);
}

module.exports = {
  fetchMenuProducts,
};
