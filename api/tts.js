/**
 * Vercel serverless function: GET /api/tts?t=<sentence>&v=<voice>&r=<normal|slow>
 *
 * Human-sounding voices for the Dictation game (Microsoft Azure neural text to speech).
 * Each sentence is generated once, then cached by Vercel's CDN and the browser for a year,
 * so the free Azure tier (0.5 million characters a month) goes a very long way.
 * Only sentences that are in the dictation lists are spoken, so nobody else can use it.
 *
 * Required environment variables (Vercel Project Settings → Environment Variables):
 *   AZURE_SPEECH_KEY     — "Key 1" from the Azure Speech resource (Keys and Endpoint page)
 *   AZURE_SPEECH_REGION  — its region, e.g. "westeurope" or "northeurope"
 *
 * Without them it answers 503 and the game falls back to the voices built into the device.
 */
import fs from "fs";
import path from "path";

/* voice key -> Azure voice name. "neutral" is a clear Canadian voice: North American, without a strong accent. */
const VOICES = {
  "en-neutral-female": "en-CA-ClaraNeural",
  "en-neutral-male": "en-CA-LiamNeural",
  "en-us-female": "en-US-AvaNeural",
  "en-us-male": "en-US-AndrewNeural",
  "en-ie-female": "en-IE-EmilyNeural",
  "en-ie-male": "en-IE-ConnorNeural",
  "en-gb-female": "en-GB-SoniaNeural",
  "en-gb-male": "en-GB-RyanNeural",
  "fr-female": "fr-FR-DeniseNeural",
  "fr-male": "fr-FR-HenriNeural",
};

let allowed = null;
/** Every sentence in the dictation lists (English and French). */
function allowedSentences() {
  if (allowed) return allowed;
  allowed = new Set();
  ["dictation-data.js", "dictation-data-fr.js"].forEach(function (file) {
    try {
      const src = fs.readFileSync(path.join(process.cwd(), file), "utf8");
      const re = /"\d\|((?:[^"\\]|\\.)*)"/g;
      let m;
      while ((m = re.exec(src))) allowed.add(JSON.parse('"' + m[1] + '"'));
    } catch (e) {
      /* file not bundled: fall back to the length check below */
    }
  });
  return allowed;
}

function escapeXml(s) {
  return s.replace(/[<>&'"]/g, function (c) {
    return { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c];
  });
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }
  const key = (process.env.AZURE_SPEECH_KEY || "").trim();
  const region = (process.env.AZURE_SPEECH_REGION || "").trim();
  if (!key || !region) {
    res.setHeader("Cache-Control", "no-store");
    res.status(503).json({ error: "tts not configured" });
    return;
  }

  const text = String(req.query.t || "").trim();
  const voice = VOICES[String(req.query.v || "")];
  const slow = String(req.query.r || "") === "slow";
  const list = allowedSentences();
  if (!text || !voice || text.length > 300 || (list.size > 0 && !list.has(text))) {
    res.setHeader("Cache-Control", "no-store");
    res.status(400).json({ error: "bad request" });
    return;
  }

  const lang = voice.slice(0, 5);
  const ssml =
    `<speak version="1.0" xml:lang="${lang}"><voice name="${voice}">` +
    `<prosody rate="${slow ? "-28%" : "-6%"}">${escapeXml(text)}</prosody>` +
    `</voice></speak>`;

  try {
    const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        "User-Agent": "andronicus",
      },
      body: ssml,
    });
    if (!r.ok) {
      res.setHeader("Cache-Control", "no-store");
      res.status(502).json({ error: "tts failed", status: r.status });
      return;
    }
    const audio = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
    res.status(200).send(audio);
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "tts failed" });
  }
}
