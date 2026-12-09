const nodemailer = require("nodemailer");

const htmlEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

function button(label, href) {
  return '<a style="display:inline-block;margin:4px;padding:12px 16px;background:#24372f;color:#fff;text-decoration:none;border-radius:6px" href="' +
    escapeHtml(href) + '">' + label + '</a>';
}

module.exports = async function contact(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }
  if (req.headers["sec-fetch-site"] === "cross-site" ||
      !/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) {
    return res.status(415).json({ ok: false });
  }

  const field = (key) => typeof req.body?.[key] === "string" ? req.body[key].trim() : "";
  const name = field("name");
  const email = field("email");
  const phone = field("phone");
  const message = field("message");
  if (!name || name.length > 120 || email.length > 254 ||
      !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
      phone.length > 48 || message.length > 4000) {
    return res.status(400).json({ ok: false });
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASS, CONTACT_RECIPIENT } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !CONTACT_RECIPIENT) {
    console.error("LOUGARD contact: missing SMTP configuration");
    return res.status(503).json({ ok: false });
  }

  const digits = phone.replace(/[^\d+]/g, "");
  const international = digits.replace(/^00/, "+").replace(/^0(?=\d)/, "+49");
  const validPhone = /^\+[1-9]\d{6,14}$/.test(international) &&
    /^[+\d\s()./-]+$/.test(phone);
  const emailHref = "mailto:" + encodeURIComponent(email).replace(/%40/g, "@") +
    "?subject=" + encodeURIComponent("Ihre Anfrage bei LOUGARD");
  const whatsappHref = validPhone ? "https://wa.me/" + international.slice(1) : "";
  const callHref = validPhone ? "tel:" + international : "";
  const details = [
    ["Name", name], ["E-Mail", email], ["Telefon", phone || "Keine Angabe"],
    ["Nachricht", message || "Keine Angabe"]
  ];
  const html = '<div lang="de" style="font:16px Arial,sans-serif;color:#24372f;max-width:640px;margin:auto">' +
    '<p style="font-weight:bold;letter-spacing:2px">LOUGARD</p><h1>Neue Kontaktanfrage</h1>' +
    details.map(([label, value]) => "<p><strong>" + label + "</strong><br>" +
      escapeHtml(value).replace(/\r?\n/g, "<br>") + "</p>").join("") +
    "<p>" + button("Per E-Mail antworten", emailHref) +
    (validPhone ? button("WhatsApp öffnen", whatsappHref) + button("Anrufen", callHref) : "") +
    "</p></div>";
  const text = ["Neue Kontaktanfrage bei LOUGARD", ...details.map(([label, value]) => label + ": " + value),
    "", "Per E-Mail antworten: " + emailHref,
    ...(validPhone ? ["WhatsApp: " + whatsappHref, "Anrufen: " + callHref] : [])].join("\n");

  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: 465,
      secure: true,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000
    });
    const delivery = await transport.sendMail({
      from: { name: "LOUGARD Website", address: SMTP_USER },
      to: CONTACT_RECIPIENT,
      replyTo: email,
      subject: "LOUGARD · Neue Kontaktanfrage",
      text,
      html,
      disableFileAccess: true,
      disableUrlAccess: true
    });
    if (!delivery.accepted.length) throw new Error("SMTP recipient rejected");
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("LOUGARD contact: SMTP delivery failed", error.code || "SMTP_ERROR", error.responseCode || "");
    return res.status(502).json({ ok: false });
  }
};
