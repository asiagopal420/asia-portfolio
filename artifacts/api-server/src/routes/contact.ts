import { Router, type IRouter } from "express";
import nodemailer from "nodemailer";
import { ImapFlow } from "imapflow";

const router: IRouter = Router();

router.post("/contact", async (req, res) => {
  const { name, email, projectType, budget, message } = req.body as {
    name?: string;
    email?: string;
    projectType?: string;
    budget?: string;
    message?: string;
  };

  if (!name || !email || !projectType || !budget || !message) {
    res.status(400).json({ error: "All fields are required." });
    return;
  }

  const gmailUser = process.env["GMAIL_USER"] ?? "asiagopal420@gmail.com";
  const gmailPass = process.env["GMAIL_APP_PASSWORD"];

  if (!gmailPass) {
    req.log.error("GMAIL_APP_PASSWORD is not configured");
    res.status(500).json({ error: "Email service is not configured." });
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPass },
    });

    const messageId = `<portfolio-${Date.now()}-${Math.random().toString(36).slice(2)}@asiasen.portfolio>`;

    const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #111111; border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; padding: 40px; }
    .badge { display: inline-block; border: 1px solid rgba(255,255,255,0.15); border-radius: 100px; padding: 4px 14px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.25em; color: rgba(255,255,255,0.6); margin-bottom: 24px; }
    h1 { font-size: 24px; font-weight: 600; margin: 0 0 32px; color: #ffffff; }
    .field { margin-bottom: 20px; }
    .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: rgba(255,255,255,0.4); margin-bottom: 6px; }
    .value { font-size: 15px; color: rgba(255,255,255,0.85); background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 12px 16px; }
    .message-value { white-space: pre-wrap; line-height: 1.7; }
    .footer { margin-top: 36px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.08); font-size: 12px; color: rgba(255,255,255,0.3); }
  </style>
</head>
<body>
  <div class="container">
    <div class="badge">New Inquiry</div>
    <h1>You have a new project inquiry</h1>
    <div class="field">
      <div class="label">Name</div>
      <div class="value">${escapeHtml(name)}</div>
    </div>
    <div class="field">
      <div class="label">Email</div>
      <div class="value"><a href="mailto:${escapeHtml(email)}" style="color: rgba(255,255,255,0.85); text-decoration: none;">${escapeHtml(email)}</a></div>
    </div>
    <div class="field">
      <div class="label">Project Type</div>
      <div class="value">${escapeHtml(projectType)}</div>
    </div>
    <div class="field">
      <div class="label">Budget</div>
      <div class="value">${escapeHtml(budget)}</div>
    </div>
    <div class="field">
      <div class="label">Project Details</div>
      <div class="value message-value">${escapeHtml(message)}</div>
    </div>
    <div class="footer">Sent via Asia Sen Portfolio · asiasen.dev</div>
  </div>
</body>
</html>`.trim();

    await transporter.sendMail({
      from: `"Asia Sen Portfolio" <${gmailUser}>`,
      to: gmailUser,
      replyTo: email,
      subject: `New Inquiry from ${name} — ${projectType}`,
      messageId,
      headers: {
        "X-Priority": "1",
        "Importance": "high",
        "Priority": "urgent",
      },
      html: htmlBody,
      text: `New project inquiry\n\nName: ${name}\nEmail: ${email}\nProject Type: ${projectType}\nBudget: ${budget}\n\nMessage:\n${message}`,
    });

    req.log.info({ name, email }, "Contact form email sent");

    // Mark as Important via IMAP — fire and forget (don't block the response)
    markAsImportant({ gmailUser, gmailPass, messageId }).catch(err => {
      req.log.warn({ err }, "Could not mark email as Important via IMAP");
    });

    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to send contact email");
    res.status(500).json({ error: "Failed to send your message. Please try again." });
  }
});

async function markAsImportant({
  gmailUser,
  gmailPass,
  messageId,
}: {
  gmailUser: string;
  gmailPass: string;
  messageId: string;
}) {
  const client = new ImapFlow({
    host: "imap.gmail.com",
    port: 993,
    secure: true,
    auth: { user: gmailUser, pass: gmailPass },
    logger: false,
  });

  await client.connect();

  try {
    // Wait up to 12s for the email to arrive
    let uid: number | undefined;
    for (let attempt = 0; attempt < 6; attempt++) {
      await new Promise(r => setTimeout(r, 2000));
      const lock = await client.getMailboxLock("INBOX");
      try {
        for await (const msg of client.fetch(
          { since: new Date(Date.now() - 60_000) },
          { envelope: true, uid: true }
        )) {
          if (msg.envelope.messageId === messageId) {
            uid = msg.uid;
            break;
          }
        }
      } finally {
        lock.release();
      }
      if (uid) break;
    }

    if (uid) {
      const lock = await client.getMailboxLock("INBOX");
      try {
        // \Important is Gmail's special flag; also add \Flagged (star)
        await client.messageFlagsAdd({ uid }, ["\\Flagged"], { uid: true });
        // Apply Gmail's Important label via keyword
        await client.messageFlagsAdd({ uid }, ["\\Important"], { uid: true });
      } finally {
        lock.release();
      }
    }
  } finally {
    await client.logout();
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export default router;
