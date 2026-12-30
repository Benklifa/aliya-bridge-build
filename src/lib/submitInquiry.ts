// Posts a website inquiry to the site's serverless handler, which emails the
// firm through Formspree and records the inquiry in the CRM. The CRM ingest
// key is never sent to the browser.

export type InquiryPayload = Record<string, string>;

const newSubmissionId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `web-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export async function submitInquiry(payload: InquiryPayload): Promise<Response> {
  return fetch("/api/inquiry", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      ...payload,
      submissionId: newSubmissionId(),
    }),
  });
}
