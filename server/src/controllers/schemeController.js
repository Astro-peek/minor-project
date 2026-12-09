import Scheme from "../models/Scheme.js";

export async function listSchemes(req, res) {
  try {
    const { category, q } = req.query;
    const filter = {};
    if (category && category !== "All") {
      filter.category = category;
    }
    if (q?.trim()) {
      const regex = new RegExp(q.trim(), "i");
      filter.$or = [
        { name: regex },
        { nameHi: regex },
        { description: regex },
        { ministry: regex },
        { category: regex },
      ];
    }

    const schemes = await Scheme.find(filter).sort({ schemeNumber: 1 });
    return res.json({ success: true, count: schemes.length, schemes });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function getScheme(req, res) {
  try {
    const { id } = req.params;
    const scheme = isNaN(Number(id))
      ? await Scheme.findById(id)
      : await Scheme.findOne({ schemeNumber: Number(id) });

    if (!scheme) {
      return res.status(404).json({ success: false, message: "Scheme not found." });
    }
    return res.json({ success: true, scheme });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function matchSchemes(req, res) {
  try {
    const {
      income = 250000,
      category = "general",
      occupation = "farmer",
      gender = "male",
      state = "Madhya Pradesh",
    } = req.body;

    const numericIncome = Number(income) || 0;
    const normCategory = String(category).toLowerCase();
    const normOccupation = String(occupation).toLowerCase();
    const normGender = String(gender).toLowerCase();
    const normState = String(state).toLowerCase().trim();

    const allSchemes = await Scheme.find({}).sort({ schemeNumber: 1 });

    const matches = allSchemes
      .filter((scheme) => {
        const el = scheme.eligibility;
        if (numericIncome > el.maxIncome) return false;
        if (!el.categories.includes(normCategory)) return false;
        if (!el.occupations.includes(normOccupation)) return false;
        if (!el.genders.includes(normGender)) return false;
        if (!el.states.includes("all") && !el.states.includes(normState)) return false;
        return true;
      })
      .map((scheme) => {
        const incomeHeadroom = Math.max(
          0,
          Math.min(100, Math.round(((scheme.eligibility.maxIncome - numericIncome) / Math.max(scheme.eligibility.maxIncome, 1)) * 20 + 80))
        );
        return {
          ...scheme.toObject(),
          matchScore: incomeHeadroom,
          matchedCriteria: [
            `Income ≤ ₹${scheme.eligibility.maxIncome.toLocaleString("en-IN")}`,
            `Category: ${normCategory.toUpperCase()}`,
            `Occupation: ${normOccupation}`,
          ],
        };
      })
      .sort((a, b) => b.benefitNum - a.benefitNum);

    return res.json({
      success: true,
      totalEvaluated: allSchemes.length,
      matchCount: matches.length,
      matches,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
