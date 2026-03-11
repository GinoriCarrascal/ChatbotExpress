const NUMBER_WORDS = {
  un: 1,
  una: 1,
  uno: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
  diez: 10,
};

function detectQuantityNearAlias(text, alias) {
  const safeAlias = escapeRegExp(alias);
  const patterns = [
    new RegExp(`\\b(\\d+)\\s+${safeAlias}\\b`, "i"),
    new RegExp(
      `\\b(un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\\s+${safeAlias}\\b`,
      "i",
    ),
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const raw = match[1].toLowerCase();
      return Number(raw) || NUMBER_WORDS[raw] || 1;
    }
  }

  return 1;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  detectQuantityNearAlias,
};
