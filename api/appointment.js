import { parseJsonBody } from "./_inquiry-logic.js";
import { cancelAppointment, changeAppointment, getAppointment } from "./_appointment-logic.js";

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const token = typeof req.query?.token === "string" ? req.query.token : "";
      const result = await getAppointment({ token });
      return res.status(result.status).json(result.json);
    }
    if (req.method === "POST") {
      const body = parseJsonBody(req.body);
      const action = typeof body?.action === "string" ? body.action : "";
      const result = action === "cancel"
        ? await cancelAppointment({ body })
        : await changeAppointment({ body });
      return res.status(result.status).json(result.json);
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Appointment handler error:", error);
    return res.status(400).json({ error: "Invalid request" });
  }
}
