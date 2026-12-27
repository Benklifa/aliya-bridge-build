import { getAppointmentIcs } from "./_appointment-logic.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const token = typeof req.query?.token === "string" ? req.query.token : "";
    const result = await getAppointmentIcs({ token });
    res.setHeader("Content-Type", result.contentType);
    if (result.filename) {
      res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
    }
    return res.status(result.status).send(result.body);
  } catch (error) {
    console.error("Appointment ICS handler error:", error);
    return res.status(400).json({ error: "Invalid request" });
  }
}
