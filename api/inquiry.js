// Vercel serverless function for public website inquiry forms.
// Forwards to Formspree (email notification) and records the inquiry in the CRM.
// CRM credentials stay in environment variables:
//   CRM_INGEST_API_KEY  — Bearer token for CRM ingest (required for CRM write)
//   CRM_BASE_URL        — optional CRM origin; defaults to the production CRM
//   FORMSPREE_ENDPOINT  — optional Formspree URL; defaults to the site form
//   GMAIL_USER          — sending Gmail address (default michael@aliyafinancial.com)
//   GMAIL_APP_PASSWORD  — Gmail app password; used to email lisa@ after Formspree accepts

import { parseJsonBody, submitInquiry } from "./_inquiry-logic.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = parseJsonBody(req.body);
    const result = await submitInquiry({
      body,
      headers: {
        origin: req.headers.origin,
        referer: req.headers.referer,
      },
    });
    return res.status(result.status).json(result.json);
  } catch (error) {
    console.error("Inquiry handler error:", error);
    return res.status(400).json({ error: "Invalid request body" });
  }
}
