// Returns consultation slots that are free on all four firm calendars.
// Calendar credentials stay in environment variables and are never sent to the browser.

import { listAvailableSlots } from "./_calendar-logic.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const timeZone = typeof req.query?.timeZone === "string" ? req.query.timeZone : "America/New_York";
    const result = await listAvailableSlots({ visitorTimeZone: timeZone });
    return res.status(200).json(result);
  } catch (error) {
    console.error("Availability handler error:", error);
    return res.status(503).json({
      calendarReady: false,
      reason: "Calendar availability could not be checked",
      slots: [],
    });
  }
}
