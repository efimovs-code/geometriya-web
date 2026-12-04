import nodemailer from "nodemailer";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "6mb",
    },
  },
};

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const { category, name, contact, file } = req.body || {};

    if (!contact || !String(contact).trim()) {
      return res.status(400).json({ ok: false, error: "Contact is required" });
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const recipientEmail = process.env.LEAD_RECIPIENT_EMAIL || "geometriya.info@gmail.com";

    if (!smtpUser || !smtpPass) {
      console.error("Missing SMTP_USER or SMTP_PASS environment variables");
      return res.status(500).json({ ok: false, error: "Mail service is not configured" });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const safeCategory = escapeHtml(category || "Не вказано");
    const safeName = escapeHtml(name?.trim() || "Не вказано");
    const safeContact = escapeHtml(contact.trim());

    const kyivTime = new Intl.DateTimeFormat("uk-UA", {
      timeZone: "Europe/Kyiv",
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date());

    const attachments = [];
    if (file && file.base64 && file.name) {
      attachments.push({
        filename: String(file.name).slice(0, 140),
        content: Buffer.from(file.base64, "base64"),
        contentType: file.type || "application/octet-stream",
      });
    }

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 28px; background: #FFFFFF; border: 1px solid #EAEAE6; border-radius: 12px; color: #181818;">
        <div style="font-size: 11px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: #C2591C; margin-bottom: 8px;">
          GEOMETRIYA · НОВА ЗАЯВКА З САЙТУ
        </div>
        <h2 style="margin: 0 0 20px 0; font-size: 22px; font-weight: 600; color: #181818;">
          Запит на розрахунок проєкту
        </h2>

        <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #F0F0EC; color: #777772; width: 130px;">Напрям</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #F0F0EC; font-weight: 600; color: #181818;">${safeCategory}</td>
          </tr>
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #F0F0EC; color: #777772;">Імʼя</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #F0F0EC; font-weight: 500; color: #181818;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #F0F0EC; color: #777772;">Контакт</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #F0F0EC; font-weight: 600; color: #C2591C;">${safeContact}</td>
          </tr>
          <tr>
            <td style="padding: 12px 0; color: #777772;">Файл</td>
            <td style="padding: 12px 0; color: #181818;">${attachments.length ? escapeHtml(file.name) : "Не прикріплено"}</td>
          </tr>
        </table>

        <div style="margin-top: 22px; padding-top: 14px; border-top: 1px solid #EAEAE6; font-size: 12px; color: #8E8E8A;">
          Надіслано з geometriya · ${kyivTime} (Київ)
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"GEOMETRIYA Сайт" <${smtpUser}>`,
      to: recipientEmail,
      subject: `Нова заявка: ${category || "Меблі"} — ${contact.trim()}`,
      html: htmlBody,
      attachments,
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Send lead error:", error);
    return res.status(500).json({ ok: false, error: "Failed to send email" });
  }
}