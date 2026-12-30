// Zoom meeting creation for Aliya Financial bookings.
// Credentials stay in environment variables and are never sent to the browser.

const TOKEN_URL = "https://zoom.us/oauth/token";

function trim(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function zoomCredentialsStatus(env = process.env) {
  const missing = [];
  if (!trim(env.ZOOM_ACCOUNT_ID)) missing.push("ZOOM_ACCOUNT_ID");
  if (!trim(env.ZOOM_CLIENT_ID)) missing.push("ZOOM_CLIENT_ID");
  if (!trim(env.ZOOM_CLIENT_SECRET)) missing.push("ZOOM_CLIENT_SECRET");
  if (missing.length > 0) {
    return {
      ready: false,
      missing,
      reason: "Zoom API credentials are not set",
    };
  }
  return { ready: true, missing: [] };
}

function zoomHostUser(env, fallbackHost) {
  const fallback = trim(fallbackHost);
  // Lisa's signature bookings stay on lisa@. Website bookings and Michael's
  // link use ZOOM_HOST_USER when it is set.
  if (fallback === "lisa@aliyafinancial.com") return fallback;
  return trim(env.ZOOM_HOST_USER) || fallback || "";
}

async function zoomAccessToken(env, fetchImpl) {
  const basic = Buffer.from(`${trim(env.ZOOM_CLIENT_ID)}:${trim(env.ZOOM_CLIENT_SECRET)}`).toString("base64");
  const response = await fetchImpl(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "account_credentials",
      account_id: trim(env.ZOOM_ACCOUNT_ID),
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    throw new Error("Zoom token request failed");
  }
  return data.access_token;
}

export async function createZoomMeeting({
  topic,
  startIso,
  durationMinutes = 30,
  hostUser,
  env = process.env,
  fetchImpl = fetch,
  zoomClient,
}) {
  if (zoomClient?.createZoomMeeting) {
    return zoomClient.createZoomMeeting({ topic, startIso, durationMinutes, hostUser });
  }

  const status = zoomCredentialsStatus(env);
  if (!status.ready) {
    return {
      ok: false,
      status: 503,
      error: "This time cannot be booked right now.",
      missing: status.missing,
    };
  }

  const host = zoomHostUser(env, hostUser);
  if (!host) {
    return { ok: false, status: 503, error: "This time cannot be booked right now." };
  }

  try {
    const token = await zoomAccessToken(env, fetchImpl);
    const response = await fetchImpl(`https://api.zoom.us/v2/users/${encodeURIComponent(host)}/meetings`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        topic: topic || "Aliya Financial meeting",
        type: 2,
        start_time: startIso,
        duration: durationMinutes,
        timezone: "UTC",
        settings: {
          join_before_host: true,
          jbh_time: 0,
          waiting_room: false,
        },
      }),
    });
    const data = await response.json().catch(() => ({}));
    const joinUrl = typeof data.join_url === "string" ? data.join_url.trim() : "";
    if (!response.ok || !joinUrl) {
      return { ok: false, status: 502, error: "Could not create the Zoom meeting" };
    }
    return {
      ok: true,
      meetingId: data.id ? String(data.id) : "",
      joinUrl,
    };
  } catch (error) {
    console.error("Zoom meeting creation failed:", error);
    return { ok: false, status: 502, error: "Could not create the Zoom meeting" };
  }
}

export async function deleteZoomMeeting({
  meetingId,
  env = process.env,
  fetchImpl = fetch,
  zoomClient,
}) {
  if (!meetingId) return;
  if (zoomClient?.deleteZoomMeeting) {
    await zoomClient.deleteZoomMeeting({ meetingId });
    return;
  }
  if (!zoomCredentialsStatus(env).ready) return;
  try {
    const token = await zoomAccessToken(env, fetchImpl);
    await fetchImpl(`https://api.zoom.us/v2/meetings/${encodeURIComponent(meetingId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    console.error("Zoom meeting cleanup failed:", error);
  }
}
