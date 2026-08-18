const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Contac Academy <onboarding@resend.dev>";

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; skipped?: boolean }> {
  if (!RESEND_API_KEY) {
    console.warn(`[email] RESEND_API_KEY não configurada — pulando envio para ${to}: "${subject}"`);
    return { ok: false, skipped: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
    });
    if (!res.ok) {
      console.error(`[email] Falha ao enviar para ${to}:`, await res.text());
      return { ok: false };
    }
    return { ok: true };
  } catch (err) {
    console.error(`[email] Erro ao enviar para ${to}:`, err);
    return { ok: false };
  }
}

export async function sendEmailToMany(
  recipients: { email: string; name: string }[],
  build: (recipient: { email: string; name: string }) => { subject: string; html: string }
) {
  await Promise.all(
    recipients.map((r) => {
      const { subject, html } = build(r);
      return sendEmail({ to: r.email, subject, html });
    })
  );
}
