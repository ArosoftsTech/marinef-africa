import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const host = (process.env.EMAIL_HOST || '').trim();
const port = Number.parseInt(process.env.EMAIL_PORT || '587', 10);
const user = (process.env.EMAIL_USER || '').trim();
const pass = process.env.EMAIL_PASS || '';
const from = (process.env.EMAIL_FROM || user).trim();
const to = (process.env.ADMIN_EMAIL || '').trim();

const missing = [];
if (!host) missing.push('EMAIL_HOST');
if (!user) missing.push('EMAIL_USER');
if (!pass) missing.push('EMAIL_PASS');
if (!to) missing.push('ADMIN_EMAIL');

if (missing.length > 0) {
  console.error(`Variables manquantes dans api/.env : ${missing.join(', ')}`);
  process.exit(1);
}

console.log('Configuration utilisée :');
console.log(`  Hôte       : ${host}:${port} (${port === 465 ? 'TLS implicite' : 'STARTTLS'})`);
console.log(`  Utilisateur: ${user}`);
console.log(`  Expéditeur : ${from}`);
console.log(`  Destinataire(s) : ${to}`);
console.log('');

const transport = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: { user, pass },
});

try {
  console.log('1. Vérification de la connexion et de l’authentification SMTP...');
  await transport.verify();
  console.log('   OK — le serveur accepte les identifiants.');

  console.log('2. Envoi du message de test...');
  const info = await transport.sendMail({
    from,
    to,
    subject: 'Test SMTP — Rapports de réconciliation Marine Afrique',
    text: [
      'Ceci est un message de test envoyé par api/test-email.mjs.',
      '',
      `Serveur : ${host}:${port}`,
      `Expéditeur : ${from}`,
      `Date : ${new Date().toISOString()}`,
      '',
      'Si vous recevez ce message, la configuration EMAIL_* est correcte',
      'et le rapport quotidien de réconciliation pourra être envoyé.',
    ].join('\n'),
  });

  console.log(`   OK — message accepté par le serveur (id: ${info.messageId}).`);
  console.log(`   Destinataires acceptés : ${[].concat(info.accepted || []).join(', ') || '(aucun)'}`);
  if (info.rejected && info.rejected.length > 0) {
    console.error(`   ATTENTION — destinataires refusés : ${info.rejected.join(', ')}`);
    process.exit(2);
  }
  console.log('');
  console.log('Test réussi. Vérifiez la boîte ADMIN_EMAIL (et le dossier spam au premier envoi).');
} catch (err) {
  console.error('');
  console.error('ÉCHEC :', err && err.message ? err.message : err);
  if (err && err.code) console.error('Code :', err.code);
  if (err && err.response) console.error('Réponse SMTP :', err.response);
  process.exit(1);
}
