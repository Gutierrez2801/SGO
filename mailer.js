const nodemailer = require("nodemailer");
const { loadEnvFile } = require("./config");

function splitEmails(value) {
  return String(value || "")
    .split(",")
    .map(email => email.trim())
    .filter(Boolean);
}

function getMailerConfig() {
  loadEnvFile();

  return {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "").toLowerCase() === "true",
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    recipients: splitEmails(process.env.NOVEDAD_NOTIFY_EMAILS)
  };
}

function isMailerConfigured(config) {
  return Boolean(config.host && config.user && config.password && config.from);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildNovedadEmail(novedad) {
  const subject = `Nueva novedad SGO - ${novedad.remision}`;
  const text = [
    "Se ha creado una nueva novedad en SGO.",
    "",
    `Pedido: ${novedad.remision}`,
    `Fecha: ${novedad.fecha}`,
    `Tipo: ${novedad.tipo}`,
    `Prioridad: ${novedad.prioridad}`,
    `Cliente: ${novedad.cliente}`,
    `Responsable: ${novedad.responsable}`,
    `Creada por: ${novedad.createdByName || "Sin usuario"}`,
    `Estado: ${novedad.estado}`,
    "",
    "Descripcion:",
    novedad.descripcion
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; color: #14213d;">
      <h2 style="margin: 0 0 12px;">Nueva novedad SGO</h2>
      <table cellpadding="6" cellspacing="0" style="border-collapse: collapse;">
        <tr><td><strong>Pedido</strong></td><td>${escapeHtml(novedad.remision)}</td></tr>
        <tr><td><strong>Fecha</strong></td><td>${escapeHtml(novedad.fecha)}</td></tr>
        <tr><td><strong>Tipo</strong></td><td>${escapeHtml(novedad.tipo)}</td></tr>
        <tr><td><strong>Prioridad</strong></td><td>${escapeHtml(novedad.prioridad)}</td></tr>
        <tr><td><strong>Cliente</strong></td><td>${escapeHtml(novedad.cliente)}</td></tr>
        <tr><td><strong>Responsable</strong></td><td>${escapeHtml(novedad.responsable)}</td></tr>
        <tr><td><strong>Creada por</strong></td><td>${escapeHtml(novedad.createdByName || "Sin usuario")}</td></tr>
        <tr><td><strong>Estado</strong></td><td>${escapeHtml(novedad.estado)}</td></tr>
      </table>
      <p><strong>Descripcion</strong></p>
      <p>${escapeHtml(novedad.descripcion)}</p>
    </div>
  `;

  return { subject, text, html };
}

async function notifyNovedadCreated(novedad, fallbackRecipients = []) {
  const config = getMailerConfig();
  const recipients = config.recipients.length > 0 ? config.recipients : fallbackRecipients;

  if (!isMailerConfigured(config) || recipients.length === 0) {
    console.log("Correo de novedad omitido: SMTP o destinatarios no configurados.");
    return;
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.password
    }
  });
  const email = buildNovedadEmail(novedad);

  await transporter.sendMail({
    from: config.from,
    to: recipients.join(","),
    subject: email.subject,
    text: email.text,
    html: email.html
  });
}

module.exports = {
  notifyNovedadCreated
};
