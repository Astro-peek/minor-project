import Scheme from "../models/Scheme.js";

const KEYWORD_ALIASES = [
  { terms: ["kisan", "farmer", "किसान", "खेती", "fasal", "crop", "soil"], category: "Agriculture" },
  { terms: ["health", "ayushman", "hospital", "इलाज", "बीमा", "आयुष्मान", "delivery", "pregnant"], category: "Health" },
  { terms: ["women", "girl", "mahila", "महिला", "बेटी", "lpg", "ujjwala", "sukanya"], category: "Women" },
  { terms: ["house", "awas", "home", "आवास", "मकान", "housing"], category: "Housing" },
  { terms: ["student", "scholarship", "study", "छात्र", "शिक्षा", "loan", "vidya"], category: "Education" },
  { terms: ["job", "employment", "rozgar", "रोजगार", "skill", "kaushal", "mgnrega", "vendor"], category: "Employment" },
  { terms: ["business", "mudra", "startup", "msme", "व्यापार", "ऋण", "उद्यम"], category: "Business" },
];

function scoreScheme(query, scheme, userProfile) {
  const q = query.toLowerCase();
  let score = 0;

  const hay = `${scheme.name} ${scheme.nameHi} ${scheme.category} ${scheme.description} ${scheme.ministry}`.toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length > 1);
  for (const token of tokens) {
    if (hay.includes(token)) score += 3;
  }

  for (const alias of KEYWORD_ALIASES) {
    if (alias.terms.some((t) => q.includes(t)) && scheme.category === alias.category) {
      score += 5;
    }
  }

  if (userProfile) {
    const el = scheme.eligibility;
    if (
      (userProfile.income ?? 0) <= el.maxIncome &&
      el.occupations.includes(userProfile.occupation || "farmer") &&
      el.genders.includes(userProfile.gender || "male")
    ) {
      score += 2;
    }
  }

  return score;
}

export async function chatAssistant(req, res) {
  try {
    const { message = "", history = [] } = req.body;
    const query = String(message).trim();
    if (!query) {
      return res.status(400).json({ success: false, message: "Message cannot be empty." });
    }

    const allSchemes = await Scheme.find({}).sort({ schemeNumber: 1 });
    const profile = req.user?.profile || null;

    // Score & pick top 3 matching schemes from MongoDB
    const ranked = allSchemes
      .map((s) => ({ scheme: s, score: scoreScheme(query, s, profile) }))
      .sort((a, b) => b.score - a.score || b.scheme.benefitNum - a.scheme.benefitNum);

    const recommended = (ranked[0]?.score > 0 ? ranked.filter((r) => r.score > 0) : ranked)
      .slice(0, 3)
      .map((r) => r.scheme);

    // Optional Gemini enhancement if key is configured on server
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey) {
      try {
        const context = allSchemes
          .map((s) => `${s.schemeNumber}. ${s.name} (${s.nameHi}) | ${s.category} | ${s.benefit}`)
          .join("\n");
        const prompt = `You are JanSeva CivicShield Advisor. Reply concisely in BOTH Hindi (first) and English (second) using these 35 official schemes:\n${context}\nUser profile: ${JSON.stringify(profile || {})}`;
        const contents = [
          ...history.slice(-4).map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.text }],
          })),
          { role: "user", parts: [{ text: query }] },
        ];

        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: prompt }] },
              contents,
              generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
            }),
          }
        );

        if (resp.ok) {
          const data = await resp.json();
          const replyText = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n")?.trim();
          if (replyText) {
            return res.json({ success: true, source: "gemini", reply: replyText, recommendedSchemes: recommended });
          }
        }
      } catch {
        // Fall through cleanly to local MongoDB scheme matcher
      }
    }

    const hiList = recommended
      .map((s, i) => `${i + 1}. ${s.nameHi} — ${s.benefit} (दस्तावेज़: ${s.requiredDocs.slice(0, 2).join(", ")})`)
      .join("\n");
    const enList = recommended
      .map((s, i) => `${i + 1}. ${s.name} — ${s.benefit} (Docs: ${s.requiredDocs.slice(0, 2).join(", ")})`)
      .join("\n");

    const reply = `हिंदी मार्गदर्शन:\nआपके प्रश्न के आधार पर ये प्रमुख योजनाएं उपयुक्त हैं:\n${hiList}\n\nEnglish Guidance:\nBased on your query, these verified schemes match best:\n${enList}\n\nSelect any scheme card below to inspect documents or submit an application.`;

    return res.json({
      success: true,
      source: "ledger-engine",
      reply,
      recommendedSchemes: recommended,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
