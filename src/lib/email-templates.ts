const APP_URL = process.env.APP_URL || "http://localhost:3000";

function baseTemplate({
  preheader,
  heading,
  bodyHtml,
  ctaLabel,
  ctaHref,
}: {
  preheader: string;
  heading: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  return `
<!doctype html>
<html>
  <body style="margin:0;padding:0;background-color:#f6f8fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <span style="display:none;font-size:1px;color:#f6f8fb;">${preheader}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6f8fb;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e1e6ec;">
            <tr>
              <td style="background-color:#0d2a52;padding:24px 32px;">
                <span style="color:#ffffff;font-size:18px;font-weight:700;letter-spacing:0.02em;">Contac Academy</span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 16px;font-size:20px;color:#17222e;">${heading}</h1>
                <div style="font-size:15px;line-height:1.6;color:#5b6b7c;">${bodyHtml}</div>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px;">
                  <tr>
                    <td style="border-radius:8px;background-color:#0d2a52;">
                      <a href="${ctaHref}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">${ctaLabel}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background-color:#f6f8fb;border-top:1px solid #e1e6ec;">
                <p style="margin:0;font-size:12px;color:#8b98a6;">
                  Contac Organização Contábil e Pericial · Você recebeu este e-mail por ser cliente da Contac Academy.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function announcementEmail({
  recipientName,
  title,
  body,
  category,
  linkUrl,
}: {
  recipientName: string;
  title: string;
  body: string;
  category?: string | null;
  linkUrl?: string | null;
}) {
  const subject = category ? `[${category}] ${title}` : title;
  const html = baseTemplate({
    preheader: body.slice(0, 100),
    heading: title,
    bodyHtml: `<p>Olá, ${recipientName}.</p><p>${body}</p>`,
    ctaLabel: "Ver na plataforma",
    ctaHref: `${APP_URL}${linkUrl && linkUrl.startsWith("/") ? linkUrl : "/comunicados"}`,
  });
  return { subject: `Novo comunicado: ${subject}`, html };
}

export function eventEmail({
  recipientName,
  title,
  description,
  startsAt,
  isOnline,
  location,
}: {
  recipientName: string;
  title: string;
  description?: string | null;
  startsAt: Date;
  isOnline: boolean;
  location?: string | null;
}) {
  const dateLabel = startsAt.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const whereLabel = isOnline ? "Online" : location || "Presencial";
  const html = baseTemplate({
    preheader: `${title} — ${dateLabel}`,
    heading: "Novo encontro agendado",
    bodyHtml: `
      <p>Olá, ${recipientName}.</p>
      <p>A Contac marcou um novo encontro:</p>
      <p style="margin:16px 0;padding:16px;background-color:#f6f8fb;border-radius:8px;">
        <strong style="display:block;font-size:16px;color:#17222e;margin-bottom:6px;">${title}</strong>
        <span style="display:block;color:#5b6b7c;">${dateLabel}</span>
        <span style="display:block;color:#5b6b7c;">${whereLabel}</span>
      </p>
      ${description ? `<p>${description}</p>` : ""}
    `,
    ctaLabel: "Ver detalhes do evento",
    ctaHref: `${APP_URL}/eventos`,
  });
  return { subject: `Novo evento: ${title}`, html };
}
