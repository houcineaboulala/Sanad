module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  try {
    const { messages } = req.body || {};
    if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: "bad" });
    const contents = messages.slice(-20).map(m => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: String(m.content).slice(0, 4000) }]
    }));
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents })
    });
    const d = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: (d.error && d.error.message) || "error" });
    const text = ((d.candidates || [])[0]?.content?.parts || []).map(p => p.text || "").join("");
    return res.status(200).json({ text });
  } catch (e) { return res.status(500).json({ error: "server" }); }
};
