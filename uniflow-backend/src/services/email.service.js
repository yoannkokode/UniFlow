const nodemailer = require("nodemailer");

// Configuration du transporteur Gmail SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// Fonction generique d'envoi d'email
const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"UniFlow - Pigier Benin" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log("Email envoye a :", to);
    return info;
  } catch (error) {
    console.error("Erreur envoi email :", error.message);
    throw error;
  }
};

// Email de bienvenue a l'inscription
const sendWelcomeEmail = async (user) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
      <div style="background: #172554; padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">UniFlow</h1>
        <p style="color: #bfdbfe; margin: 5px 0 0 0; font-size: 13px;">Pigier Benin</p>
      </div>
      <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
        <h2 style="color: #111827; margin-top: 0;">Bienvenue ${user.name} !</h2>
        <p style="color: #4b5563; line-height: 1.6;">
          Ton compte UniFlow a ete cree avec succes. Tu peux maintenant :
        </p>
        <ul style="color: #4b5563; line-height: 1.8;">
          <li>Consulter ton emploi du temps</li>
          <li>Recevoir les notifications officielles</li>
          <li>Decouvrir nos mentors (Premium)</li>
        </ul>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${process.env.FRONTEND_URL}/login" style="background: #0284c7; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Se connecter
          </a>
        </div>
        <p style="color: #6b7280; font-size: 12px; text-align: center; margin-top: 30px;">
          UniFlow - La plateforme etudiante de Pigier Benin
        </p>
      </div>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: "Bienvenue sur UniFlow !",
    html,
  });
};

// Email de reinitialisation de mot de passe
const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
      <div style="background: #172554; padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">UniFlow</h1>
        <p style="color: #bfdbfe; margin: 5px 0 0 0; font-size: 13px;">Pigier Benin</p>
      </div>
      <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
        <h2 style="color: #111827; margin-top: 0;">Reinitialisation de ton mot de passe</h2>
        <p style="color: #4b5563; line-height: 1.6;">
          Bonjour ${user.name}, tu as demande a reinitialiser ton mot de passe.
        </p>
        <p style="color: #4b5563; line-height: 1.6;">
          Clique sur le bouton ci-dessous pour choisir un nouveau mot de passe. Ce lien est valable 1 heure.
        </p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${resetUrl}" style="background: #0284c7; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Reinitialiser mon mot de passe
          </a>
        </div>
        <p style="color: #4b5563; font-size: 13px; line-height: 1.6;">
          Si tu n'as pas fait cette demande, ignore cet email. Ton mot de passe actuel reste valable.
        </p>
        <p style="color: #6b7280; font-size: 12px; text-align: center; margin-top: 30px;">
          UniFlow - La plateforme etudiante de Pigier Benin
        </p>
      </div>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: "Reinitialisation de ton mot de passe UniFlow",
    html,
  });
};

// Email de notification (quand admin envoie une annonce ciblee)
const sendNotificationEmail = async (user, notification) => {
  const typeLabels = {
    INFORMATION: "Information",
    ANNONCE: "Annonce",
    CHANGEMENT_SALLE: "Changement de salle",
    ABSENCE: "Absence",
    URGENT: "URGENT",
  };
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9fafb; padding: 20px;">
      <div style="background: #172554; padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">UniFlow</h1>
        <p style="color: #bfdbfe; margin: 5px 0 0 0; font-size: 13px;">Pigier Benin</p>
      </div>
      <div style="background: white; padding: 30px; border-radius: 0 0 12px 12px;">
        <span style="display: inline-block; background: #e0f2fe; color: #075985; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em;">
          ${typeLabels[notification.type] || notification.type}
        </span>
        <h2 style="color: #111827; margin-top: 15px;">${notification.titre}</h2>
        <p style="color: #4b5563; line-height: 1.6; white-space: pre-wrap;">
          ${notification.contenu}
        </p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${process.env.FRONTEND_URL}/notifications" style="background: #0284c7; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            Voir sur UniFlow
          </a>
        </div>
        <p style="color: #6b7280; font-size: 12px; text-align: center; margin-top: 30px;">
          Tu recois cet email car tu es inscrit sur UniFlow en tant que ${user.filiere} ${user.niveau}.
        </p>
      </div>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: `[UniFlow] ${notification.titre}`,
    html,
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendNotificationEmail,
};