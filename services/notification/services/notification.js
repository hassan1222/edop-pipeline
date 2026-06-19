const nodemailer = require('nodemailer');
const config = require('../config');

// Setup transporter if credentials are valid
const useSMTP = config.smtp.user && 
                config.smtp.user !== 'your_email@gmail.com' && 
                config.smtp.pass && 
                config.smtp.pass !== 'your_app_password';

let transporter = null;
if (useSMTP) {
  console.log(`[Notification Service] SMTP configured. Initializing transporter for ${config.smtp.user}...`);
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass,
    },
  });
} else {
  console.log('[Notification Service] SMTP not configured. Falling back to Console Logger.');
}

async function sendNotification(subject, textContent, htmlContent) {
  if (useSMTP && transporter) {
    try {
      await transporter.sendMail({
        from: `"EDOP Order Pipeline" <${config.smtp.user}>`,
        to: config.smtp.user,
        subject,
        text: textContent,
        html: htmlContent,
      });
      console.log(`[Notification Service] Actual email sent to ${config.smtp.user}.`);
    } catch (err) {
      console.error('[Notification Service] Failed to send email via SMTP:', err.message);
    }
  } else {
    // Console logging simulation
    console.log('--------------------------------------------------');
    console.log(`[MOCK EMAIL NOTIFICATION]`);
    console.log(`To: customer@example.com`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${textContent}`);
    console.log('--------------------------------------------------');
  }
}

async function sendPushNotification(username, title, message) {
  // Console logging simulation
  console.log('--------------------------------------------------');
  console.log(`[MOCK PUSH NOTIFICATION]`);
  console.log(`To: ${username}`);
  console.log(`Title: ${title}`);
  console.log(`Body: ${message}`);
  console.log('--------------------------------------------------');

  // Persist to database
  const { db } = require('shared');
  try {
    await db.query(
      'INSERT INTO push_notifications (username, title, message) VALUES ($1, $2, $3)',
      [username, title, message]
    );
    console.log(`[Notification Service] Persisted push notification in DB for ${username}.`);
  } catch (err) {
    console.error('[Notification Service] Failed to insert push notification:', err.message);
  }
}

module.exports = {
  sendNotification,
  sendPushNotification,
};
