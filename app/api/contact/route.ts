import { Resend } from "resend";
import { isFlooding, isOverLimit, isSameOrigin } from "@/lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_NAME_LENGTH = 80;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 4_000;
const MAX_BODY_BYTES = 12 * 1024;
const RATE_LIMIT_SECONDS = 15 * 60;
const RATE_LIMIT_MAX = 8;
const DAY_SECONDS = 24 * 60 * 60;
const REPLIES_PER_ADDRESS = 2;
const REPLIES_PER_DAY = 40;
const EMAIL_PATTERN = /^[^\s@,;:<>()[\]"\\]+@[a-z0-9.-]+\.[a-z0-9-]{2,}$/i;
const SUBMISSION_ID_PATTERN = /^[a-zA-Z0-9_-]{8,128}$/;

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown;
  submissionId?: unknown;
};

const cleanField = (value: unknown, maxLength: number) =>
  typeof value === "string"
    ? value.trim().replace(/\r\n/g, "\n").slice(0, maxLength)
    : "";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

// nobody has proved they own the address, so it gets few replies and none of the visitor's text
const mayReply = async (email: string) => {
  try {
    if (await isOverLimit("reply", email, REPLIES_PER_ADDRESS, DAY_SECONDS))
      return false;
    return !(await isOverLimit("replies", "all", REPLIES_PER_DAY, DAY_SECONDS));
  } catch {
    return false;
  }
};

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: "Message is too large." }, { status: 413 });
  }

  if (!isSameOrigin(request)) {
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  }

  // if redis is down, a message still gets through
  const flooding = await isFlooding(
    request,
    "contact",
    RATE_LIMIT_MAX,
    RATE_LIMIT_SECONDS,
  ).catch(() => false);
  if (flooding) {
    return Response.json(
      { error: "Too many messages. Please try again in 15 minutes." },
      { status: 429 },
    );
  }

  let body: ContactPayload;
  try {
    const text = await request.text();
    // the length header can be missing or wrong
    if (Buffer.byteLength(text) > MAX_BODY_BYTES) {
      return Response.json({ error: "Message is too large." }, { status: 413 });
    }
    body = JSON.parse(text);
    if (typeof body !== "object" || body === null) throw new Error("not an object");
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = cleanField(body.name, MAX_NAME_LENGTH);
  const email = cleanField(body.email, MAX_EMAIL_LENGTH).toLowerCase();
  const message = cleanField(body.message, MAX_MESSAGE_LENGTH);
  const website = cleanField(body.website, 200);
  const submissionId = cleanField(body.submissionId, 128);

  // honeypot: fake a success so bots can't tune their retries
  if (website) return Response.json({ success: true });

  if (!name || !email || !message) {
    return Response.json(
      { error: "All fields are required." },
      { status: 400 },
    );
  }
  if (!EMAIL_PATTERN.test(email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (message.length < 10) {
    return Response.json(
      { error: "Message must be at least 10 characters." },
      { status: 400 },
    );
  }
  if (!SUBMISSION_ID_PATTERN.test(submissionId)) {
    return Response.json({ error: "Invalid submission." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const senderEmail = process.env.SENDER_EMAIL;
  const receiveEmail = process.env.RECEIVE_EMAIL;
  const senderName = process.env.SENDER_NAME || "Subash Lama Tamang";

  if (!apiKey || !senderEmail || !receiveEmail) {
    console.error("Contact email environment variables are not configured.");
    return Response.json(
      { error: "Email service is not configured." },
      { status: 503 },
    );
  }

  const resend = new Resend(apiKey);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");
  const safeSubjectName = name
    .replace(/[\r\n]/g, " ")
    .slice(0, MAX_NAME_LENGTH);
  const siteUrl = "https://subashlamatamang.com.np";

  const ownerEmailHtml = `
    <!doctype html>
    <html lang="en">
      <body style="margin:0;padding:24px;background:#ffffff;color:#171717;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;">
        <div style="max-width:560px;">
          <p>New enquiry</p>
          <p>A visitor sent you a message. ${safeName} would like to hear from you.</p>
          <p>Name: ${safeName}<br />Email: ${safeEmail}</p>
          <p style="margin-bottom:4px;">Message</p>
          <p style="margin-top:0;color:#525252;">${safeMessage}</p>
          <p style="color:#737373;font-size:12px;">Sent from the contact form on <a href="${siteUrl}" style="color:#525252;">subashlamatamang.com.np</a></p>
        </div>
      </body>
    </html>`;

  const autoReplyHtml = `
    <!doctype html>
    <html lang="en">
      <body style="margin:0;padding:24px;background:#ffffff;color:#171717;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;">
        <div style="max-width:560px;">
          <p>Message received</p>
          <p>Thanks for getting in touch.</p>
          <p>I’ve received your message and will reply within 1–2 business days.</p>
          <p>If you didn’t write to me, someone entered your address by mistake and you can ignore this email.</p>
          <p>Best regards,<br />Subash Lama Tamang</p>
          <p style="color:#737373;font-size:12px;">Sent from the contact form on <a href="${siteUrl}" style="color:#525252;">subashlamatamang.com.np</a></p>
        </div>
      </body>
    </html>`;

  try {
    const { error } = await resend.emails.send(
      {
        from: `${senderName} <${senderEmail}>`,
        to: [receiveEmail],
        replyTo: email,
        subject: `Portfolio message from ${safeSubjectName}`,
        text: `NEW WEBSITE ENQUIRY\n\nFrom: ${name}\nEmail: ${email}\n\nMESSAGE\n${message}\n\nReply directly to this email to respond.`,
        html: ownerEmailHtml,
      },
      { idempotencyKey: `contact-owner-${submissionId}` },
    );

    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("Contact notification email failed:", error);
    return Response.json(
      { error: "Unable to send your message right now." },
      { status: 502 },
    );
  }

  if (process.env.SEND_AUTO_REPLY !== "false" && (await mayReply(email))) {
    const { error } = await resend.emails.send(
      {
        from: `${senderName} <${senderEmail}>`,
        to: [email],
        subject: `Thanks for contacting ${senderName}`,
        text: `Hi,\n\nThanks for getting in touch. I've received your message and will reply within 1–2 business days.\n\nIf you didn't write to me, someone entered your address by mistake and you can ignore this email.\n\nBest regards,\nSubash Lama Tamang`,
        html: autoReplyHtml,
        headers: {
          "Auto-Submitted": "auto-replied",
          "X-Auto-Response-Suppress": "All",
        },
      },
      { idempotencyKey: `contact-reply-${submissionId}` },
    );

    if (error) console.error("Contact auto-reply failed:", error.message);
  }

  return Response.json({ success: true });
}
