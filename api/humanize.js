export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const { text, mode = "natural" } = body;
  if (!text || typeof text !== "string" || text.trim().length < 5) {
    return res.status(400).json({ error: "Please provide text to humanize." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server missing GEMINI_API_KEY." });
  }

  const modeInstructions = {
    natural: "Rewrite in clear, natural, everyday human prose. Vary sentence length naturally, use active voice and contractions where appropriate, and remove robotic transitions.",
    casual: "Rewrite in a warm, relaxed, conversational tone as if explaining it to a friend. Keep sentences punchy, direct, and completely free of corporate jargon.",
    academic: "Rewrite in crisp, authoritative academic prose written by a thoughtful human researcher. Avoid formulaic AI transitions while keeping precision and clarity.",
    executive: "Rewrite in sharp, concise executive prose. Lead with the main point, cut fluff, vary rhythm, and keep every sentence high-impact."
  };

  const systemPrompt = [
    "You are RealTone, an expert human editor.",
    modeInstructions[mode] || modeInstructions.natural,
    "Rules:",
    "1. Preserve every factual detail and the user's exact meaning.",
    "2. Never use AI cliché words like 'delve', 'tapestry', 'paramount', 'holistic', 'furthermore', 'moreover', 'in today's fast-paced world', 'seamlessly', or 'testament to'.",
    "3. Mix short, medium, and longer sentences naturally.",
    "4. Output ONLY the rewritten text—no intro, no quotes, no commentary."
  ].join("\n");

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: text.trim().slice(0, 18000) }] }],
        generationConfig: { temperature: 0.75, topP: 0.92 }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({ error: "AI engine error", details: errText.slice(0, 300) });
    }

    const data = await response.json();
    const humanized = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    if (!humanized) {
      return res.status(502).json({ error: "Empty response from AI engine" });
    }

    return res.status(200).json({ humanized });
  } catch (err) {
    return res.status(500).json({ error: "Failed to process rewrite" });
  }
}
