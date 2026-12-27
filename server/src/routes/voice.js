const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const OpenAI = require("openai");
const { z } = require("zod");

const router = express.Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const ALLOWED_AUDIO_EXTS = new Set(['.m4a', '.mp3', '.wav', '.aac', '.mp4', '.ogg', '.webm']);
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/aac',
  'audio/ogg',
  'audio/webm',
  'video/mp4',
]);

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (_req, file, cb) => {
    const rawExt = path.extname(file.originalname || '').toLowerCase();
    const ext = ALLOWED_AUDIO_EXTS.has(rawExt) ? rawExt : '.m4a';
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    if (ALLOWED_AUDIO_EXTS.has(ext) || ALLOWED_AUDIO_MIMES.has(mime)) {
      return cb(null, true);
    }
    const err = new Error('Unsupported audio file type');
    err.status = 400;
    cb(err);
  },
});

const FormDescriptorScheme = z.array(
  z.object({
    id: z.string(),
    repeat: z.boolean().optional(),
    questions: z.array(
      z.object({
        id: z.string(),
        type: z.enum([
          "text",
          "date",
          "textarea",
          "checkbox",
          "rating",
          "ranking",
        ]),
        label: z.string(),
        options: z
          .array(z.object({ label: z.string(), value: z.string() }))
          .optional(),
        items: z
          .array(z.object({ id: z.string(), label: z.string() }))
          .optional(),
      }),
    ),
  }),
);

router.post("/autofill", upload.single("audio"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Audio file is required" });
  }

  try {
    const sections = FormDescriptorScheme.parse(
      JSON.parse(req.body.sections || "[]"),
    );

    if (process.env.VOICE_MOCK === "true") {
      await new Promise((r) => setTimeout(r, 800));
      return res.json({
        transcript: `（模擬轉錄）已收到音檔：${req.file.originalname}，以下為自動擷取的示範內容。`,
        answers: buildMockAnswers(sections),
      });
    }
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(req.file.path),
      model: "gpt-transcribe",
      prompt:
        "香港社工個案紀錄、優勢模式 SMCM、個人充權計劃、實地探訪督導，夾雜廣東話及英文。",
      languages: ["zh-hk", "en"],
    });
    const transcript = transcription.text?.trim() || "";

    if (!transcript) {
      return res.status(400).json({ error: "Empty transcript" });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0,
      messages: [
        {
          role: "system",
          content: [
            "You extract Hong Kong social work form answers from a spoken transcript. ",
            "Return a single JSON object keyed by section.id. ",
            "- For non-repeat sections: { [question.id]: value }.",
            "- For repeat sections (repeat: true): an array of { [question.id]: value }.",
            '- For "date": format as YYYY/MM/DD if mentioned.',
            '- For "checkbox": return an array of matching option "value" strings.',
            '- For "rating": return integer 1..5.',
            '- For "ranking": return an array of item "id" strings in order.',
            "- IMPORTANT: Only include fields clearly mentioned in the transcript. Omit unmentioned fields. Never invent facts.",
          ].join("\n"),
        },
        {
          role: "user",
          content: JSON.stringify({ sections, transcript }),
        },
      ],
    });

    const rawAnswers = JSON.parse(
      completion.choices[0].message.content || "{}",
    );
    res.json({ transcript, answers: rawAnswers });
  } catch (err) {
    console.error("Voice autofill error: ", err);
    res.status(500).json({ error: "Failed to process audio recording" });
  } finally {
    fs.unlink(req.file.path, () => {});
  }
});

const buildMockAnswerForQuestion = (q) => {
  switch (q.type) {
    case "date":
      return "2026/12/24";
    case "rating":
      return 4;
    case "checkbox":
      return q.options?.[0] ? [q.options[0].value] : [];
    case "ranking":
      return q.items ? q.items.map((item) => item.id) : [];
    default:
      return `（語音模擬內容）${q.label}`;
  }
};

const buildMockAnswers = (sections) => {
  const answers = {};
  for (const section of sections) {
    const obj = {};
    for (const q of section.questions) {
      obj[q.id] = buildMockAnswerForQuestion(q);
    }
    answers[section.id] = section.repeat ? [obj] : obj;
  }
  return answers;
};

module.exports = router;