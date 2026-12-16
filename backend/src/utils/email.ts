import { env } from "../config/env";

export async function envoyerEmailConfirmation(destinataire: string, nom: string, token: string) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) {
    throw new Error("RESEND_API_KEY et MAIL_FROM doivent être configurées");
  }

  const lien = `${env.BACKEND_URL.replace(/\/$/, "")}/api/auth/confirm-email?token=${encodeURIComponent(token)}`;
  const html = `<!doctype html><html lang="fr"><body style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937"><h2>Confirmation de votre adresse e-mail</h2><p>Bonjour ${escapeHtml(nom)},</p><p>Merci pour votre inscription sur la Plateforme de suivi de l’insertion professionnelle.</p><p>Cliquez sur le bouton ci-dessous pour confirmer votre adresse :</p><p><a href="${lien}" style="display:inline-block;padding:12px 18px;background:#087f5b;color:white;text-decoration:none;border-radius:6px">Confirmer mon adresse e-mail</a></p><p>Ce lien expire dans 24 heures.</p><p>Si vous n’êtes pas à l’origine de cette inscription, ignorez ce message.</p></body></html>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [destinataire],
      subject: "Confirmez votre adresse e-mail – Plateforme Insertion",
      html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend ${response.status}: ${detail}`);
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] ?? character);
}
