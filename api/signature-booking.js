// Calendar-only booking for email signature links. Does not use the website inquiry form.

import { parseJsonBody } from "./_inquiry-logic.js";
import { submitSignatureBooking } from "./_signature-logic.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = parseJsonBody(req.body);
    const result = await submitSignatureBooking({
      body,
      headers: {
        origin: req.headers.origin,
        referer: req.headers.referer,
      },
    });
    return res.status(result.status).json(result.json);
  } catch (error) {
    console.error("Signature booking handler error:", error);
    return res.status(400).json({ error: "Invalid request body" });
  }
}
