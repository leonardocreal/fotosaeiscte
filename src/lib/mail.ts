import nodemailer from "nodemailer";
import { type Event } from "@prisma/client";
import { absoluteUrl, formatDate } from "@/lib/utils";

type NotifyEvent = Pick<Event, "name" | "slug" | "date" | "coverImageUrl" | "galleryBannerImageUrl">;

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

function eventEmailHtml(event: NotifyEvent) {
  const image = event.galleryBannerImageUrl ?? event.coverImageUrl;
  const publicUrl = absoluteUrl(`/eventos/${event.slug}`);

  return `
    <div style="margin:0;padding:0;background:#06060a;color:#ffffff;font-family:Arial,Helvetica,sans-serif;">
      <div style="max-width:640px;margin:0 auto;padding:28px 18px;">
        <div style="border:1px solid rgba(255,255,255,.14);border-radius:18px;overflow:hidden;background:#111118;">
          ${
            image
              ? `<img src="${absoluteUrl(image)}" alt="" style="display:block;width:100%;height:260px;object-fit:cover;">`
              : ""
          }
          <div style="padding:28px;background:linear-gradient(135deg,rgba(236,72,153,.18),rgba(34,211,238,.12));">
            <p style="margin:0 0 10px;color:#67e8f9;font-size:13px;font-weight:700;">AEISCTE Fotos</p>
            <h1 style="margin:0;color:#fff;font-size:34px;line-height:1.05;">As fotos de ${event.name} já estão disponíveis</h1>
            <p style="margin:14px 0 24px;color:rgba(255,255,255,.72);font-size:15px;">${formatDate(event.date)}</p>
            <a href="${publicUrl}" style="display:inline-block;background:#ffffff;color:#09090b;text-decoration:none;font-weight:800;border-radius:10px;padding:14px 20px;">Ver fotos</a>
          </div>
        </div>
      </div>
    </div>
  `;
}

export async function sendPhotosAvailableEmail(email: string, event: NotifyEvent) {
  if (!smtpConfigured()) {
    console.warn(`SMTP not configured. Skipped notification email to ${email}.`);
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? "AEISCTE Fotos <fotos@aeiscte.pt>",
    to: email,
    subject: `As fotos de ${event.name} já estão disponíveis`,
    html: eventEmailHtml(event),
  });

  return true;
}
