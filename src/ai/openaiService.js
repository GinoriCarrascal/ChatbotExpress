const OpenAI = require("openai");
require("dotenv").config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function classifyIntent(message) {
  try {
    if (!message || typeof message !== "string") {
      return "otro";
    }

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `
Eres un clasificador de intenciones para un chatbot de restaurante que atiende pedidos por WhatsApp.

Tu tarea es clasificar el mensaje del usuario en una sola intención.

Las intenciones permitidas son:
- saludo
- consulta_menu
- pedido
- estado_pedido
- agente
- cancelacion
- otro

Reglas:
- Responde únicamente con JSON válido.
- No agregues explicación.
- No agregues markdown.
- No uses \`\`\`.
- Si no estás seguro, responde "otro".

Formato exacto:
{
  "intent": "saludo"
}
          `.trim(),
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    let text = response.choices?.[0]?.message?.content || "";

    text = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(text);

    const validIntents = [
      "saludo",
      "consulta_menu",
      "pedido",
      "estado_pedido",
      "agente",
      "cancelacion",
      "otro",
    ];

    if (!parsed.intent || !validIntents.includes(parsed.intent)) {
      return "otro";
    }

    return parsed.intent;
  } catch (error) {
    console.error("Error clasificando intención:", error);
    return "otro";
  }
}

module.exports = {
  classifyIntent,
};
