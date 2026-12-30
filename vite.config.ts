import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import type { IncomingMessage, ServerResponse } from "http";

// Serves /api/market-data during local `vite`/`vite dev` sessions using the
// same logic as the Vercel serverless function in api/market-data.js, so
// the homepage ticker works identically in local preview and production.
const readRequestBody = async (req: { on: (event: string, listener: (chunk?: unknown) => void) => void }) => {
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    req.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))));
    req.on("end", () => resolve());
    req.on("error", () => reject(new Error("Failed to read request body")));
  });
  return Buffer.concat(chunks).toString("utf8");
};

// Serves /api/inquiry during local `vite` sessions with the same handler as production.
const inquiryDevMiddleware = (env: Record<string, string>): Plugin => {
  const applyEnv = () => {
    if (env.CRM_INGEST_API_KEY) process.env.CRM_INGEST_API_KEY = env.CRM_INGEST_API_KEY;
    if (env.CRM_BASE_URL) process.env.CRM_BASE_URL = env.CRM_BASE_URL;
    if (env.FORMSPREE_ENDPOINT) process.env.FORMSPREE_ENDPOINT = env.FORMSPREE_ENDPOINT;
    if (env.BOOKING_MANAGE_SECRET) process.env.BOOKING_MANAGE_SECRET = env.BOOKING_MANAGE_SECRET;
  };
  const attach = (server: { middlewares: { use: (path: string, handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => void } }) => {
    applyEnv();
    server.middlewares.use("/api/inquiry", async (req, res) => {
      res.setHeader("Content-Type", "application/json");
      if (req.method !== "POST") {
        res.statusCode = 405;
        res.end(JSON.stringify({ error: "Method not allowed" }));
        return;
      }
      try {
        const { parseJsonBody, submitInquiry } = await import("./api/_inquiry-logic.js");
        const raw = await readRequestBody(req);
        const result = await submitInquiry({
          body: parseJsonBody(raw),
          headers: {
            origin: req.headers.origin,
            referer: req.headers.referer,
          },
        });
        res.statusCode = result.status;
        res.end(JSON.stringify(result.json));
      } catch (error) {
        console.error("Inquiry dev middleware error:", error);
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "Invalid request body" }));
      }
    });
  };
  return {
    name: "inquiry-dev-middleware",
    configureServer(server) {
      attach(server);
    },
    configurePreviewServer(server) {
      attach(server);
    },
  };
};

const signatureBookingDevMiddleware = (env: Record<string, string>): Plugin => {
  const applyEnv = () => {
    if (env.CRM_INGEST_API_KEY) process.env.CRM_INGEST_API_KEY = env.CRM_INGEST_API_KEY;
    if (env.CRM_BASE_URL) process.env.CRM_BASE_URL = env.CRM_BASE_URL;
    if (env.BOOKING_MANAGE_SECRET) process.env.BOOKING_MANAGE_SECRET = env.BOOKING_MANAGE_SECRET;
  };
  const attach = (server: { middlewares: { use: (path: string, handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => void } }) => {
    applyEnv();
    server.middlewares.use("/api/signature-booking", async (req, res) => {
      res.setHeader("Content-Type", "application/json");
      if (req.method !== "POST") {
        res.statusCode = 405;
        res.end(JSON.stringify({ error: "Method not allowed" }));
        return;
      }
      try {
        const { parseJsonBody } = await import("./api/_inquiry-logic.js");
        const { submitSignatureBooking } = await import("./api/_signature-logic.js");
        const raw = await readRequestBody(req);
        const result = await submitSignatureBooking({
          body: parseJsonBody(raw),
          headers: {
            origin: req.headers.origin,
            referer: req.headers.referer,
          },
        });
        res.statusCode = result.status;
        res.end(JSON.stringify(result.json));
      } catch (error) {
        console.error("Signature booking dev middleware error:", error);
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "Invalid request body" }));
      }
    });
  };
  return {
    name: "signature-booking-dev-middleware",
    configureServer(server) {
      attach(server);
    },
    configurePreviewServer(server) {
      attach(server);
    },
  };
};

const appointmentDevMiddleware = (env: Record<string, string>): Plugin => {
  const applyEnv = () => {
    if (env.BOOKING_MANAGE_SECRET) process.env.BOOKING_MANAGE_SECRET = env.BOOKING_MANAGE_SECRET;
    if (env.CRM_INGEST_API_KEY) process.env.CRM_INGEST_API_KEY = env.CRM_INGEST_API_KEY;
    if (env.CRM_BASE_URL) process.env.CRM_BASE_URL = env.CRM_BASE_URL;
  };
  const attach = (server: { middlewares: { use: (path: string, handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => void } }) => {
    applyEnv();
    server.middlewares.use("/api/appointment-ics", async (req, res) => {
      if (req.method !== "GET") {
        res.statusCode = 405;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: "Method not allowed" }));
        return;
      }
      try {
        const { getAppointmentIcs } = await import("./api/_appointment-logic.js");
        const url = new URL(req.url || "", "http://localhost");
        const result = await getAppointmentIcs({ token: url.searchParams.get("token") || "" });
        res.statusCode = result.status;
        res.setHeader("Content-Type", result.contentType);
        if (result.filename) res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
        res.end(result.body);
      } catch (error) {
        console.error("Appointment ICS dev middleware error:", error);
        res.statusCode = 400;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: "Invalid request" }));
      }
    });
    server.middlewares.use("/api/appointment", async (req, res) => {
      res.setHeader("Content-Type", "application/json");
      try {
        const { getAppointment, changeAppointment, cancelAppointment } = await import("./api/_appointment-logic.js");
        if (req.method === "GET") {
          const url = new URL(req.url || "", "http://localhost");
          const result = await getAppointment({ token: url.searchParams.get("token") || "" });
          res.statusCode = result.status;
          res.end(JSON.stringify(result.json));
          return;
        }
        if (req.method === "POST") {
          const { parseJsonBody } = await import("./api/_inquiry-logic.js");
          const raw = await readRequestBody(req);
          const body = parseJsonBody(raw);
          const result = body?.action === "cancel"
            ? await cancelAppointment({ body })
            : await changeAppointment({ body });
          res.statusCode = result.status;
          res.end(JSON.stringify(result.json));
          return;
        }
        res.statusCode = 405;
        res.end(JSON.stringify({ error: "Method not allowed" }));
      } catch (error) {
        console.error("Appointment dev middleware error:", error);
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "Invalid request" }));
      }
    });
  };
  return {
    name: "appointment-dev-middleware",
    configureServer(server) {
      attach(server);
    },
    configurePreviewServer(server) {
      attach(server);
    },
  };
};

const availabilityDevMiddleware = (): Plugin => {
  const attach = (server: { middlewares: { use: (path: string, handler: (req: IncomingMessage, res: ServerResponse) => Promise<void>) => void } }) => {
    server.middlewares.use("/api/availability", async (req, res) => {
      res.setHeader("Content-Type", "application/json");
      if (req.method !== "GET") {
        res.statusCode = 405;
        res.end(JSON.stringify({ error: "Method not allowed" }));
        return;
      }
      try {
        const { listAvailableSlots } = await import("./api/_calendar-logic.js");
        const url = new URL(req.url || "", "http://localhost");
        const timeZone = url.searchParams.get("timeZone") || "";
        const result = await listAvailableSlots({ visitorTimeZone: timeZone });
        res.statusCode = 200;
        res.end(JSON.stringify(result));
      } catch (error) {
        console.error("Availability dev middleware error:", error);
        res.statusCode = 503;
        res.end(JSON.stringify({ calendarReady: false, reason: "Calendar availability could not be checked", slots: [] }));
      }
    });
  };
  return {
    name: "availability-dev-middleware",
    configureServer(server) {
      attach(server);
    },
    configurePreviewServer(server) {
      attach(server);
    },
  };
};

const marketDataDevMiddleware = (): Plugin => ({
  name: "market-data-dev-middleware",
  configureServer(server) {
    server.middlewares.use("/api/market-data", async (req, res) => {
      try {
        const { fetchMarketData } = await import("./api/_market-data-logic.js");
        const data = await fetchMarketData();
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(data));
      } catch (error) {
        console.error("Market data dev middleware error:", error);
        res.statusCode = 502;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: "Upstream request failed" }));
      }
    });
  },
});

// Injects the Meta Pixel base code + <noscript> into index.html.
// Pixel ID comes from VITE_META_PIXEL_ID; if unset (placeholder), nothing is injected.
const META_PIXEL_ID_PLACEHOLDER = "META_PIXEL_ID_PLACEHOLDER";
const DEFAULT_META_PIXEL_ID = "4497366180476268";
const metaPixelHtml = (pixelId: string): Plugin => ({
  name: "meta-pixel-html",
  transformIndexHtml(html) {
    if (!pixelId || pixelId === META_PIXEL_ID_PLACEHOLDER || !/^\d+$/.test(pixelId)) return html;
    const base = `<!-- Meta Pixel Code -->
    <script>
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', '${pixelId}');
    fbq('track', 'PageView');
    </script>
    <!-- End Meta Pixel Code -->`;
    const noscript = `<noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1" /></noscript>`;
    return html.replace("</head>", `${base}\n  </head>`).replace("<body>", `<body>\n    ${noscript}`);
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const metaPixelId = (env.VITE_META_PIXEL_ID || DEFAULT_META_PIXEL_ID).trim();
  return {
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), marketDataDevMiddleware(), inquiryDevMiddleware(env), signatureBookingDevMiddleware(env), appointmentDevMiddleware(env), availabilityDevMiddleware(), metaPixelHtml(metaPixelId)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
};
});
