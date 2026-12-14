const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");

admin.initializeApp();

const WA_ACCESS_TOKEN = defineSecret("WA_ACCESS_TOKEN");
const WA_PHONE_NUMBER_ID = defineSecret("WA_PHONE_NUMBER_ID");
const WA_TEMPLATE_NAME = defineSecret("WA_TEMPLATE_NAME");

// This private destination is kept only in the server function, never in index.html.
const PRIVATE_DESTINATION = "917870510510";
const GRAPH_API_VERSION = "v27.0";
const ALLOWED_ORIGINS = new Set([
  "https://bharatfurniturestore.com",
  "https://www.bharatfurniturestore.com"
]);

exports.sendEnquiryToWhatsApp = onRequest({
  region: "asia-south1",
  cors: false,
  secrets: [WA_ACCESS_TOKEN, WA_PHONE_NUMBER_ID, WA_TEMPLATE_NAME],
  timeoutSeconds: 30,
  memory: "256MiB"
}, async (req, res) => {
  const origin = req.get("origin") || "";
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return res.status(403).json({ ok: false, error: "Origin not allowed." });
  }
  if (origin) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
    res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") return res.status(204).send("");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method not allowed." });

  try {
    const body = req.body || {};
    const type = String(body.type || "Website enquiry").slice(0, 50);
    const name = String(body.name || "Not provided").trim().slice(0, 100);
    const phone = String(body.phone || "Not provided").trim().slice(0, 30);
    const details = String(body.details || "").trim().slice(0, 1800);
    if (!details) return res.status(400).json({ ok: false, error: "Enquiry details are required." });

    // Meta requires an approved template for business-initiated notifications
    // outside the 24-hour customer-service window.
    const message = [
      "New Bharat Furniture website enquiry",
      "Type: " + type,
      "Customer: " + name,
      "Customer phone: " + phone,
      "Details: " + details
    ].join("\n");

    const phoneNumberId = WA_PHONE_NUMBER_ID.value();
    const token = WA_ACCESS_TOKEN.value();
    const templateName = WA_TEMPLATE_NAME.value();
    const response = await fetch(
      "https://graph.facebook.com/" + GRAPH_API_VERSION + "/" + phoneNumberId + "/messages",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: PRIVATE_DESTINATION,
          type: "template",
          template: {
            name: templateName,
            language: { code: "en" },
            components: [{
              type: "body",
              parameters: [{ type: "text", text: message }]
            }]
          }
        })
      }
    );
    const data = await response.json();
    if (!response.ok) {
      logger.error("WhatsApp Cloud API rejected enquiry", { status: response.status, data });
      return res.status(502).json({ ok: false, error: "WhatsApp could not accept the enquiry. Check the Cloud API setup and approved template." });
    }
    return res.status(200).json({ ok: true, messageId: data.messages && data.messages[0] && data.messages[0].id });
  } catch (error) {
    logger.error("WhatsApp enquiry delivery failed", error);
    return res.status(500).json({ ok: false, error: "Unable to send enquiry right now." });
  }
});
