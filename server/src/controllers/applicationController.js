import Application from "../models/Application.js";
import Scheme from "../models/Scheme.js";

const OFFICER_DIRECTORY = {
  Agriculture: { name: "Shri Ramesh Kumar Verma", badgeId: "MP-AGR-2019-0431", department: "Agriculture Department", maxProcessingDays: 30 },
  Housing: { name: "Smt. Priya Sharma", badgeId: "MP-HOU-2020-0218", department: "Housing & Urban Development", maxProcessingDays: 45 },
  Health: { name: "Dr. Anil Patel", badgeId: "MP-HLT-2018-0872", department: "Health & Family Welfare", maxProcessingDays: 15 },
  Education: { name: "Prof. Kavita Deshmukh", badgeId: "MP-EDU-2021-0114", department: "Higher Education & Scholarship Cell", maxProcessingDays: 30 },
  Employment: { name: "Shri Vivek Kulkarni", badgeId: "MP-EMP-2020-0593", department: "Skill & Rural Livelihood Mission", maxProcessingDays: 20 },
  Women: { name: "Smt. Meenakshi Joshi", badgeId: "MP-WCD-2019-0327", department: "Women & Child Development", maxProcessingDays: 15 },
  Business: { name: "Shri Arvind Tiwari", badgeId: "MP-MSM-2021-0745", department: "MSME & Enterprise Facilitation", maxProcessingDays: 25 },
};

function addDays(baseDate, days) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return d;
}

function buildInstalments(benefitNum, appliedDate) {
  if (!benefitNum || benefitNum <= 0) return [];
  if (benefitNum <= 10000) {
    const part = Math.round(benefitNum / 2);
    return [
      { label: "1st Instalment", labelHi: "पहली किस्त", amount: part, date: addDays(appliedDate, 18), status: "upcoming" },
      { label: "2nd Instalment", labelHi: "दूसरी किस्त", amount: benefitNum - part, date: addDays(appliedDate, 60), status: "upcoming" },
    ];
  }
  const first = Math.round(benefitNum * 0.4);
  const second = Math.round(benefitNum * 0.35);
  return [
    { label: "1st Tranche", labelHi: "पहली किश्त", amount: first, date: addDays(appliedDate, 20), status: "upcoming" },
    { label: "2nd Tranche", labelHi: "दूसरी किश्त", amount: second, date: addDays(appliedDate, 45), status: "upcoming" },
    { label: "Final Tranche", labelHi: "अंतिम किश्त", amount: benefitNum - first - second, date: addDays(appliedDate, 75), status: "upcoming" },
  ];
}

export async function listApplications(req, res) {
  try {
    const { status, scope } = req.query;
    const filter = {};
    if (req.user.role !== "admin" || scope === "mine") {
      filter.userId = req.user._id;
    }
    if (status && status !== "all") {
      filter.status = status;
    }

    const applications = await Application.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function getApplication(req, res) {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    if (req.user.role !== "admin" && String(app.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }
    return res.json({ success: true, application: app });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function createApplication(req, res) {
  try {
    const {
      schemeId,
      schemeName,
      schemeNameHi,
      schemeCategory,
      benefit,
      benefitNum,
      applicantName,
      income,
      category,
      occupation,
      state,
    } = req.body;

    let schemeDoc = null;
    if (schemeId) {
      schemeDoc = await Scheme.findById(schemeId).catch(() => null);
    }

    const resolvedName = schemeDoc?.name || schemeName;
    const resolvedCategory = schemeDoc?.category || schemeCategory || "Agriculture";
    const resolvedBenefit = schemeDoc?.benefit || benefit || "Benefit Amount";
    const resolvedBenefitNum = Number(schemeDoc?.benefitNum ?? benefitNum ?? 0);

    if (!resolvedName || !applicantName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Scheme name and applicant name are required.",
      });
    }

    const now = new Date();
    const officerInfo = OFFICER_DIRECTORY[resolvedCategory] || OFFICER_DIRECTORY.Agriculture;
    const maxDays = schemeDoc?.maxProcessingDays || officerInfo.maxProcessingDays;

    const uploadedFile = req.file
      ? { fileName: req.file.originalname, fileUrl: `/uploads/${req.file.filename}` }
      : { fileName: null, fileUrl: null };

    const reqDocs = schemeDoc?.requiredDocs?.length
      ? schemeDoc.requiredDocs
      : ["Aadhaar Card", "Income Certificate", "Bank Account Details"];

    const documents = reqDocs.map((docName, idx) => ({
      name: docName,
      nameHi: "",
      status: idx === 0 && uploadedFile.fileUrl ? "submitted" : "pending",
      required: true,
      fileUrl: idx === 0 ? uploadedFile.fileUrl : null,
      fileName: idx === 0 ? uploadedFile.fileName : null,
    }));

    const prefix = resolvedCategory.slice(0, 4).toUpperCase();
    const applicationCode = `${prefix}-${now.getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;

    const application = await Application.create({
      applicationCode,
      userId: req.user._id,
      schemeId: schemeDoc?._id || null,
      schemeName: resolvedName,
      schemeNameHi: schemeDoc?.nameHi || schemeNameHi || resolvedName,
      schemeCategory: resolvedCategory,
      benefit: resolvedBenefit,
      benefitNum: resolvedBenefitNum,
      applicantName: applicantName.trim(),
      income: Number(income ?? req.user.profile?.income ?? 0),
      category: category || req.user.profile?.category || "general",
      occupation: occupation || req.user.profile?.occupation || "farmer",
      state: state || req.user.profile?.state || "Madhya Pradesh",
      appliedDate: now,
      status: "applied",
      stages: {
        applied: { completedDate: now, expectedDate: now },
        verified: { completedDate: null, expectedDate: addDays(now, Math.round(maxDays * 0.3)) },
        approved: { completedDate: null, expectedDate: addDays(now, Math.round(maxDays * 0.7)) },
        disbursed: { completedDate: null, expectedDate: addDays(now, maxDays) },
      },
      documents,
      instalments: buildInstalments(resolvedBenefitNum, now),
      officer: {
        ...officerInfo,
        maxProcessingDays: maxDays,
        assignedDate: now,
      },
      nextStep: {
        en: `Application registered with ${officerInfo.department}. Upload pending documents to accelerate verification.`,
        hi: `आवेदन ${officerInfo.department} में दर्ज हो गया है। सत्यापन तेज़ करने के लिए शेष दस्तावेज़ अपलोड करें।`,
        action: "Review Document Checklist",
        urgency: "medium",
      },
      uploadedFile,
    });

    return res.status(201).json({ success: true, application });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function updateStage(req, res) {
  try {
    const { status, rejectionReason } = req.body;
    const validStatuses = ["applied", "verified", "approved", "disbursed", "rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid stage status." });
    }

    const app = await Application.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    if (req.user.role !== "admin" && String(app.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Not authorized to update this application." });
    }

    const now = new Date();
    app.status = status;

    if (status === "rejected") {
      app.rejectionReason = rejectionReason || "Eligibility or document verification failed.";
      app.nextStep = {
        en: `Application flagged: ${app.rejectionReason}`,
        hi: `आवेदन अस्वीकृत: ${app.rejectionReason}`,
        action: "Raise Grievance Review",
        urgency: "high",
      };
    } else {
      app.rejectionReason = "";
      const order = ["applied", "verified", "approved", "disbursed"];
      const targetIdx = order.indexOf(status);
      order.forEach((stageKey, idx) => {
        if (idx <= targetIdx && !app.stages[stageKey].completedDate) {
          app.stages[stageKey].completedDate = now;
        }
        if (idx > targetIdx) {
          app.stages[stageKey].completedDate = null;
        }
      });

      if (status === "verified") {
        app.nextStep = {
          en: "Documents verified by Nodal Officer. Queued for sanctioning authority approval.",
          hi: "दस्तावेज़ सत्यापित हो गए हैं। अंतिम स्वीकृति प्रक्रिया में है।",
          action: "Await Sanction Order",
          urgency: "low",
        };
      } else if (status === "approved") {
        if (app.instalments.length > 0) {
          app.instalments[0].status = "pending";
        }
        app.nextStep = {
          en: "Sanctioned! First benefit tranche is queued for DBT transfer.",
          hi: "योजना स्वीकृत! पहली किस्त DBT के माध्यम से भेजी जा रही है।",
          action: "Track Bank Credit",
          urgency: "low",
        };
      } else if (status === "disbursed") {
        app.instalments.forEach((inst, i) => {
          inst.status = i === 0 ? "paid" : inst.status === "upcoming" ? "pending" : inst.status;
        });
        app.nextStep = {
          en: "First benefit tranche disbursed to your Aadhaar-seeded bank account.",
          hi: "पहली किस्त आपके आधार-लिंक्ड बैंक खाते में जमा कर दी गई है।",
          action: "Download Passbook Receipt",
          urgency: "low",
        };
      }
    }

    await app.save();
    return res.json({ success: true, application: app });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function uploadChecklistDocument(req, res) {
  try {
    const { id, docId } = req.params;
    const app = await Application.findById(id);
    if (!app) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    if (req.user.role !== "admin" && String(app.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    const docItem = app.documents.id(docId);
    if (!docItem) {
      return res.status(404).json({ success: false, message: "Document checklist item not found." });
    }

    docItem.status = "submitted";
    if (req.file) {
      docItem.fileName = req.file.originalname;
      docItem.fileUrl = `/uploads/${req.file.filename}`;
    } else {
      docItem.fileName = req.body.fileName || `${docItem.name.replace(/\s+/g, "_")}.pdf`;
    }

    await app.save();
    return res.json({ success: true, application: app });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
